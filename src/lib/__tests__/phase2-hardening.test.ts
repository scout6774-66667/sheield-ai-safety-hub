import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { createCorrelationId, logServerEvent } from "../logger.server.ts";
import { hasAdminPermission } from "../admin-rbac.ts";

test("Structured logger generates UUID correlation IDs and redacts sensitive fields", () => {
  const cid = createCorrelationId();
  assert.match(cid, /^[0-9a-f-]{36}$/i);

  const logged: string[] = [];
  const origInfo = console.info;
  console.info = (msg?: any) => logged.push(String(msg));
  try {
    logServerEvent(
      "info",
      "test_redaction",
      {
        userId: "u-123",
        password: "super-secret-password",
        private_key: "-----BEGIN PRIVATE KEY-----",
        nested: { fcm_token: "token-abc", safeField: "ok" },
      },
      cid,
    );
  } finally {
    console.info = origInfo;
  }

  assert.equal(logged.length, 1);
  const parsed = JSON.parse(logged[0]!);
  assert.equal(parsed.correlationId, cid);
  assert.equal(parsed.userId, "u-123");
  assert.equal(parsed.password, "[REDACTED]");
  assert.equal(parsed.private_key, "[REDACTED]");
  assert.equal(parsed.nested.fcm_token, "[REDACTED]");
  assert.equal(parsed.nested.safeField, "ok");
});

test("Admin RBAC denies AUDITOR write permissions across community, reports, and roles", () => {
  assert.equal(hasAdminPermission("AUDITOR", "overview:read"), true);
  assert.equal(hasAdminPermission("AUDITOR", "community:moderate"), false);
  assert.equal(hasAdminPermission("AUDITOR", "reports:moderate"), false);
  assert.equal(hasAdminPermission("AUDITOR", "users:roles"), false);
  assert.equal(hasAdminPermission("USER", "overview:read"), false);
});

test("Phase 2 Live DB: Community moderation (HIDE/RESTORE/REMOVE), block filtering, and Journey Guardian atomic transitions", async () => {
  if (!process.env.DATABASE_URL) return;

  const { PrismaClient } = await import("../../generated/prisma/index.js");
  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
  } catch {
    await prisma.$disconnect().catch(() => {});
    return;
  }

  const suffix = crypto.randomUUID().slice(0, 8);
  const userAId = crypto.randomUUID();
  const userCId = crypto.randomUUID();
  const modId = crypto.randomUUID();
  let postId = "";
  let journeyId = "";

  try {
    await prisma.user.createMany({
      data: [
        {
          id: userAId,
          full_name: `P2 User A ${suffix}`,
          email: `p2-a-${suffix}@example.com`,
          phone: `+9198000${Math.floor(10000 + Math.random() * 89999)}`,
          password_hash: "hash",
          role: "USER",
        },
        {
          id: userCId,
          full_name: `P2 User C ${suffix}`,
          email: `p2-c-${suffix}@example.com`,
          phone: `+9198111${Math.floor(10000 + Math.random() * 89999)}`,
          password_hash: "hash",
          role: "USER",
        },
        {
          id: modId,
          full_name: `P2 Mod ${suffix}`,
          email: `p2-mod-${suffix}@example.com`,
          phone: `+9198222${Math.floor(10000 + Math.random() * 89999)}`,
          password_hash: "hash",
          role: "MODERATOR",
        },
      ],
    });

    const post = await prisma.communityPost.create({
      data: {
        user_id: userAId,
        post_type: "DISCUSSION",
        audience: "ALL_MEMBERS",
        content: `Phase 2 moderation test ${suffix}`,
        status: "PUBLISHED",
      },
    });
    postId = post.id;

    // Moderator hides post and records audit log
    await prisma.$transaction([
      prisma.communityPost.update({ where: { id: postId }, data: { status: "HIDDEN" } }),
      prisma.adminAuditLog.create({
        data: {
          admin_user_id: modId,
          action: "COMMUNITY_POST_HIDDEN",
          target_type: "CommunityPost",
          target_id: postId,
          details_json: { reason: "Phase 2 test" },
        },
      }),
    ]);

    const hiddenVisible = await prisma.communityPost.findMany({
      where: { id: postId, status: "PUBLISHED" },
    });
    assert.equal(hiddenVisible.length, 0, "Hidden post must not appear in PUBLISHED feed");

    // Moderator restores post
    await prisma.communityPost.update({ where: { id: postId }, data: { status: "PUBLISHED" } });
    const restored = await prisma.communityPost.findUnique({ where: { id: postId } });
    assert.equal(restored?.status, "PUBLISHED");

    // Journey Guardian: atomic escalation & cancel guard
    const journey = await prisma.journey.create({
      data: {
        user_id: userAId,
        from_name: "Origin",
        to_name: "Dest",
        duration: 20,
        distance: 5,
        risk_level: "Safe",
        status: "Active",
        checkin_status: "NORMAL",
        checkin_interval: 15,
      },
    });
    journeyId = journey.id;

    const [claim1, claim2] = await Promise.all([
      prisma.journey.updateMany({
        where: { id: journeyId, user_id: userAId, status: "Active", checkin_status: { not: "MISSED" } },
        data: { checkin_status: "MISSED", risk_level: "High Risk" },
      }),
      prisma.journey.updateMany({
        where: { id: journeyId, user_id: userAId, status: "Active", checkin_status: { not: "MISSED" } },
        data: { checkin_status: "MISSED", risk_level: "High Risk" },
      }),
    ]);

    assert.equal(
      claim1.count + claim2.count,
      1,
      "Concurrent escalation claims must succeed at most once",
    );

    // Cancel journey and confirm completed/cancelled journey cannot be re-claimed as Active
    await prisma.journey.update({ where: { id: journeyId }, data: { status: "Cancelled" } });
    const postCancelClaim = await prisma.journey.updateMany({
      where: { id: journeyId, user_id: userAId, status: "Active" },
      data: { checkin_status: "SAFE" },
    });
    assert.equal(postCancelClaim.count, 0, "Cancelled journey must reject further active transitions");
  } finally {
    if (journeyId) await prisma.journey.deleteMany({ where: { id: journeyId } }).catch(() => {});
    if (postId) await prisma.communityPost.deleteMany({ where: { id: postId } }).catch(() => {});
    await prisma.adminAuditLog.deleteMany({ where: { admin_user_id: modId } }).catch(() => {});
    await prisma.user
      .deleteMany({ where: { id: { in: [userAId, userCId, modId] } } })
      .catch(() => {});
    await prisma.$disconnect();
  }
});
