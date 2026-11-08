/**
 * SHEield AI Authentication Navigation & Return-To Security Guard
 *
 * Validates that redirect destinations are strictly local application paths (e.g. /admin, /dashboard).
 * Prevents Open-Redirect / SSRF attacks by rejecting external URLs, protocol-relative paths (//evil.com),
 * backslash tricks (/\\evil.com), javascript:, data:, and control characters.
 */

export function validateLocalRedirectPath(target?: string | null, fallback = "/dashboard"): string {
  if (!target || typeof target !== "string") return fallback;
  const trimmed = target.trim();

  // Must start with exactly one '/' and not double slashes (protocol-relative URL)
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }

  // Prevent protocol injection, backslashes, control characters
  if (trimmed.includes("://") || trimmed.includes("\\") || /[\r\n\t]/.test(trimmed)) {
    return fallback;
  }

  return trimmed;
}
