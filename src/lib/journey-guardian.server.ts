import { createServerFn } from "@tanstack/react-start";
import { prisma } from "./db.ts";
import { getCurrentUser } from "./auth.server.ts";
import {
  calculateHaversineDistance,
  calculateCorridorDeviation,
  detectProlongedStop,
  type LatLng,
} from "./journey-telemetry.ts";

export { calculateHaversineDistance, calculateCorridorDeviation, detectProlongedStop, type LatLng };

export async function executeStartJourney(
  userId: string,
  input: {
    fromName: string;
    toName: string;
    startLat?: number;
    startLng?: number;
    destLat?: number;
    destLng?: number;
    checkinInterval?: number;
    expectedDurationMin?: number;
  },
) {
  const startLat = input.startLat ?? 22.5726;
  const startLng = input.startLng ?? 88.3639;
  const destLat = input.destLat ?? 22.5855;
  const destLng = input.destLng ?? 88.4214;

  const distance = calculateHaversineDistance(startLat, startLng, destLat, destLng);
  const duration = input.expectedDurationMin ?? Math.max(15, Math.round(distance * 3));

  // Atomically cancel any existing active journeys and create the new active journey
  const journey = await prisma.$transaction(async (tx) => {
    await tx.journey.updateMany({
      where: { user_id: userId, status: "Active" },
      data: { status: "Cancelled" },
    });

    return tx.journey.create({
      data: {
        user_id: userId,
        from_name: input.fromName,
        to_name: input.toName,
        duration,
        distance,
        risk_level: distance > 20 ? "Moderate" : "Safe",
        status: "Active",
        start_lat: startLat,
        start_lng: startLng,
        dest_lat: destLat,
        dest_lng: destLng,
        current_lat: startLat,
        current_lng: startLng,
        last_ping_at: new Date(),
        checkin_status: "NORMAL",
        checkin_interval: input.checkinInterval || 15,
        events: {
          create: {
            event_type: "STARTED",
            latitude: startLat,
            longitude: startLng,
            details: `Journey started from ${input.fromName} to ${input.toName}. Estimated distance: ${distance}km`,
          },
        },
      },
      include: {
        events: {
          orderBy: { created_at: "desc" },
        },
      },
    });
  });

  return journey;
}

export async function executePingLocation(
  userId: string,
  journeyId: string,
  lat: number,
  lng: number,
) {
  const journey = await prisma.journey.findFirst({
    where: { id: journeyId, user_id: userId, status: "Active" },
  });

  if (!journey) {
    throw new Error("Active journey not found.");
  }

  const deviationKm =
    journey.start_lat && journey.start_lng && journey.dest_lat && journey.dest_lng
      ? calculateCorridorDeviation(
          lat,
          lng,
          journey.start_lat,
          journey.start_lng,
          journey.dest_lat,
          journey.dest_lng,
        )
      : 0;

  const isStop = detectProlongedStop(
    journey.current_lat,
    journey.current_lng,
    journey.last_ping_at,
    lat,
    lng,
    new Date(),
    10,
  );

  const isDeviated = deviationKm > 1.5;
  const newDeviationCount = isDeviated ? journey.deviation_count + 1 : journey.deviation_count;

  // Log events
  const eventsToCreate = [
    {
      journey_id: journey.id,
      event_type: "LOCATION_PING",
      latitude: lat,
      longitude: lng,
      details: `Corridor deviation: ${deviationKm}km`,
    },
  ];

  if (isDeviated) {
    eventsToCreate.push({
      journey_id: journey.id,
      event_type: "DEVIATION_ALERT",
      latitude: lat,
      longitude: lng,
      details: `Significant route deviation detected: ${deviationKm}km away from expected corridor.`,
    });
  }

  if (isStop) {
    eventsToCreate.push({
      journey_id: journey.id,
      event_type: "STOP_DETECTED",
      latitude: lat,
      longitude: lng,
      details: `Unusual prolonged stop detected. Inactive for over 10 minutes.`,
    });
  }

  const updatedJourney = await prisma.$transaction(async (tx) => {
    const claimed = await tx.journey.updateMany({
      where: { id: journey.id, user_id: userId, status: "Active" },
      data: {
        current_lat: lat,
        current_lng: lng,
        last_ping_at: new Date(),
        deviation_count: newDeviationCount,
        risk_level: isDeviated || newDeviationCount > 2 ? "High Risk" : journey.risk_level,
      },
    });

    if (claimed.count === 0) {
      throw new Error("Active journey not found or already closed.");
    }

    await tx.journeyEvent.createMany({
      data: eventsToCreate,
    });

    return tx.journey.findUnique({
      where: { id: journey.id },
      include: {
        events: {
          orderBy: { created_at: "desc" },
          take: 10,
        },
      },
    });
  });

  return {
    journey: updatedJourney,
    deviationKm,
    isDeviated,
    isStop,
  };
}

export async function executeSafetyCheckin(userId: string, journeyId: string) {
  return prisma.$transaction(async (tx) => {
    const journey = await tx.journey.findFirst({
      where: { id: journeyId, user_id: userId, status: "Active" },
    });
    if (!journey) throw new Error("Active journey not found.");

    const claimed = await tx.journey.updateMany({
      where: { id: journey.id, user_id: userId, status: "Active" },
      data: {
        checkin_status: "SAFE",
        last_ping_at: new Date(),
      },
    });
    if (claimed.count === 0) {
      throw new Error("Active journey not found or already closed.");
    }

    await tx.journeyEvent.create({
      data: {
        journey_id: journey.id,
        event_type: "CHECKIN_SAFE",
        latitude: journey.current_lat,
        longitude: journey.current_lng,
        details: "User confirmed safety check-in prompt on time.",
      },
    });

    return tx.journey.findUnique({ where: { id: journey.id } });
  });
}

export async function executeEscalateMissedCheckin(userId: string, journeyId: string) {
  // Atomically claim escalation so concurrent retries never dispatch duplicate SOS alerts
  const claimed = await prisma.$transaction(async (tx) => {
    const claimResult = await tx.journey.updateMany({
      where: {
        id: journeyId,
        user_id: userId,
        status: "Active",
        checkin_status: { not: "MISSED" },
      },
      data: {
        checkin_status: "MISSED",
        risk_level: "High Risk",
      },
    });

    const journey = await tx.journey.findFirst({
      where: { id: journeyId, user_id: userId },
      include: { user: true },
    });

    if (!journey) {
      throw new Error("Journey not found.");
    }

    if (claimResult.count === 0) {
      return { journey, alreadyEscalatedOrClosed: true };
    }

    await tx.journeyEvent.create({
      data: {
        journey_id: journey.id,
        event_type: "ESCALATED_SOS",
        latitude: journey.current_lat,
        longitude: journey.current_lng,
        details: "Safety check-in was missed! Escalated to emergency SOS dispatch.",
      },
    });

    return { journey, alreadyEscalatedOrClosed: false };
  });

  if (claimed.alreadyEscalatedOrClosed) {
    return { journey: claimed.journey, sosAlert: null, contacts: [], deduplicated: true };
  }

  const { journey } = claimed;
  const { decryptUserSensitiveFields } = await import("./crypto.server");
  const decryptedUser = decryptUserSensitiveFields(journey.user);
  const contacts =
    decryptedUser?.emergency_contact_name && decryptedUser?.emergency_contact_number
      ? [
          {
            name: decryptedUser.emergency_contact_name,
            phone: decryptedUser.emergency_contact_number,
            relation: "Primary Emergency Contact",
          },
        ]
      : [];

  // Trigger real SOS dispatch via emergency-sos.server (truthful FCM status, no fake SMS/112)
  const { executeTriggerSos } = await import("./emergency-sos.server");
  const sosResult = await executeTriggerSos(userId, {
    triggerType: "CHECKIN_ESCALATION",
    latitude: journey.current_lat ?? undefined,
    longitude: journey.current_lng ?? undefined,
    locationAddress: `Between ${journey.from_name} and ${journey.to_name}`,
    idempotencyKey: `journey-escalation-${journey.id}`,
  });

  return { journey, sosAlert: sosResult.alert, contacts, deduplicated: false };
}

export async function executeCompleteJourney(userId: string, journeyId: string) {
  return prisma.$transaction(async (tx) => {
    const journey = await tx.journey.findFirst({
      where: { id: journeyId, user_id: userId, status: "Active" },
    });
    if (!journey) throw new Error("Active journey not found.");

    const claimed = await tx.journey.updateMany({
      where: { id: journey.id, user_id: userId, status: "Active" },
      data: {
        status: "Completed",
        completed_at: new Date(),
        checkin_status: "NORMAL",
      },
    });
    if (claimed.count === 0) throw new Error("Active journey not found.");

    await tx.journeyEvent.create({
      data: {
        journey_id: journey.id,
        event_type: "COMPLETED",
        latitude: journey.current_lat,
        longitude: journey.current_lng,
        details: "Journey safely completed at destination.",
      },
    });

    return tx.journey.findUnique({ where: { id: journey.id } });
  });
}

export async function executeCancelJourney(userId: string, journeyId: string) {
  return prisma.$transaction(async (tx) => {
    const journey = await tx.journey.findFirst({
      where: { id: journeyId, user_id: userId, status: "Active" },
    });
    if (!journey) throw new Error("Active journey not found.");

    const claimed = await tx.journey.updateMany({
      where: { id: journey.id, user_id: userId, status: "Active" },
      data: {
        status: "Cancelled",
        completed_at: new Date(),
      },
    });
    if (claimed.count === 0) throw new Error("Active journey not found.");

    await tx.journeyEvent.create({
      data: {
        journey_id: journey.id,
        event_type: "CANCELLED",
        latitude: journey.current_lat,
        longitude: journey.current_lng,
        details: "Journey cancelled by user before completion.",
      },
    });

    return tx.journey.findUnique({ where: { id: journey.id } });
  });
}

// TanStack Start Server Functions
export const startJourney = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const payload = d && typeof d === "object" && "data" in d ? (d as any).data : d;
    if (!payload || typeof payload !== "object") {
      throw new Error("Invalid journey payload.");
    }
    const fromName = typeof (payload as any).fromName === "string" ? (payload as any).fromName.trim() : "";
    const toName = typeof (payload as any).toName === "string" ? (payload as any).toName.trim() : "";
    if (!fromName || fromName.length > 150 || !toName || toName.length > 150) {
      throw new Error("Origin and destination names are required (max 150 characters).");
    }
    const checkinInterval =
      typeof (payload as any).checkinInterval === "number" &&
      Number.isFinite((payload as any).checkinInterval)
        ? Math.min(120, Math.max(1, Math.round((payload as any).checkinInterval)))
        : undefined;
    const expectedDurationMin =
      typeof (payload as any).expectedDurationMin === "number" &&
      Number.isFinite((payload as any).expectedDurationMin)
        ? Math.min(720, Math.max(1, Math.round((payload as any).expectedDurationMin)))
        : undefined;
    return {
      fromName,
      toName,
      startLat: typeof (payload as any).startLat === "number" ? (payload as any).startLat : undefined,
      startLng: typeof (payload as any).startLng === "number" ? (payload as any).startLng : undefined,
      destLat: typeof (payload as any).destLat === "number" ? (payload as any).destLat : undefined,
      destLng: typeof (payload as any).destLng === "number" ? (payload as any).destLng : undefined,
      checkinInterval,
      expectedDurationMin,
    };
  })
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeStartJourney(auth.user.id, data);
  });

export const pingJourneyLocation = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const payload = d && typeof d === "object" && "data" in d ? (d as any).data : d;
    const journeyId = typeof (payload as any)?.journeyId === "string" ? (payload as any).journeyId.trim() : "";
    const lat = (payload as any)?.lat;
    const lng = (payload as any)?.lng;
    if (!journeyId || typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      throw new Error("Invalid journey location coordinates.");
    }
    return { journeyId, lat, lng };
  })
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executePingLocation(auth.user.id, data.journeyId, data.lat, data.lng);
  });

export const submitSafetyCheckin = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const payload = d && typeof d === "object" && "data" in d ? (d as any).data : d;
    const journeyId = typeof (payload as any)?.journeyId === "string" ? (payload as any).journeyId.trim() : "";
    if (!journeyId) throw new Error("Journey ID is required.");
    return { journeyId };
  })
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeSafetyCheckin(auth.user.id, data.journeyId);
  });

export const escalateMissedCheckin = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const payload = d && typeof d === "object" && "data" in d ? (d as any).data : d;
    const journeyId = typeof (payload as any)?.journeyId === "string" ? (payload as any).journeyId.trim() : "";
    if (!journeyId) throw new Error("Journey ID is required.");
    return { journeyId };
  })
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeEscalateMissedCheckin(auth.user.id, data.journeyId);
  });

export const completeJourney = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const payload = d && typeof d === "object" && "data" in d ? (d as any).data : d;
    const journeyId = typeof (payload as any)?.journeyId === "string" ? (payload as any).journeyId.trim() : "";
    if (!journeyId) throw new Error("Journey ID is required.");
    return { journeyId };
  })
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeCompleteJourney(auth.user.id, data.journeyId);
  });

export const cancelJourney = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const payload = d && typeof d === "object" && "data" in d ? (d as any).data : d;
    const journeyId = typeof (payload as any)?.journeyId === "string" ? (payload as any).journeyId.trim() : "";
    if (!journeyId) throw new Error("Journey ID is required.");
    return { journeyId };
  })
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeCancelJourney(auth.user.id, data.journeyId);
  });

export const getActiveJourney = createServerFn({ method: "GET" }).handler(async () => {
  const auth = await getCurrentUser();
  if (!auth.user) throw new Error("Unauthorized");
  return prisma.journey.findFirst({
    where: { user_id: auth.user.id, status: "Active" },
    include: {
      events: {
        orderBy: { created_at: "desc" },
        take: 15,
      },
    },
  });
});

export const getJourneyHistory = createServerFn({ method: "GET" }).handler(async () => {
  const auth = await getCurrentUser();
  if (!auth.user) throw new Error("Unauthorized");
  return prisma.journey.findMany({
    where: { user_id: auth.user.id },
    orderBy: { created_at: "desc" },
    take: 20,
    include: {
      events: {
        orderBy: { created_at: "desc" },
        take: 5,
      },
    },
  });
});
