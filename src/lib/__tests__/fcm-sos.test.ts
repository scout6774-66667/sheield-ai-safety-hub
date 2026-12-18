import test from "node:test";
import assert from "node:assert/strict";
import { prisma } from "../db.ts";
import {
  executeTriggerSos,
  executeCancelSos,
  executeResolveSos,
  executeAcknowledgeSosAttempt,
} from "../emergency-sos.server.ts";
import {
  executeRegisterFcmDevice,
  executeUnregisterFcmDevice,
  executeListFcmDevices,
} from "../fcm-devices.server.ts";
import { getFirebaseMessagingStatus } from "../firebase-admin.server.ts";

async function seedTestUser(id: string, phone: string, contacts: any[]) {
  await prisma.user.create({
    data: {
      id,
      full_name: `Test User ${id}`,
      email: `${id}@example.test`,
      phone,
      emergency_contacts: contacts,
      emergency_contact_name: contacts[0]?.name || null,
      emergency_contact_number: contacts[0]?.phone || null,
    } as any,
  });
}

test("FCM Config - Reports missing Firebase Admin credentials honestly", () => {
  const prevKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  const prevEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const prevPriv = process.env.FIREBASE_PRIVATE_KEY;
  delete process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  delete process.env.FIREBASE_CLIENT_EMAIL;
  delete process.env.FIREBASE_PRIVATE_KEY;

  try {
    const status = getFirebaseMessagingStatus();
    assert.equal(status.configured, false);
    assert.ok(status.missingVariables.includes("FIREBASE_CLIENT_EMAIL"));
    assert.ok(status.missingVariables.includes("FIREBASE_PRIVATE_KEY"));
  } finally {
    if (prevKey) process.env.FIREBASE_SERVICE_ACCOUNT_KEY = prevKey;
    if (prevEmail) process.env.FIREBASE_CLIENT_EMAIL = prevEmail;
    if (prevPriv) process.env.FIREBASE_PRIVATE_KEY = prevPriv;
  }
});

test("FCM Device Registration - Enforces ownership, masking, and cross-user protection", async () => {
  const userA = "fcm-user-a-" + Date.now();
  const userB = "fcm-user-b-" + Date.now();
  const token = "fcm_valid_token_example_1234567890abcdef";

  await seedTestUser(userA, "+919000000001", []);
  await seedTestUser(userB, "+919000000002", []);

  const reg = await executeRegisterFcmDevice(userA, {
    fcmToken: token,
    platform: "web",
    deviceLabel: "User A Chrome",
    contactPhone: "+91 98888 77777",
  });

  assert.equal(reg.platform, "web");
  assert.equal(reg.token_masked, "...abcdef");
  assert.equal((reg as any).fcm_token, undefined);

  // Cross-user registration of same token must fail
  await assert.rejects(
    () =>
      executeRegisterFcmDevice(userB, {
        fcmToken: token,
        platform: "web",
      }),
    /already registered to another account/,
  );

  // Cross-user unregister must fail
  await assert.rejects(
    () => executeUnregisterFcmDevice(userB, reg.id),
    /not found or access denied/,
  );

  const list = await executeListFcmDevices(userA);
  assert.equal(list.length, 1);

  const removed = await executeUnregisterFcmDevice(userA, reg.id);
  assert.equal(removed.success, true);
});

test("SOS FCM Dispatch - Full acceptance, GPS payload, idempotency, and resolution", async () => {
  const userId = "sos-user-1-" + Date.now();
  await seedTestUser(userId, "+919111111111", [
    { id: "c1", name: "Priya", phone: "+91 98765 00001", relationship: "Sister" },
  ]);

  await executeRegisterFcmDevice(userId, {
    fcmToken: "fcm_priya_device_token_1234567890",
    platform: "web",
    contactId: "c1",
    contactPhone: "+919876500001",
  });

  const sentPayloads: any[] = [];
  const mockMessaging = {
    send: async (msg: any) => {
      sentPayloads.push(msg);
      return "projects/shield-ai-ddb05/messages/msg-101";
    },
  };

  const idemKey = "idem-" + Date.now();
  const res = await executeTriggerSos(
    userId,
    {
      triggerType: "STANDARD",
      latitude: 22.5726,
      longitude: 88.3639,
      locationAddress: "Park Street, Kolkata",
      idempotencyKey: idemKey,
    },
    { messagingClient: mockMessaging },
  );

  assert.equal(res.deliveryStatus, "FCM_ACCEPTED");
  assert.equal(res.alert.fcm_accepted_count, 1);
  assert.equal(sentPayloads.length, 1);
  assert.equal(sentPayloads[0].data.latitude, "22.5726");
  assert.ok(sentPayloads[0].data.mapsUrl.includes("22.5726,88.3639"));

  // Duplicate idempotencyKey must NOT re-dispatch
  const dup = await executeTriggerSos(
    userId,
    {
      triggerType: "STANDARD",
      latitude: 22.5726,
      longitude: 88.3639,
      idempotencyKey: idemKey,
    },
    { messagingClient: mockMessaging },
  );
  assert.equal(dup.deduplicated, true);
  assert.equal(sentPayloads.length, 1);

  const resolved = await executeResolveSos(userId, {
    alertId: res.alert.id,
    notes: "Reached safe zone",
  });
  assert.equal(resolved.status, "RESOLVED");
  assert.equal(resolved.delivery_status, "RESOLVED");
});

test("SOS FCM Dispatch - Partial failure, NO_REGISTERED_DEVICE, GPS denied, and invalid token cleanup", async () => {
  const userId = "sos-user-2-" + Date.now();
  await seedTestUser(userId, "+919222222222", [
    { id: "c-ok", name: "Mom", phone: "+91 98000 11111", relationship: "Mother" },
    { id: "c-bad", name: "Dad", phone: "+91 98000 22222", relationship: "Father" },
    { id: "c-none", name: "Friend", phone: "+91 98000 33333", relationship: "Friend" },
  ]);

  const devOk = await executeRegisterFcmDevice(userId, {
    fcmToken: "fcm_valid_retry_token_1234567890",
    platform: "web",
    contactId: "c-ok",
    contactPhone: "+919800011111",
  });
  const devExpired = await executeRegisterFcmDevice(userId, {
    fcmToken: "fcm_expired_token_1234567890",
    platform: "web",
    contactId: "c-bad",
    contactPhone: "+919800022222",
  });

  let okAttempts = 0;
  const mockMessaging = {
    send: async (msg: any) => {
      if (msg.token === "fcm_valid_retry_token_1234567890") {
        okAttempts++;
        if (okAttempts === 1) {
          const err: any = new Error("Transient error");
          err.code = "messaging/internal-error";
          throw err;
        }
        return "msg-ok-after-retry";
      }
      const err: any = new Error("Token not registered");
      err.code = "messaging/registration-token-not-registered";
      throw err;
    },
  };

  // Trigger without GPS (permission denied)
  const res = await executeTriggerSos(
    userId,
    { triggerType: "SILENT" },
    { messagingClient: mockMessaging },
  );

  assert.equal(res.deliveryStatus, "PARTIALLY_SENT");
  assert.equal(res.alert.latitude, null);
  assert.equal(res.alert.longitude, null);
  assert.equal(okAttempts, 2);
  assert.ok(res.contactsNotified.some((c) => c.status === "FCM_ACCEPTED"));
  assert.ok(res.contactsNotified.some((c) => c.status === "NO_REGISTERED_DEVICE"));
  assert.ok(res.contactsNotified.some((c) => c.status === "FAILED"));

  // Expired token must be deactivated
  const refreshedExpired = await prisma.fcmDeviceRegistration.findUnique({
    where: { id: devExpired.id },
  });
  assert.equal(refreshedExpired?.is_active, false);

  // Valid device must remain active
  const refreshedOk = await prisma.fcmDeviceRegistration.findUnique({
    where: { id: devOk.id },
  });
  assert.equal(refreshedOk?.is_active, true);

  // Acknowledge notification attempt & verify authorization
  const attempts = await prisma.sosNotificationAttempt.findMany({
    where: { sos_alert_id: res.alert.id },
  });
  const okAttempt = attempts.find((a) => a.status === "FCM_ACCEPTED");
  assert.ok(okAttempt);
  await assert.rejects(
    () => executeAcknowledgeSosAttempt("unauthorized-user", okAttempt!.id),
    /Forbidden/,
  );
  const acked = await executeAcknowledgeSosAttempt(userId, okAttempt!.id);
  assert.equal(acked.status, "ACKNOWLEDGED");

  // Cancel active SOS
  const cancelled = await executeCancelSos(userId, {
    alertId: res.alert.id,
    reason: "False alarm",
  });
  assert.equal(cancelled.status, "CANCELLED");
});
