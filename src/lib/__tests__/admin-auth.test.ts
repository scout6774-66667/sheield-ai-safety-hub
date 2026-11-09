import test from "node:test";
import assert from "node:assert/strict";

// Ensure a valid test JWT_SECRET is available for unit testing
process.env.JWT_SECRET =
  process.env.JWT_SECRET || "test-jwt-secret-minimum-32-chars-long-sheield-ai-test";

import {
  USER_COOKIE_NAME,
  ADMIN_COOKIE_NAME,
  signJWT,
  verifyJWT,
  signAdminJWT,
  verifyAdminJWT,
  getAdminSessionCookieOptions,
} from "../auth.server.ts";

test("Administrator Authentication - Cookie name separation", () => {
  assert.equal(USER_COOKIE_NAME, "sheield_session", "User session cookie must be sheield_session");
  assert.equal(
    ADMIN_COOKIE_NAME,
    "sheield_admin_session",
    "Admin session cookie must be sheield_admin_session",
  );
  assert.notEqual(
    USER_COOKIE_NAME,
    ADMIN_COOKIE_NAME,
    "User and Admin cookie names must be completely distinct",
  );
});

test("Administrator Authentication - Admin cookie configuration", () => {
  const options = getAdminSessionCookieOptions(43200);
  assert.equal(options.httpOnly, true, "Admin cookie must be HttpOnly");
  assert.equal(options.sameSite, "lax", "Admin cookie must have SameSite: lax");
  assert.equal(options.path, "/", "Admin cookie must have Path: / so server functions receive it");
  assert.equal(options.maxAge, 43200, "Admin cookie must have valid maxAge");
});

test("Administrator Authentication - signAdminJWT and verifyAdminJWT roundtrip", async () => {
  const adminPayload = {
    userId: "valid-admin-uuid-123",
    email: "admin@sheield.ai",
    role: "ADMIN" as const,
  };

  const token = await signAdminJWT(adminPayload);
  assert.ok(typeof token === "string" && token.length > 20, "Should return valid JWT string");

  const verified = await verifyAdminJWT(token);
  assert.ok(verified, "Token must be verified successfully");
  assert.equal(verified.userId, adminPayload.userId);
  assert.equal(verified.email, adminPayload.email);
  assert.equal(verified.role, adminPayload.role);
});

test("Administrator Authentication - Demo administrator ID is rejected in signAdminJWT", async () => {
  await assert.rejects(
    async () => {
      await signAdminJWT({
        userId: "demo-admin-id",
        email: "demo@sheield.ai",
        role: "ADMIN",
      });
    },
    /Cannot sign JWT for invalid or demo user/,
    "signAdminJWT must strictly reject demo-admin-id",
  );
});

test("Session Separation - Normal user token is rejected by verifyAdminJWT", async () => {
  // A regular user token issued by signJWT has purpose: "user_session"
  const userToken = await signJWT({
    userId: "standard-user-uuid-456",
  });

  const verified = await verifyAdminJWT(userToken);
  assert.equal(
    verified,
    null,
    "verifyAdminJWT must return null for user tokens with purpose: user_session",
  );
});

test("Session Separation - Admin token is rejected by standard verifyJWT", async () => {
  const adminToken = await signAdminJWT({
    userId: "admin-user-uuid-789",
    email: "admin@sheield.ai",
    role: "ADMIN",
  });

  const verified = await verifyJWT(adminToken);
  assert.equal(
    verified,
    null,
    "verifyJWT must return null for admin tokens with purpose: admin_session",
  );
});

test("Administrator Authentication - Tampered or invalid token is rejected", async () => {
  const verified = await verifyAdminJWT("invalid.jwt.token");
  assert.equal(verified, null, "verifyAdminJWT must return null for malformed tokens");
});
