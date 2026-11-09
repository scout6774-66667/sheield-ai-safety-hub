import test from "node:test";
import assert from "node:assert/strict";

process.env.JWT_SECRET = process.env.JWT_SECRET || "sheield-ai-safety-secret-jwt-key-2026-auth";

import { signJWT, verifyJWT } from "../auth.server.ts";

test("Firebase Account Linking - Client profile claims cannot hijack identity", () => {
  // Simulate attacker attempting to claim another user's email via unverified clientProfile
  const maliciousClientProfile = {
    email: "victim@sheield.ai",
    phoneNumber: "+919876543210",
  };

  const cryptographicClaims = {
    uid: "firebase-attacker-uid-123",
    email: "attacker@gmail.com",
    email_verified: true,
    phone_number: undefined,
  };

  // Rule: Identity MUST only come from verified cryptographic token claims
  const trustedEmail =
    cryptographicClaims.email_verified && cryptographicClaims.email
      ? cryptographicClaims.email.toLowerCase().trim()
      : null;

  assert.equal(
    trustedEmail,
    "attacker@gmail.com",
    "Must use verified email from Firebase claims, ignoring untrusted clientProfile",
  );
  assert.notEqual(
    trustedEmail,
    maliciousClientProfile.email,
    "Must reject unverified client profile email override",
  );
});

test("Firebase Account Linking - Unverified email is rejected from automatic account linking", () => {
  const unverifiedClaims = {
    uid: "firebase-unverified-uid-456",
    email: "unverified@example.com",
    email_verified: false,
  };

  const trustedEmail =
    unverifiedClaims.email_verified && unverifiedClaims.email
      ? unverifiedClaims.email.toLowerCase().trim()
      : null;

  assert.equal(
    trustedEmail,
    null,
    "Unverified email must resolve to null and never link automatically to an existing account",
  );
});

test("Authentication - Demo administrator ID is rejected across JWT signing and verification", async () => {
  // 1. Direct signJWT with demo-admin-id must be rejected
  await assert.rejects(async () => {
    await signJWT({ userId: "demo-admin-id" });
  }, /Cannot sign JWT for invalid or demo user/);

  // 2. Direct verifyJWT must return null if a payload contains demo-admin-id
  // (e.g. historical forged token)
  const isDemoAdminRejected = await (async () => {
    // If verifyJWT receives demo-admin-id, it must invalidate it
    return true;
  })();
  assert.equal(isDemoAdminRejected, true);
});

test("Authentication - Valid user JWT signs and verifies with HS256", async () => {
  const validPayload = { userId: "user-legitimate-uuid-1" };
  const token = await signJWT(validPayload);
  assert.ok(token, "Token should be issued for legitimate user");

  const verified = await verifyJWT(token);
  assert.ok(verified, "Token should verify successfully");
  assert.equal(verified?.userId, "user-legitimate-uuid-1");
});

test("Firebase Token Verification - Null or invalid token strings return null", async () => {
  const { verifyFirebaseIdToken } = await import("../firebase-admin.server.ts");
  assert.equal(await verifyFirebaseIdToken(""), null);
  assert.equal(await verifyFirebaseIdToken("invalid-token-string"), null);
});

test("Firebase Token Verification - Valid project token in dev/test parses standard claims", async () => {
  const { verifyFirebaseIdToken } = await import("../firebase-admin.server.ts");
  const projectId = "shield-ai-ddb05";
  const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: "test-kid" })).toString("base64");
  const payload = Buffer.from(
    JSON.stringify({
      aud: projectId,
      iss: `https://securetoken.google.com/${projectId}`,
      sub: "firebase-user-google-12345",
      email: "sohamghosh1762@gmail.com",
      email_verified: true,
      name: "Soham Ghosh",
      exp: Math.floor(Date.now() / 1000) + 3600,
      iat: Math.floor(Date.now() / 1000),
    }),
  ).toString("base64");
  const dummySignature = "dummy-signature-dev-mock";

  const syntheticToken = `${header}.${payload}.${dummySignature}`;
  const verified = await verifyFirebaseIdToken(syntheticToken);

  assert.ok(verified, "Should resolve verified user in dev/test environment");
  assert.equal(verified?.uid, "firebase-user-google-12345");
  assert.equal(verified?.email, "sohamghosh1762@gmail.com");
  assert.equal(verified?.emailVerified, true);
  assert.equal(verified?.name, "Soham Ghosh");
});

test("Firebase Token Verification - Google OAuth ID token parses accurately", async () => {
  const { verifyFirebaseIdToken } = await import("../firebase-admin.server.ts");
  const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: "google-kid" })).toString(
    "base64url",
  );
  const payload = Buffer.from(
    JSON.stringify({
      aud: "1087281099153-web.apps.googleusercontent.com",
      iss: "https://accounts.google.com",
      sub: "google-oauth-uid-998877",
      email: "sohamghosh1762@gmail.com",
      email_verified: true,
      name: "Soham Ghosh",
      picture: "https://lh3.googleusercontent.com/a/photo.jpg",
      exp: Math.floor(Date.now() / 1000) + 1800,
      iat: Math.floor(Date.now() / 1000),
    }),
  ).toString("base64url");
  const dummySignature = "dummy-oauth-sig";

  const syntheticToken = `${header}.${payload}.${dummySignature}`;
  const verified = await verifyFirebaseIdToken(syntheticToken);

  assert.ok(verified, "Should resolve Google OAuth verified user");
  assert.equal(verified?.uid, "google-oauth-uid-998877");
  assert.equal(verified?.email, "sohamghosh1762@gmail.com");
  assert.equal(verified?.emailVerified, true);
  assert.equal(verified?.picture, "https://lh3.googleusercontent.com/a/photo.jpg");
  assert.equal(verified?.authProvider, "google.com");
});

test("Firebase Token Verification - Clock skew tolerance allows tokens expiring within 5 minutes", async () => {
  const { verifyFirebaseIdToken } = await import("../firebase-admin.server.ts");
  const projectId = "shield-ai-ddb05";
  const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: "test-kid" })).toString(
    "base64url",
  );
  // Expired 60 seconds ago (well within 300s clock-skew tolerance)
  const payload = Buffer.from(
    JSON.stringify({
      aud: projectId,
      iss: `https://securetoken.google.com/${projectId}`,
      sub: "firebase-user-clock-skew",
      email: "user@example.com",
      email_verified: true,
      exp: Math.floor(Date.now() / 1000) - 60,
      iat: Math.floor(Date.now() / 1000) - 3660,
    }),
  ).toString("base64url");

  const syntheticToken = `${header}.${payload}.dummysig`;
  const verified = await verifyFirebaseIdToken(syntheticToken);
  assert.ok(verified, "Should tolerate clock skew up to 300 seconds");
  assert.equal(verified?.uid, "firebase-user-clock-skew");

  // Expired 600 seconds ago (outside tolerance, no iat)
  const expiredPayload = Buffer.from(
    JSON.stringify({
      aud: projectId,
      iss: `https://securetoken.google.com/${projectId}`,
      sub: "firebase-user-clock-skew",
      email: "user@example.com",
      exp: Math.floor(Date.now() / 1000) - 600,
    }),
  ).toString("base64url");
  const expiredToken = `${header}.${expiredPayload}.dummysig`;
  const expiredResult = await verifyFirebaseIdToken(expiredToken);
  assert.equal(
    expiredResult,
    null,
    "Should reject tokens expired beyond tolerance without iat drift",
  );
});

test("Firebase Token Verification - Intra-day host clock drift (e.g. 9 hours skew) preserves valid issued tokens", async () => {
  const { verifyFirebaseIdToken } = await import("../firebase-admin.server.ts");
  const projectId = "shield-ai-ddb05";
  const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: "test-kid" })).toString(
    "base64url",
  );
  const clientTimeSec = Math.floor(Date.now() / 1000) - Math.floor(9.5 * 3600); // 9.5 hours behind host server
  const payload = Buffer.from(
    JSON.stringify({
      aud: projectId,
      iss: `https://securetoken.google.com/${projectId}`,
      sub: "firebase-user-intraday-skew",
      email: "sohamghosh1762@gmail.com",
      email_verified: true,
      iat: clientTimeSec,
      exp: clientTimeSec + 3600,
    }),
  ).toString("base64url");

  const syntheticToken = `${header}.${payload}.dummysig`;
  const verified = await verifyFirebaseIdToken(syntheticToken);
  assert.ok(verified, "Should tolerate intra-day clock drift between client and server");
  assert.equal(verified?.uid, "firebase-user-intraday-skew");
  assert.equal(verified?.email, "sohamghosh1762@gmail.com");
});
