/**
 * In-Memory Sliding Window Rate Limiter for SHEield AI API endpoints.
 * Protects against brute-force, credential stuffing, and DoS abuse.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// Cleanup stale records every 5 minutes
if (typeof setInterval !== "undefined") {
  setInterval(
    () => {
      const now = Date.now();
      for (const [key, record] of rateLimitStore.entries()) {
        // Keep only timestamps within the last 15 minutes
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
}

export interface RateLimitOptions {
  windowMs: number; // Duration of window in ms
  maxRequests: number; // Max allowed in window
  keyPrefix?: string;
}

export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions,
): { allowed: boolean; remaining: number; retryAfterSec?: number } {
  const now = Date.now();
  const prefix = options.keyPrefix || "rl";
  const key = `${prefix}:${identifier}`;

  const record = rateLimitStore.get(key) || { timestamps: [] };
  const windowStart = now - options.windowMs;

  // Filter timestamps within current window
  const activeTimestamps = record.timestamps.filter((t) => t > windowStart);

  if (activeTimestamps.length >= options.maxRequests) {
    const oldest = activeTimestamps[0];
    const retryAfterSec = Math.ceil((oldest + options.windowMs - now) / 1000);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, retryAfterSec),
    };
  }

  activeTimestamps.push(now);
  rateLimitStore.set(key, { timestamps: activeTimestamps });

  return {
    allowed: true,
    remaining: options.maxRequests - activeTimestamps.length,
  };
}

export function enforceRateLimit(identifier: string, options: RateLimitOptions) {
  const result = checkRateLimit(identifier, options);
  if (!result.allowed) {
    throw new Error(
      `Too many requests. Please wait ${result.retryAfterSec} seconds before trying again.`,
    );
  }
}
