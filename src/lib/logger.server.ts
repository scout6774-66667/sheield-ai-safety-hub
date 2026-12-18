import crypto from "node:crypto";

export type LogLevel = "info" | "warn" | "error";

const SENSITIVE_KEY_PATTERN =
  /password|secret|token|authorization|private_key|cookie|fcm_token|api_key/i;

function sanitizeMeta(value: unknown, depth = 0): unknown {
  if (depth > 4 || value === null || value === undefined) return value;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeMeta(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SENSITIVE_KEY_PATTERN.test(k) ? "[REDACTED]" : sanitizeMeta(v, depth + 1);
    }
    return out;
  }
  return String(value);
}

export function createCorrelationId(): string {
  return crypto.randomUUID();
}

export function logServerEvent(
  level: LogLevel,
  event: string,
  meta?: Record<string, unknown>,
  correlationId?: string,
): void {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    event,
    correlationId: correlationId || undefined,
    ...(meta ? (sanitizeMeta(meta) as Record<string, unknown>) : {}),
  };

  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}
