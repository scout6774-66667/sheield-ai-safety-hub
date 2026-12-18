import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";
import { z } from "zod";

// Rate limiting map: identifier -> array of timestamps
export const rateLimitMap = new Map<string, number[]>();
export const RATE_LIMIT_MAX = 5;
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(key) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(key, timestamps);
  return true;
}

export const contactInquiryInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .max(150, "Email cannot exceed 150 characters"),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters")
    .max(150, "Subject cannot exceed 150 characters"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(3000, "Message cannot exceed 3,000 characters"),
});

export type ContactInquiryInput = z.infer<typeof contactInquiryInputSchema>;

export const submitContactInquiry = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const parsed = contactInquiryInputSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid contact form inputs.");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    // Determine client IP or identifier for rate limiting
    let clientIp = "unknown-ip";
    try {
      const ip = getRequestIP({ xForwardedFor: true });
      if (ip) {
        clientIp = ip;
      } else {
        const forwarded = getRequestHeader("x-forwarded-for");
        if (forwarded) clientIp = forwarded.split(",")[0]?.trim() || "unknown-ip";
      }
    } catch {
      // In non-HTTP SSR contexts, fallback gracefully
    }
    const rateLimitKey = `${clientIp}:${data.email.toLowerCase()}`;

    const { checkSharedRateLimit } = await import("./rate-limit.server");
    const rl = await checkSharedRateLimit(rateLimitKey, {
      windowMs: RATE_LIMIT_WINDOW_MS,
      maxRequests: RATE_LIMIT_MAX,
      keyPrefix: "support_inquiry",
    });
    if (!rl.allowed) {
      throw new Error(
        "Too many support requests submitted recently. Please wait a few minutes before submitting again.",
      );
    }

    try {
      const { db } = await import("./db");

      const record = await db.supportInquiry.create({
        data: {
          name: data.name,
          email: data.email.toLowerCase(),
          subject: data.subject,
          message: data.message,
          status: "PENDING",
          ip_address: clientIp !== "unknown-ip" ? clientIp : null,
        },
      });

      return {
        success: true,
        inquiryId: record.id,
        receivedAt: record.created_at.toISOString(),
        message:
          "Your support inquiry has been successfully received by our product team. We review requests during regular working hours.",
      };
    } catch (err: any) {
      console.error("[submitContactInquiry Error]", err);
      throw new Error(
        "Could not save your inquiry right now due to a server connection error. Please try again or reach out directly to contact@sheield.ai.",
      );
    }
  });
