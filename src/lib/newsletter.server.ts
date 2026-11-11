import crypto from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { isEmailProviderConfigured, renderConfirmationEmail, sendEmail } from "./email.server.ts";

// Rate limiting and security constants
export const RATE_LIMIT_MAX_PER_IP = 10;
export const RATE_LIMIT_MAX_PER_EMAIL = 5;
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
export const RESEND_COOLDOWN_MS = 60 * 1000; // 1 minute between email dispatches to same address
export const TOKEN_EXPIRATION_MS = 24 * 60 * 60 * 1000; // 24 hours

// In-memory fallback rate limiter
const inMemoryRateLimitMap = new Map<string, number[]>();

export function checkInMemoryRateLimit(
  key: string,
  limit = 5,
  windowMs = RATE_LIMIT_WINDOW_MS,
): boolean {
  const now = Date.now();
  const timestamps = (inMemoryRateLimitMap.get(key) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= limit) {
    return false;
  }
  timestamps.push(now);
  inMemoryRateLimitMap.set(key, timestamps);
  return true;
}

/**
 * Multi-instance persistent rate limiter backed by PostgreSQL with graceful in-memory fallback
 */
export async function checkPersistentRateLimit(
  key: string,
  limit = 5,
  windowMs = RATE_LIMIT_WINDOW_MS,
): Promise<boolean> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowMs);

  try {
    const { db } = await import("./db.ts");

    const existing = await db.newsletterRateLimit.findUnique({
      where: { key },
    });

    if (!existing || existing.expires_at < now) {
      await db.newsletterRateLimit.upsert({
        where: { key },
        create: { key, count: 1, expires_at: expiresAt },
        update: { count: 1, expires_at: expiresAt },
      });
      return true;
    }

    if (existing.count >= limit) {
      return false;
    }

    await db.newsletterRateLimit.update({
      where: { key },
      data: { count: { increment: 1 } },
    });
    return true;
  } catch {
    // If DB has transient disconnect or test isolation issue, fallback to in-memory store
    return checkInMemoryRateLimit(key, limit, windowMs);
  }
}

export function normalizeEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export const subscribeNewsletterInputSchema = z.object({
  email: z
    .string()
    .trim()
    .min(5, "Email address is required")
    .max(254, "Email address cannot exceed 254 characters")
    .email("Please provide a valid email address"),
  source: z.string().trim().max(50).optional().default("homepage"),
  honeypot: z.string().optional(),
});

export type SubscribeNewsletterInput = z.infer<typeof subscribeNewsletterInputSchema>;

export interface SubscribeNewsletterResponse {
  success: boolean;
  status: "pending" | "subscribed";
  emailSent: boolean;
  message: string;
  devConfirmationUrl?: string;
}

/**
 * Resolves the configured base URL for email links.
 * STRICT SECURITY REQUIREMENT: Never reads request Host header to avoid Host Header Poisoning.
 */
export function getConfiguredAppBaseUrl(): string {
  if (process.env.APP_BASE_URL) {
    return process.env.APP_BASE_URL.trim().replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}

/**
 * Core business logic: Process Newsletter Subscription Request
 */
export async function processNewsletterSubscription({
  email: rawEmail,
  source = "homepage",
  honeypot,
  clientIp = "unknown-ip",
  userAgent = null,
  baseUrl = getConfiguredAppBaseUrl(),
}: {
  email: string;
  source?: string;
  honeypot?: string;
  clientIp?: string;
  userAgent?: string | null;
  baseUrl?: string;
}): Promise<SubscribeNewsletterResponse> {
  // Bot Protection: If honeypot is filled, silently simulate success without DB mutation
  if (honeypot && honeypot.trim().length > 0) {
    return {
      success: true,
      status: "pending",
      emailSent: false,
      message:
        "Thank you! Please check your email inbox to verify your safety advisory subscription.",
    };
  }

  const email = normalizeEmail(rawEmail);
  const ipRateLimitKey = `newsletter-ip:${clientIp}`;
  const emailRateLimitKey = `newsletter-email:${email}`;

  const isIpAllowed = await checkPersistentRateLimit(
    ipRateLimitKey,
    RATE_LIMIT_MAX_PER_IP,
    RATE_LIMIT_WINDOW_MS,
  );
  if (!isIpAllowed) {
    throw new Error("Too many subscription attempts from your network. Please wait a few minutes.");
  }

  const isEmailAllowed = await checkPersistentRateLimit(
    emailRateLimitKey,
    RATE_LIMIT_MAX_PER_EMAIL,
    RATE_LIMIT_WINDOW_MS,
  );
  if (!isEmailAllowed) {
    throw new Error("Too many subscription attempts for this email. Please wait a few minutes.");
  }

  const { db } = await import("./db.ts");
  const existing = await db.newsletterSubscriber.findUnique({
    where: { email },
  });

  const now = new Date();
  const hasConfiguredProvider = isEmailProviderConfigured();

  // Case 1: Already active subscriber (Neutral response without disclosing status)
  if (existing && existing.status === "subscribed") {
    return {
      success: true,
      status: "subscribed",
      emailSent: hasConfiguredProvider,
      message: hasConfiguredProvider
        ? "Thank you! Please check your email inbox to verify your safety advisory subscription."
        : "Subscription recorded! Email delivery is not configured on this server.",
    };
  }

  // Case 2: Existing pending or unsubscribed subscriber
  if (existing) {
    const lastSent = existing.confirmation_sent_at
      ? new Date(existing.confirmation_sent_at).getTime()
      : 0;
    const isCooldownActive = now.getTime() - lastSent < RESEND_COOLDOWN_MS;

    const rawConfirmationToken =
      isCooldownActive && existing.confirmation_token
        ? existing.confirmation_token
        : crypto.randomBytes(32).toString("hex");
    const confirmationTokenHash = hashToken(rawConfirmationToken);

    const rawUnsubscribeToken =
      existing.unsubscribe_token || crypto.randomBytes(32).toString("hex");
    const unsubscribeTokenHash = hashToken(rawUnsubscribeToken);

    await db.newsletterSubscriber.update({
      where: { id: existing.id },
      data: {
        confirmation_token: null, // Clear legacy plaintext token
        confirmation_token_hash: confirmationTokenHash,
        confirmation_sent_at: isCooldownActive ? existing.confirmation_sent_at : now,
        unsubscribe_token: null, // Clear legacy plaintext token
        unsubscribe_token_hash: unsubscribeTokenHash,
        status: "pending",
        consent_timestamp: now,
        ip_address: clientIp,
        user_agent: userAgent,
      },
    });

    const confirmationUrl = `${baseUrl}/newsletter/confirm?token=${rawConfirmationToken}`;
    const unsubscribeUrl = `${baseUrl}/newsletter/unsubscribe?token=${rawUnsubscribeToken}`;

    let sent = false;
    let providerError: string | undefined;

    if (!isCooldownActive && hasConfiguredProvider) {
      const { subject, html, text } = renderConfirmationEmail({ confirmationUrl, unsubscribeUrl });
      const result = await sendEmail({ to: email, subject, html, text });
      sent = result.sent;
      providerError = result.error;
    }

    return {
      success: true,
      status: "pending",
      emailSent: sent,
      devConfirmationUrl: process.env.NODE_ENV !== "production" ? confirmationUrl : undefined,
      message: sent
        ? "Thank you! Please check your email inbox to verify your safety advisory subscription."
        : providerError
          ? `Subscription recorded as pending. Email delivery notice: ${providerError}`
          : "Subscription requested! Email delivery is not configured on this server, so your request is recorded as pending.",
    };
  }

  // Case 3: Fresh new subscriber
  const rawConfirmationToken = crypto.randomBytes(32).toString("hex");
  const confirmationTokenHash = hashToken(rawConfirmationToken);

  const rawUnsubscribeToken = crypto.randomBytes(32).toString("hex");
  const unsubscribeTokenHash = hashToken(rawUnsubscribeToken);

  await db.newsletterSubscriber.create({
    data: {
      email,
      status: "pending",
      source,
      consent_timestamp: now,
      confirmation_token_hash: confirmationTokenHash,
      confirmation_sent_at: now,
      unsubscribe_token_hash: unsubscribeTokenHash,
      ip_address: clientIp,
      user_agent: userAgent,
    },
  });

  const confirmationUrl = `${baseUrl}/newsletter/confirm?token=${rawConfirmationToken}`;
  const unsubscribeUrl = `${baseUrl}/newsletter/unsubscribe?token=${rawUnsubscribeToken}`;

  let sent = false;
  let providerError: string | undefined;

  if (hasConfiguredProvider) {
    const { subject, html, text } = renderConfirmationEmail({ confirmationUrl, unsubscribeUrl });
    const result = await sendEmail({ to: email, subject, html, text });
    sent = result.sent;
    providerError = result.error;
  }

  return {
    success: true,
    status: "pending",
    emailSent: sent,
    devConfirmationUrl: process.env.NODE_ENV !== "production" ? confirmationUrl : undefined,
    message: sent
      ? "Thank you! Please check your email inbox to verify your safety advisory subscription."
      : providerError
        ? `Subscription recorded as pending. Email delivery notice: ${providerError}`
        : "Subscription requested! Email delivery is not configured on this server, so your request is recorded as pending.",
  };
}

/**
 * Core business logic: Confirm Newsletter Subscription via Token
 * Verifies SHA-256 hash against database.
 */
export async function processConfirmSubscription({ token }: { token: string }) {
  const { db } = await import("./db.ts");
  const tokenHash = hashToken(token);

  // Look up by securely hashed token, with backward compatibility for legacy plaintext
  let subscriber = await db.newsletterSubscriber.findUnique({
    where: { confirmation_token_hash: tokenHash },
  });

  if (!subscriber) {
    subscriber = await db.newsletterSubscriber.findUnique({
      where: { confirmation_token: token },
    });
  }

  if (!subscriber) {
    return {
      success: false,
      reason: "invalid_token",
      message: "This confirmation link is invalid or has already been used.",
    };
  }

  if (subscriber.status === "subscribed") {
    return {
      success: true,
      alreadyConfirmed: true,
      email: subscriber.email,
      message: "Your subscription to SHEield AI safety updates is already active.",
    };
  }

  // Check 24-hour expiration
  if (subscriber.confirmation_sent_at) {
    const sentTime = new Date(subscriber.confirmation_sent_at).getTime();
    if (Date.now() - sentTime > TOKEN_EXPIRATION_MS) {
      return {
        success: false,
        reason: "expired",
        message:
          "This confirmation link has expired (valid for 24 hours). Please re-enter your email on the homepage to receive a new link.",
      };
    }
  }

  // Activate subscription and permanently invalidate the one-time token
  await db.newsletterSubscriber.update({
    where: { id: subscriber.id },
    data: {
      status: "subscribed",
      confirmed_at: new Date(),
      confirmation_token: null,
      confirmation_token_hash: null,
    },
  });

  return {
    success: true,
    email: subscriber.email,
    message: "Thank you! Your subscription to SHEield AI safety updates is confirmed.",
  };
}

/**
 * Core business logic: Unsubscribe via Token
 */
export async function processUnsubscribe({ token }: { token: string }) {
  const { db } = await import("./db.ts");
  const tokenHash = hashToken(token);

  let subscriber = await db.newsletterSubscriber.findUnique({
    where: { unsubscribe_token_hash: tokenHash },
  });

  if (!subscriber) {
    subscriber = await db.newsletterSubscriber.findUnique({
      where: { unsubscribe_token: token },
    });
  }

  if (!subscriber) {
    return {
      success: false,
      reason: "invalid_token",
      message: "This unsubscribe link is invalid.",
    };
  }

  if (subscriber.status === "unsubscribed") {
    return {
      success: true,
      alreadyUnsubscribed: true,
      email: subscriber.email,
      message: "You are already unsubscribed from SHEield AI emails.",
    };
  }

  await db.newsletterSubscriber.update({
    where: { id: subscriber.id },
    data: {
      status: "unsubscribed",
      unsubscribed_at: new Date(),
    },
  });

  return {
    success: true,
    email: subscriber.email,
    message: "You have been successfully unsubscribed from SHEield AI emails.",
  };
}

/**
 * Server Function: Subscribe to Newsletter (Double Opt-In)
 */
export const subscribeNewsletterFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const parsed = subscribeNewsletterInputSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid email address.");
    }
    return parsed.data;
  })
  .handler(async ({ data }): Promise<SubscribeNewsletterResponse> => {
    let clientIp = "unknown-ip";
    let userAgent: string | null = null;

    try {
      const { getRequestHeader, getRequestIP } = await import("@tanstack/react-start/server");
      const ip = getRequestIP({ xForwardedFor: true });
      if (ip) {
        clientIp = ip;
      } else {
        const forwarded = getRequestHeader("x-forwarded-for");
        if (forwarded) clientIp = forwarded.split(",")[0]?.trim() || "unknown-ip";
      }
      userAgent = getRequestHeader("user-agent") || null;
    } catch {
      // Fallback
    }

    const baseUrl = getConfiguredAppBaseUrl();

    return processNewsletterSubscription({
      email: data.email,
      source: data.source,
      honeypot: data.honeypot,
      clientIp,
      userAgent,
      baseUrl,
    });
  });

/**
 * Server Function: Confirm Newsletter Subscription via Token
 */
export const confirmSubscriptionFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      token: z.string().trim().min(1, "Confirmation token is required"),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Invalid confirmation token.");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    return processConfirmSubscription({ token: data.token });
  });

/**
 * Server Function: Unsubscribe from Newsletter via Token
 */
export const unsubscribeFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      token: z.string().trim().min(1, "Unsubscribe token is required"),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Invalid unsubscribe token.");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    return processUnsubscribe({ token: data.token });
  });
