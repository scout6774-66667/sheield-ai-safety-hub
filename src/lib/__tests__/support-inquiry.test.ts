import test from "node:test";
import assert from "node:assert/strict";
import {
  contactInquiryInputSchema,
  checkRateLimit,
  rateLimitMap,
  RATE_LIMIT_MAX,
} from "../support.server.ts";

test("Support Inquiry - Validation Schema accepts valid inputs", () => {
  const valid = {
    name: "Aditi Sen",
    email: "aditi.sen@example.com",
    subject: "Feedback on Safe Route features",
    message: "The safe route suggestion along Central Avenue worked wonderfully.",
  };

  const parsed = contactInquiryInputSchema.safeParse(valid);
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.name, "Aditi Sen");
    assert.equal(parsed.data.email, "aditi.sen@example.com");
  }
});

test("Support Inquiry - Validation Schema trims whitespace correctly", () => {
  const unpadded = {
    name: "  Sneha Sharma  ",
    email: "  sneha@example.org  ",
    subject: "  Route Question  ",
    message: "  This is a question regarding route precision and corridors.  ",
  };

  const parsed = contactInquiryInputSchema.safeParse(unpadded);
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.name, "Sneha Sharma");
    assert.equal(parsed.data.email, "sneha@example.org");
    assert.equal(parsed.data.subject, "Route Question");
    assert.equal(
      parsed.data.message,
      "This is a question regarding route precision and corridors.",
    );
  }
});

test("Support Inquiry - Rejects invalid emails and short fields", () => {
  // Invalid email
  const badEmail = contactInquiryInputSchema.safeParse({
    name: "Aditi",
    email: "not-an-email",
    subject: "General inquiry",
    message: "Valid length message for testing.",
  });
  assert.equal(badEmail.success, false);

  // Short name (<2 chars)
  const shortName = contactInquiryInputSchema.safeParse({
    name: "A",
    email: "valid@example.com",
    subject: "General inquiry",
    message: "Valid length message for testing.",
  });
  assert.equal(shortName.success, false);

  // Short subject (<3 chars)
  const shortSubj = contactInquiryInputSchema.safeParse({
    name: "Aditi",
    email: "valid@example.com",
    subject: "Hi",
    message: "Valid length message for testing.",
  });
  assert.equal(shortSubj.success, false);

  // Short message (<10 chars)
  const shortMsg = contactInquiryInputSchema.safeParse({
    name: "Aditi",
    email: "valid@example.com",
    subject: "General inquiry",
    message: "Too short",
  });
  assert.equal(shortMsg.success, false);
});

test("Support Inquiry - Sliding-window rate limiter prevents abuse", () => {
  const testIp = "test-rate-limit-ip-" + Date.now();
  rateLimitMap.delete(testIp);

  // First RATE_LIMIT_MAX requests should succeed
  for (let i = 0; i < RATE_LIMIT_MAX; i++) {
    const allowed = checkRateLimit(testIp);
    assert.equal(allowed, true, `Request ${i + 1} should be permitted`);
  }

  // Next request exceeds rate limit and must be blocked
  const exceeded = checkRateLimit(testIp);
  assert.equal(exceeded, false, "Request exceeding threshold must be blocked");

  // Clean up
  rateLimitMap.delete(testIp);
});
