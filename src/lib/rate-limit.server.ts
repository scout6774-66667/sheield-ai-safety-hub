/**
 * Rate Limiter for SHEield AI API endpoints.
 * - Shared PostgreSQL-backed fixed/sliding bucket via `NewsletterRateLimit` for multi-instance production.
 * - Clearly labeled in-memory fallback strictly for local development, test isolation, or DB outage resilience.
 */

interface RateLimitRecord {
  timestamps: number[];
}

export interface RateLimitOptions {
  windowMs: number; // Duration of window in ms
  maxRequests: number; // Max allowed in window
  keyPrefix?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSec?: number;
  backend: "postgres" | "memory_fallback";
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// Cleanup stale in-memory records every 5 minutes
if (typeof setInterval !== "undefined") {
  const interval = setInterval(
    () => {
      const now = Date.now();
      for (const [key, record] of rateLimitStore.entries()) {
        const valid = record.timestamps.filter((t) => now - t < 15 * 60 * 1000);
        if (valid.length === 0) {
          rateLimitStore.delete(key);
        } else {
          rateLimitStore.set(key, { timestamps: valid });
        }
      }
    },
    5 * 60 * 1000,
  );
  if (typeof interval.unref === "function") {
    interval.unref();
  }
}

/**
 * Extracts client IP safely, preventing trivial X-Forwarded-For spoofing
 * unless TRUST_PROXY=true is explicitly enabled behind a trusted reverse proxy.
 */
export function extractTrustedClientIp(
  headers?: Headers | Record<string, string | undefined>,
): string {
  if (!headers) return "unknown";
  const getHeader = (name: string): string | undefined => {
    if (typeof (headers as Headers).get === "function") {
      return (headers as Headers).get(name) || undefined;
    }
    const rec = headers as Record<string, string | undefined>;
    return rec[name] || rec[name.toLowerCase()];
  };

  if (process.env.TRUST_PROXY === "true") {
    const cfIp = getHeader("cf-connecting-ip")?.trim();
    if (cfIp) return cfIp;
    const realIp = getHeader("x-real-ip")?.trim();
    if (realIp) return realIp;
    const xff = getHeader("x-forwarded-for");
    if (xff) {
      const parts = xff
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length > 0) return parts[parts.length - 1]!;
    }
  }

  return getHeader("x-real-ip")?.trim() || "local-client";
}

export function formatRateLimitHeaders(res: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(res.limit),
    "X-RateLimit-Remaining": String(res.remaining),
    "X-RateLimit-Backend": res.backend,
  };
  if (res.retryAfterSec !== undefined) {
    headers["Retry-After"] = String(res.retryAfterSec);
  }
  return headers;
}

export function checkRateLimit(identifier: string, options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const prefix = options.keyPrefix || "rl";
  const key = `${prefix}:${identifier}`;

  const record = rateLimitStore.get(key) || { timestamps: [] };
  const windowStart = now - options.windowMs;
  const activeTimestamps = record.timestamps.filter((t) => t > windowStart);

  if (activeTimestamps.length >= options.maxRequests) {
    const oldest = activeTimestamps[0];
    const retryAfterSec = Math.ceil((oldest + options.windowMs - now) / 1000);
    return {
      allowed: false,
      limit: options.maxRequests,
      remaining: 0,
      retryAfterSec: Math.max(1, retryAfterSec),
      backend: "memory_fallback",
    };
  }

  activeTimestamps.push(now);
  rateLimitStore.set(key, { timestamps: activeTimestamps });

  return {
    allowed: true,
    limit: options.maxRequests,
    remaining: options.maxRequests - activeTimestamps.length,
    backend: "memory_fallback",
  };
}

export function enforceRateLimit(identifier: string, options: RateLimitOptions) {
  const result = checkRateLimit(identifier, options);
  if (!result.allowed) {
    throw new Error(
      `Too many requests. Please wait ${result.retryAfterSec} seconds before trying again.`,
    );
  }
  return result;
}

/**
 * Production-compatible PostgreSQL-backed shared rate limiter.
 * Falls back to local memory only in test/development or if PostgreSQL is unreachable.
 */
export async function checkSharedRateLimit(
  identifier: string,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const isTestOrDev =
    process.env.NODE_ENV === "test" ||
    process.env.TEST_MODE === "true" ||
    process.env.NODE_ENV === "development";

  if (isTestOrDev && process.env.TEST_USE_REAL_DB !== "true") {
    return checkRateLimit(identifier, options);
  }

  const prefix = options.keyPrefix || "rl";
  const key = `${prefix}:${identifier}`;
  const now = new Date();
  const nextExpiry = new Date(now.getTime() + options.windowMs);

  try {
    const { prisma } = await import("./db.ts");
    const existing = await prisma.newsletterRateLimit.findUnique({ where: { key } });

    if (!existing || existing.expires_at <= now) {
      await prisma.newsletterRateLimit.upsert({
        where: { key },
        update: { count: 1, expires_at: nextExpiry },
        create: { key, count: 1, expires_at: nextExpiry },
      });
      return {
        allowed: true,
        limit: options.maxRequests,
        remaining: Math.max(0, options.maxRequests - 1),
        backend: "postgres",
      };
    }

    if (existing.count >= options.maxRequests) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((existing.expires_at.getTime() - now.getTime()) / 1000),
      );
      return {
        allowed: false,
        limit: options.maxRequests,
        remaining: 0,
        retryAfterSec,
        backend: "postgres",
      };
    }

    const updated = await prisma.newsletterRateLimit.update({
      where: { key },
      data: { count: existing.count + 1 },
    });

    return {
      allowed: true,
      limit: options.maxRequests,
      remaining: Math.max(0, options.maxRequests - updated.count),
      backend: "postgres",
    };
  } catch (err) {
    console.warn(
      "[RateLimiter] Shared PostgreSQL rate limit unavailable; using local fallback:",
      err,
    );
    return checkRateLimit(identifier, options);
  }
}

export async function enforceSharedRateLimit(
  identifier: string,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const result = await checkSharedRateLimit(identifier, options);
  if (!result.allowed) {
    throw new Error(
      `Too many requests. Please wait ${result.retryAfterSec} seconds before trying again.`,
    );
  }
  return result;
}
