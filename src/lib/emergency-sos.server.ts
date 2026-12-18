import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { prisma } from "./db.ts";
import { getCurrentUser } from "./auth.server.ts";
import { enforceSharedRateLimit } from "./rate-limit.server.ts";
import { normalizeContactPhone } from "./fcm-devices.server.ts";

export type SosTriggerType = "STANDARD" | "SILENT" | "VOICE" | "GESTURE" | "CHECKIN_ESCALATION";

export type SosDeliveryStatus =
  | "PENDING"
  | "DISPATCHING"
  | "FCM_ACCEPTED"
  | "PARTIALLY_SENT"
  | "FAILED"
  | "AWAITING_CONFIGURATION"
  | "RESOLVED"
  | "CANCELLED";

export type AttemptStatus =
  | "PENDING"
  | "DISPATCHING"
  | "FCM_ACCEPTED"
  | "FAILED"
  | "AWAITING_CONFIGURATION"
  | "NO_REGISTERED_DEVICE"
  | "ACKNOWLEDGED";

export interface ContactNotificationResult {
  contactId?: string;
  name: string;
  phone: string;
  relation: string;
  channel: "FCM";
  status: AttemptStatus;
  deviceId?: string | null;
  fcmMessageId?: string | null;
  errorCode?: string | null;
  error?: string | null;
  dispatchedAt: string;
}

const INVALID_TOKEN_CODES = new Set([
  "messaging/registration-token-not-registered",
  "messaging/invalid-registration-token",
]);

const TRANSIENT_FCM_CODES = new Set([
  "messaging/internal-error",
  "messaging/server-unavailable",
  "messaging/too-many-requests",
]);

function validateCoordinates(
  lat?: number,
  lng?: number,
): { lat: number | null; lng: number | null } {
  if (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  ) {
    return { lat, lng };
  }
  return { lat: null, lng: null };
}

async function recordSosAudit(
  sosAlertId: string,
  actorUserId: string | null,
  action: string,
  details?: Record<string, unknown>,
) {
  try {
    await prisma.sosAuditLog.create({
      data: {
        sos_alert_id: sosAlertId,
        actor_user_id: actorUserId,
        action,
        details_json: (details || {}) as any,
      },
    });
  } catch (err) {
    console.warn(`[SOS Audit] Failed to write audit log (${action}):`, err);
  }
}

export async function executeTriggerSos(
  userId: string,
  input: {
    triggerType?: SosTriggerType;
    latitude?: number;
    longitude?: number;
    locationAddress?: string;
    idempotencyKey?: string;
  },
  options?: { messagingClient?: any },
) {
  // 1. Idempotency check BEFORE rate-limiting duplicate clicks
  if (input.idempotencyKey) {
    const existing = await prisma.sosAlert.findFirst({
      where: { user_id: userId, idempotency_key: input.idempotencyKey },
    });
    if (existing) {
      return {
        alert: existing,
        contactsNotified:
          (existing.contacts_notified as unknown as ContactNotificationResult[]) || [],
        deliveryStatus: existing.delivery_status as SosDeliveryStatus,
        messageDispatched: `SOS already recorded (${existing.id})`,
        deduplicated: true,
      };
    }
  }

  // 2. Rate limit: Max 5 triggers per 10 minutes per user (shared PostgreSQL in production)
  await enforceSharedRateLimit(userId, {
    maxRequests: 5,
    windowMs: 10 * 60 * 1000,
    keyPrefix: "sos",
  });

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!dbUser) {
    throw new Error("Authenticated user account not found for SOS dispatch.");
  }

  const { decryptUserSensitiveFields } = await import("./crypto.server.ts");
  const user = decryptUserSensitiveFields(dbUser);

  const triggerType = input.triggerType || "STANDARD";
  const { lat, lng } = validateCoordinates(input.latitude, input.longitude);
  const hasCoords = lat !== null && lng !== null;
  const timestampIso = new Date().toISOString();
  const mapsUrl = hasCoords ? `https://maps.google.com/?q=${lat},${lng}` : null;
  const address =
    input.locationAddress?.trim() ||
    (hasCoords
      ? `GPS Coordinates (${lat!.toFixed(5)}, ${lng!.toFixed(5)})`
      : "Location unavailable (GPS permission denied or not provided)");

  // 3. Collect user-configured emergency contacts (never fabricate fallback contacts)
  const configuredContacts: Array<{
    id?: string;
    name: string;
    phone: string;
    normalizedPhone: string | null;
    relation: string;
  }> = [];

  if (Array.isArray(user.emergency_contacts) && user.emergency_contacts.length > 0) {
    for (const rawContact of user.emergency_contacts as any[]) {
      const c = rawContact as { id?: string; name?: string; phone?: string; relationship?: string };
      if (c?.name && c?.phone) {
        configuredContacts.push({
          id: c.id,
          name: c.name,
          phone: c.phone,
          normalizedPhone: normalizeContactPhone(c.phone),
          relation: c.relationship || "Emergency Contact",
        });
      }
    }
  } else if (user.emergency_contact_name && user.emergency_contact_number) {
    configuredContacts.push({
      name: user.emergency_contact_name,
      phone: user.emergency_contact_number,
      normalizedPhone: normalizeContactPhone(user.emergency_contact_number),
      relation: "Primary Emergency Contact",
    });
  }

  // 4. Create persistent SOS event with initial PENDING status
  const createdAlert = await prisma.sosAlert.create({
    data: {
      user_id: user.id,
      status: "ACTIVE",
      trigger_type: triggerType,
      latitude: lat,
      longitude: lng,
      location_address: address,
      idempotency_key: input.idempotencyKey || null,
      sms_dispatched_count: 0,
      fcm_accepted_count: 0,
      contacts_notified: [],
      delivery_status: "PENDING",
      response_status: "CREATED",
    },
  });

  await recordSosAudit(createdAlert.id, user.id, "CREATED", {
    triggerType,
    hasCoords,
    contactCount: configuredContacts.length,
  });

  const senderName = user.full_name || "SHEield User";
  const locationText = hasCoords
    ? `Location: ${lat!.toFixed(5)}, ${lng!.toFixed(5)} (${address})`
    : `Location: ${address}`;
  const emergencyMessage = `EMERGENCY SOS (${triggerType}): ${senderName} triggered an emergency alert at ${timestampIso}. ${locationText}`;

  // 5. Find registered FCM devices associated with saved contacts (user's contact bindings or linked accounts)
  const contactPhones = configuredContacts
    .map((c) => c.normalizedPhone)
    .filter((p): p is string => Boolean(p));

  const candidateDevices =
    configuredContacts.length > 0
      ? await prisma.fcmDeviceRegistration.findMany({
          where: { is_active: true },
        })
      : [];

  // Also check if any contact phone belongs to another registered SHEield user with active devices
  const linkedUsers =
    contactPhones.length > 0
      ? await prisma.user.findMany({
          where: { phone: { not: null } },
          select: { id: true, phone: true },
        })
      : [];
  const phoneToLinkedUserIds = new Map<string, string[]>();
  for (const lu of linkedUsers) {
    const norm = normalizeContactPhone(lu.phone);
    if (norm) {
      const list = phoneToLinkedUserIds.get(norm) || [];
      list.push(lu.id);
      phoneToLinkedUserIds.set(norm, list);
    }
  }

  // Resolve Firebase Admin Messaging
  let messaging = options?.messagingClient || null;
  if (!messaging) {
    const { getFirebaseAdminMessaging } = await import("./firebase-admin.server.ts");
    messaging = await getFirebaseAdminMessaging();
  }

  await prisma.sosAlert.update({
    where: { id: createdAlert.id },
    data: { delivery_status: "DISPATCHING" },
  });
  await recordSosAudit(createdAlert.id, user.id, "DISPATCH_STARTED", {
    fcmConfigured: Boolean(messaging),
  });

  const contactsNotified: ContactNotificationResult[] = [];
  let acceptedCount = 0;
  let failedCount = 0;
  let noDeviceCount = 0;
  let awaitingConfigCount = 0;

  for (const contact of configuredContacts) {
    const linkedIds = contact.normalizedPhone
      ? phoneToLinkedUserIds.get(contact.normalizedPhone) || []
      : [];

    const matchingDevices = candidateDevices.filter((d) => {
      if (!d.is_active) return false;
      if (d.user_id === user.id) {
        if (contact.id && d.contact_id === contact.id) return true;
        if (contact.normalizedPhone && d.contact_phone === contact.normalizedPhone) return true;
      }
      if (linkedIds.includes(d.user_id)) return true;
      return false;
    });

    if (matchingDevices.length === 0) {
      noDeviceCount++;
      const reason = "No registered FCM push notification device linked to this emergency contact.";
      await prisma.sosNotificationAttempt.create({
        data: {
          sos_alert_id: createdAlert.id,
          recipient_name: contact.name,
          recipient_phone: contact.phone,
          channel: "FCM",
          status: "NO_REGISTERED_DEVICE",
          error_message: reason,
        },
      });
      contactsNotified.push({
        contactId: contact.id,
        name: contact.name,
        phone: contact.phone,
        relation: contact.relation,
        channel: "FCM",
        status: "NO_REGISTERED_DEVICE",
        error: reason,
        dispatchedAt: new Date().toISOString(),
      });
      continue;
    }

    if (!messaging) {
      awaitingConfigCount++;
      const reason =
        "Firebase Admin credentials (FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY) are not configured on the server.";
      for (const dev of matchingDevices) {
        await prisma.sosNotificationAttempt.create({
          data: {
            sos_alert_id: createdAlert.id,
            device_id: dev.id,
            recipient_name: contact.name,
            recipient_phone: contact.phone,
            channel: "FCM",
            status: "AWAITING_CONFIGURATION",
            error_message: reason,
          },
        });
      }
      contactsNotified.push({
        contactId: contact.id,
        name: contact.name,
        phone: contact.phone,
        relation: contact.relation,
        channel: "FCM",
        status: "AWAITING_CONFIGURATION",
        error: reason,
        dispatchedAt: new Date().toISOString(),
      });
      continue;
    }

    // Dispatch via Firebase Admin SDK with bounded transient retry
    for (const dev of matchingDevices) {
      const fcmPayload = {
        token: dev.fcm_token,
        notification: {
          title: `🚨 Emergency SOS from ${senderName}`,
          body: emergencyMessage,
        },
        data: {
          sosAlertId: createdAlert.id,
          senderName,
          triggerType,
          message: emergencyMessage,
          timestamp: timestampIso,
          latitude: hasCoords ? String(lat) : "",
          longitude: hasCoords ? String(lng) : "",
          mapsUrl: mapsUrl || "",
          alertUrl: "/dashboard?tab=SOS",
        },
        webpush: {
          fcmOptions: {
            link: "/dashboard?tab=SOS",
          },
        },
      };

      let fcmStatus: AttemptStatus = "FAILED";
      let messageId: string | null = null;
      let errCode: string | null = null;
      let errMsg: string | null = null;
      let attempts = 0;

      for (let attempt = 1; attempt <= 2; attempt++) {
        attempts = attempt;
        try {
          messageId = await messaging.send(fcmPayload);
          fcmStatus = "FCM_ACCEPTED";
          errCode = null;
          errMsg = null;
          break;
        } catch (err: any) {
          errCode = err?.code || "messaging/unknown-error";
          errMsg = err?.message || "FCM dispatch failed";
          if (errCode && INVALID_TOKEN_CODES.has(errCode)) {
            // Deactivate expired/unregistered token automatically
            await prisma.fcmDeviceRegistration.update({
              where: { id: dev.id },
              data: { is_active: false },
            });
            await recordSosAudit(createdAlert.id, user.id, "TOKEN_CLEANUP", {
              deviceId: dev.id,
              reason: errCode,
            });
            break;
          }
          if (errCode && TRANSIENT_FCM_CODES.has(errCode) && attempt < 2) {
            await new Promise((r) => setTimeout(r, 300));
            continue;
          }
          break;
        }
      }

      if (fcmStatus === "FCM_ACCEPTED") acceptedCount++;
      else failedCount++;

      await prisma.sosNotificationAttempt.create({
        data: {
          sos_alert_id: createdAlert.id,
          device_id: dev.id,
          recipient_name: contact.name,
          recipient_phone: contact.phone,
          channel: "FCM",
          status: fcmStatus,
          fcm_message_id: messageId,
          error_code: errCode,
          error_message: errMsg,
          attempt_count: attempts,
          dispatched_at: new Date(),
        },
      });

      contactsNotified.push({
        contactId: contact.id,
        name: contact.name,
        phone: contact.phone,
        relation: contact.relation,
        channel: "FCM",
        status: fcmStatus,
        deviceId: dev.id,
        fcmMessageId: messageId,
        errorCode: errCode,
        error: errMsg,
        dispatchedAt: new Date().toISOString(),
      });
    }
  }

  // 6. Compute truthful final delivery status (never label FCM acceptance as DELIVERED)
  let finalDeliveryStatus: SosDeliveryStatus = "AWAITING_CONFIGURATION";
  if (configuredContacts.length === 0) {
    finalDeliveryStatus = "AWAITING_CONFIGURATION";
  } else if (awaitingConfigCount > 0 && acceptedCount === 0 && failedCount === 0) {
    finalDeliveryStatus = "AWAITING_CONFIGURATION";
  } else if (acceptedCount > 0 && failedCount === 0 && noDeviceCount === 0) {
    finalDeliveryStatus = "FCM_ACCEPTED";
  } else if (acceptedCount > 0) {
    finalDeliveryStatus = "PARTIALLY_SENT";
  } else if (failedCount > 0 || noDeviceCount > 0) {
    finalDeliveryStatus = "FAILED";
  }

  const alert = await prisma.sosAlert.update({
    where: { id: createdAlert.id },
    data: {
      fcm_accepted_count: acceptedCount,
      contacts_notified: contactsNotified as any,
      delivery_status: finalDeliveryStatus,
      response_status: acceptedCount > 0 ? "DISPATCHED" : "CREATED",
    },
  });

  await recordSosAudit(createdAlert.id, user.id, finalDeliveryStatus, {
    acceptedCount,
    failedCount,
    noDeviceCount,
    awaitingConfigCount,
  });

  const notifDetail =
    finalDeliveryStatus === "FCM_ACCEPTED"
      ? `FCM accepted push alert for ${acceptedCount} registered contact device(s).`
      : finalDeliveryStatus === "PARTIALLY_SENT"
        ? `FCM accepted alert for ${acceptedCount} device(s), while ${failedCount + noDeviceCount} contact(s) could not be reached.`
        : finalDeliveryStatus === "AWAITING_CONFIGURATION"
          ? configuredContacts.length === 0
            ? "SOS recorded. No emergency contacts configured on your profile."
            : "SOS recorded. Firebase Admin credentials for FCM are not configured on the server."
          : `SOS recorded, but push dispatch did not reach any device (${noDeviceCount} without registered devices, ${failedCount} failed).`;

  await prisma.notification.create({
    data: {
      user_id: user.id,
      title: `🚨 ${triggerType} SOS (${finalDeliveryStatus})`,
      message: `${notifDetail} ${locationText}`,
    },
  });

  await prisma.report.create({
    data: {
      user_id: user.id,
      title: `Emergency SOS (${triggerType})`,
      location: address,
      time_ago: "Just now",
      distance_away: "0 km",
      risk_level: "High Risk",
    },
  });

  return {
    alert,
    contactsNotified,
    deliveryStatus: finalDeliveryStatus,
    messageDispatched: emergencyMessage,
    deduplicated: false,
  };
}

export async function executeCancelSos(
  userId: string,
  input: {
    alertId: string;
    reason: string;
  },
) {
  const alert = await prisma.sosAlert.findFirst({
    where: { id: input.alertId, user_id: userId, status: "ACTIVE" },
  });

  if (!alert) {
    throw new Error("Active SOS alert not found.");
  }

  const updated = await prisma.sosAlert.update({
    where: { id: alert.id },
    data: {
      status: "CANCELLED",
      delivery_status: "CANCELLED",
      cancellation_reason: input.reason || "User reported safe / accidental trigger",
      resolved_at: new Date(),
    },
  });

  await recordSosAudit(alert.id, userId, "CANCELLED", {
    reason: input.reason || "User reported safe",
  });

  await prisma.notification.create({
    data: {
      user_id: userId,
      title: "SOS Alert Cancelled",
      message: `Emergency SOS marked cancelled. Reason: ${input.reason}`,
    },
  });

  return updated;
}

export async function executeResolveSos(
  userId: string,
  input: { alertId: string; notes?: string },
) {
  const alert = await prisma.sosAlert.findFirst({
    where: { id: input.alertId, user_id: userId, status: "ACTIVE" },
  });

  if (!alert) {
    throw new Error("Active SOS alert not found.");
  }

  const updated = await prisma.sosAlert.update({
    where: { id: alert.id },
    data: {
      status: "RESOLVED",
      delivery_status: "RESOLVED",
      response_status: "RESOLVED",
      resolution_notes: input.notes || "Resolved by user",
      resolved_at: new Date(),
    },
  });

  await recordSosAudit(alert.id, userId, "RESOLVED", {
    notes: input.notes || "Resolved by user",
  });

  return updated;
}

export async function executeAcknowledgeSosAttempt(userId: string, attemptId: string) {
  const attempt = await prisma.sosNotificationAttempt.findUnique({
    where: { id: attemptId },
  });

  if (!attempt) {
    throw new Error("Notification attempt not found.");
  }

  const [alert, device] = await Promise.all([
    prisma.sosAlert.findUnique({ where: { id: attempt.sos_alert_id } }),
    attempt.device_id
      ? prisma.fcmDeviceRegistration.findUnique({ where: { id: attempt.device_id } })
      : Promise.resolve(null),
  ]);

  const isOwner = alert?.user_id === userId;
  const isRecipientDeviceOwner = device?.user_id === userId;
  if (!isOwner && !isRecipientDeviceOwner) {
    throw new Error("Forbidden: You are not authorized to acknowledge this notification.");
  }

  const updated = await prisma.sosNotificationAttempt.update({
    where: { id: attempt.id },
    data: {
      status: "ACKNOWLEDGED",
      acknowledged_at: new Date(),
    },
  });

  await recordSosAudit(attempt.sos_alert_id, userId, "ACKNOWLEDGED", {
    attemptId: attempt.id,
  });

  return updated;
}

// TanStack Start Server Functions
export const triggerSosAlert = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const payload = d && typeof d === "object" && "data" in d ? (d as any).data : d;
    return z
      .object({
        triggerType: z
          .enum(["STANDARD", "SILENT", "VOICE", "GESTURE", "CHECKIN_ESCALATION"])
          .optional(),
        latitude: z.number().min(-90).max(90).optional(),
        longitude: z.number().min(-180).max(180).optional(),
        locationAddress: z.string().trim().max(250).optional(),
        idempotencyKey: z.string().trim().max(120).optional(),
      })
      .optional()
      .parse(payload);
  })
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeTriggerSos(auth.user.id, data || {});
  });

export const cancelSosAlert = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const payload = d && typeof d === "object" && "data" in d ? (d as any).data : d;
    return z
      .object({
        alertId: z.string().min(1),
        reason: z.string().trim().min(1).max(300),
      })
      .parse(payload);
  })
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeCancelSos(auth.user.id, data);
  });

export const resolveSosAlert = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const payload = d && typeof d === "object" && "data" in d ? (d as any).data : d;
    return z
      .object({
        alertId: z.string().min(1),
        notes: z.string().trim().max(500).optional(),
      })
      .parse(payload);
  })
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeResolveSos(auth.user.id, data);
  });

export const acknowledgeSosAttempt = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const payload = d && typeof d === "object" && "data" in d ? (d as any).data : d;
    return z.object({ attemptId: z.string().min(1) }).parse(payload);
  })
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeAcknowledgeSosAttempt(auth.user.id, data.attemptId);
  });

export const getActiveSosAlert = createServerFn({ method: "GET" }).handler(async () => {
  const auth = await getCurrentUser();
  if (!auth.user) throw new Error("Unauthorized");
  return prisma.sosAlert.findFirst({
    where: { user_id: auth.user.id, status: "ACTIVE" },
    orderBy: { created_at: "desc" },
  });
});

export const getSosHistory = createServerFn({ method: "GET" }).handler(async () => {
  const auth = await getCurrentUser();
  if (!auth.user) throw new Error("Unauthorized");
  return prisma.sosAlert.findMany({
    where: { user_id: auth.user.id },
    orderBy: { created_at: "desc" },
    take: 20,
  });
});

export const getSosConfigStatus = createServerFn({ method: "GET" }).handler(async () => {
  const auth = await getCurrentUser();
  if (!auth.user) throw new Error("Unauthorized");
  const { getFirebaseMessagingStatus } = await import("./firebase-admin.server.ts");
  return getFirebaseMessagingStatus();
});
