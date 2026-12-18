import test from "node:test";
import assert from "node:assert/strict";
import {
  extractTrustedClientIp,
  formatRateLimitHeaders,
  checkRateLimit,
  checkSharedRateLimit,
} from "../rate-limit.server.ts";

test("Rate Limiter - Prevents X-Forwarded-For spoofing when TRUST_PROXY is disabled", () => {
  const prev = process.env.TRUST_PROXY;
  delete process.env.TRUST_PROXY;
  try {
    const ip = extractTrustedClientIp({
      "x-forwarded-for": "1.2.3.4, 5.6.7.8",
      "x-real-ip": "10.0.0.1",
    });
    assert.equal(ip, "10.0.0.1");

    const noReal = extractTrustedClientIp({
      "x-forwarded-for": "1.2.3.4",
    });
    assert.equal(noReal, "local-client");
  } finally {
    if (prev !== undefined) process.env.TRUST_PROXY = prev;
  }
});

test("Rate Limiter - Extracts rightmost proxy hop when TRUST_PROXY=true", () => {
  const prev = process.env.TRUST_PROXY;
  process.env.TRUST_PROXY = "true";
  try {
    const ip = extractTrustedClientIp({
      "x-forwarded-for": "203.0.113.1, 198.51.100.2",
    });
    assert.equal(ip, "198.51.100.2");
  } finally {
    if (prev !== undefined) process.env.TRUST_PROXY = prev;
    else delete process.env.TRUST_PROXY;
  }
});

test("Rate Limiter - Enforces window limits and emits standard rate limit headers", async () => {
  const key = "rl-test-" + Date.now();
  const r1 = checkRateLimit(key, { windowMs: 60000, maxRequests: 2, keyPrefix: "t" });
  const r2 = checkRateLimit(key, { windowMs: 60000, maxRequests: 2, keyPrefix: "t" });
  const r3 = checkRateLimit(key, { windowMs: 60000, maxRequests: 2, keyPrefix: "t" });

  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);
  assert.ok(r3.retryAfterSec && r3.retryAfterSec >= 1);

  const headers = formatRateLimitHeaders(r3);
  assert.equal(headers["X-RateLimit-Limit"], "2");
  assert.equal(headers["X-RateLimit-Remaining"], "0");
  assert.ok(headers["Retry-After"]);

  const shared = await checkSharedRateLimit("shared-" + Date.now(), {
    windowMs: 60000,
    maxRequests: 5,
    keyPrefix: "t",
  });
  assert.equal(shared.allowed, true);
  assert.equal(shared.backend, "memory_fallback");
});
