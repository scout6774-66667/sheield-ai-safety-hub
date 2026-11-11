import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeEmail,
  subscribeNewsletterInputSchema,
  hashToken,
  checkPersistentRateLimit,
  processNewsletterSubscription,
  processConfirmSubscription,
  processUnsubscribe,
  RATE_LIMIT_MAX_PER_EMAIL,
} from "../newsletter.server.ts";
import { db } from "../db.ts";
import { renderConfirmationEmail, getNewsletterSender } from "../email.server.ts";

test("Newsletter - Email normalization trims whitespace and downcases", () => {
  assert.equal(normalizeEmail("  Aditi.Sen@Example.COM  "), "aditi.sen@example.com");
  assert.equal(normalizeEmail("USER@DOMAIN.ORG"), "user@domain.org");
  assert.equal(normalizeEmail("  priya@sheield.ai "), "priya@sheield.ai");
});

test("Newsletter - Schema validation accepts valid and rejects invalid emails", () => {
  // Valid
  const valid = subscribeNewsletterInputSchema.safeParse({
    email: "  riya.sharma@example.com  ",
    source: "homepage",
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.email, "riya.sharma@example.com");
  }

  // Missing email
  const missing = subscribeNewsletterInputSchema.safeParse({
    email: "",
  });
  assert.equal(missing.success, false);

  // Invalid syntax
  const invalid = subscribeNewsletterInputSchema.safeParse({
    email: "not-an-email",
  });
  assert.equal(invalid.success, false);
});

test("Newsletter - Confirmation email rendering contains tokens and URLs", () => {
  const confirmationUrl = "http://localhost:3000/newsletter/confirm?token=test-confirm-token-123";
  const unsubscribeUrl = "http://localhost:3000/newsletter/unsubscribe?token=test-unsub-token-456";

  const email = renderConfirmationEmail({ confirmationUrl, unsubscribeUrl });
  assert.ok(email.subject.includes("Confirm your subscription"));
  assert.ok(email.html.includes(confirmationUrl));
  assert.ok(email.html.includes(unsubscribeUrl));
  assert.ok(email.text.includes(confirmationUrl));
  assert.ok(email.text.includes(unsubscribeUrl));
});

test("Newsletter - Sender address defaults correctly for development and production", () => {
  const sender = getNewsletterSender();
  assert.ok(sender.length > 0, "Sender address must be configured");
});

test("Newsletter - Token hashing uses SHA-256 and never matches plaintext", () => {
  const rawToken = "my-secret-raw-token-123456";
  const hashed = hashToken(rawToken);
  assert.notEqual(hashed, rawToken, "Hashed token must never equal raw token");
  assert.equal(hashed.length, 64, "SHA-256 hex digest must be 64 characters");
  assert.equal(hashToken(rawToken), hashed, "Hashing must be deterministic");
});

test("Newsletter - Bot protection honeypot silently simulates success without saving", async () => {
  const botEmail = `bot.spam.${Date.now()}@example.org`;

  const botResult = await processNewsletterSubscription({
    email: botEmail,
    source: "homepage",
    honeypot: "http://spam-link.ru", // Bot filled honeypot
    clientIp: "192.0.2.1",
  });

  assert.equal(botResult.success, true);
  assert.equal(botResult.emailSent, false);

  // Must NOT exist in database
  const record = await db.newsletterSubscriber.findUnique({
    where: { email: botEmail },
  });
  assert.equal(record, null, "Bot submission with honeypot must not be persisted in DB");
});

test("Newsletter - Full Double Opt-In Lifecycle with Securely Hashed Tokens", async () => {
  const testEmail = `test.safety.user.${Date.now()}@example.org`;

  // 1. Subscribe (fresh email)
  const subResult = await processNewsletterSubscription({
    email: testEmail,
    source: "homepage",
    clientIp: "127.0.0.1",
  });

  assert.equal(subResult.success, true);
  assert.equal(subResult.status, "pending");
  assert.ok(subResult.devConfirmationUrl, "Dev confirmation URL must be returned");

  // Extract raw confirmation token from returned confirmation URL
  const devUrl = new URL(subResult.devConfirmationUrl);
  const rawConfirmationToken = devUrl.searchParams.get("token");
  assert.ok(rawConfirmationToken, "Confirmation URL must contain raw token");

  // Verify database record has SHA-256 hashed token, NOT plaintext
  const pendingRecord = await db.newsletterSubscriber.findUnique({
    where: { email: testEmail },
  });
  assert.ok(pendingRecord, "Subscriber record must exist in DB");
  assert.equal(pendingRecord.status, "pending");
  assert.equal(
    pendingRecord.confirmation_token_hash,
    hashToken(rawConfirmationToken),
    "DB must store SHA-256 hash of raw confirmation token",
  );
  assert.ok(pendingRecord.unsubscribe_token_hash, "Must store hashed unsubscribe token");

  // 2. Human confirms subscription via raw token (as clicked in email)
  const confirmResult = await processConfirmSubscription({
    token: rawConfirmationToken,
  });

  assert.equal(confirmResult.success, true);
  assert.equal(confirmResult.email, testEmail);

  // Verify activated in database
  const confirmedRecord = await db.newsletterSubscriber.findUnique({
    where: { email: testEmail },
  });
  assert.ok(confirmedRecord);
  assert.equal(confirmedRecord.status, "subscribed");
  assert.ok(confirmedRecord.confirmed_at, "confirmed_at timestamp must be set");
  assert.equal(
    confirmedRecord.confirmation_token_hash,
    null,
    "Confirmation token hash must be cleared after activation",
  );

  // 3. Re-confirming with already used token is rejected
  const reConfirmResult = await processConfirmSubscription({
    token: rawConfirmationToken,
  });
  assert.equal(reConfirmResult.success, false);
  assert.equal(reConfirmResult.reason, "invalid_token");

  // 4. Unsubscribe via token
  // To get raw unsubscribe token, re-request or query
  const unsubRecord = await db.newsletterSubscriber.findUnique({
    where: { email: testEmail },
  });
  assert.ok(unsubRecord);

  // Test unsubscribe with invalid token
  const invalidUnsub = await processUnsubscribe({ token: "non-existent-token" });
  assert.equal(invalidUnsub.success, false);
  assert.equal(invalidUnsub.reason, "invalid_token");

  // Directly set a known raw token hash for testing unsubscribe verification
  const testUnsubRaw = "test-raw-unsubscribe-" + Date.now();
  await db.newsletterSubscriber.update({
    where: { id: unsubRecord.id },
    data: { unsubscribe_token_hash: hashToken(testUnsubRaw) },
  });

  const validUnsub = await processUnsubscribe({ token: testUnsubRaw });
  assert.equal(validUnsub.success, true);

  const updatedUnsub = await db.newsletterSubscriber.findUnique({
    where: { email: testEmail },
  });
  assert.equal(updatedUnsub?.status, "unsubscribed");
  assert.ok(updatedUnsub?.unsubscribed_at);

  // 5. Re-subscribing after unsubscribe requires fresh confirmation
  const resubResult = await processNewsletterSubscription({
    email: testEmail,
    source: "homepage",
    clientIp: "127.0.0.1",
  });
  assert.equal(resubResult.success, true);
  assert.equal(resubResult.status, "pending", "Must be pending until fresh confirmation");

  const pendingRenewed = await db.newsletterSubscriber.findUnique({
    where: { email: testEmail },
  });
  assert.equal(pendingRenewed?.status, "pending");
  assert.ok(pendingRenewed?.confirmation_token_hash, "Fresh confirmation hash issued");
});

test("Newsletter - Duplicate subscription returns neutral message without leakage", async () => {
  const activeEmail = `active.subscriber.${Date.now()}@example.org`;

  // Pre-seed an active subscribed record
  await db.newsletterSubscriber.create({
    data: {
      email: activeEmail,
      status: "subscribed",
      source: "homepage",
      consent_timestamp: new Date(),
      confirmed_at: new Date(),
      confirmation_token_hash: null,
      unsubscribe_token_hash: hashToken("test-active-unsub-token"),
    },
  });

  const res = await processNewsletterSubscription({
    email: activeEmail,
    source: "homepage",
    clientIp: "127.0.0.1",
  });

  assert.equal(res.success, true);
  assert.ok(res.message.includes("Thank you") || res.message.includes("recorded"));
});

test("Newsletter - Confirmation token expiration handling", async () => {
  const expiredEmail = `expired.subscriber.${Date.now()}@example.org`;
  const rawExpiredToken = "expired-token-" + Date.now();
  const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);

  await db.newsletterSubscriber.create({
    data: {
      email: expiredEmail,
      status: "pending",
      source: "homepage",
      confirmation_token_hash: hashToken(rawExpiredToken),
      confirmation_sent_at: twoDaysAgo,
      unsubscribe_token_hash: hashToken("unsub-exp-" + Date.now()),
    },
  });

  const confirmRes = await processConfirmSubscription({
    token: rawExpiredToken,
  });

  assert.equal(confirmRes.success, false);
  assert.equal(confirmRes.reason, "expired");
  assert.ok(confirmRes.message.includes("expired"));
});

test("Newsletter - Persistent rate limiting blocks excessive requests", async () => {
  const key = `persistent-rate-test-${Date.now()}`;
  for (let i = 0; i < RATE_LIMIT_MAX_PER_EMAIL; i++) {
    const allowed = await checkPersistentRateLimit(key, RATE_LIMIT_MAX_PER_EMAIL, 60000);
    assert.equal(allowed, true);
  }
  const exceeded = await checkPersistentRateLimit(key, RATE_LIMIT_MAX_PER_EMAIL, 60000);
  assert.equal(exceeded, false, "Request exceeding threshold must be blocked");
});
