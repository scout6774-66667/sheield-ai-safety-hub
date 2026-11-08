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

  // Mark existing active journeys as cancelled
  await prisma.journey.updateMany({
    where: { user_id: userId, status: "Active" },
    data: { status: "Cancelled" },
  });

  const journey = await prisma.journey.create({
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

  await prisma.journeyEvent.createMany({
    data: eventsToCreate,
  });

  const updatedJourney = await prisma.journey.update({
    where: { id: journey.id },
    data: {
      current_lat: lat,
      current_lng: lng,
      last_ping_at: new Date(),
      deviation_count: newDeviationCount,
      risk_level: isDeviated || newDeviationCount > 2 ? "High Risk" : journey.risk_level,
    },
    include: {
      events: {
        orderBy: { created_at: "desc" },
        take: 10,
      },
    },
  });

  return {
    journey: updatedJourney,
    deviationKm,
    isDeviated,
    isStop,
  };
}

export async function executeSafetyCheckin(userId: string, journeyId: string) {
  const journey = await prisma.journey.findFirst({
    where: { id: journeyId, user_id: userId, status: "Active" },
  });

  if (!journey) throw new Error("Active journey not found.");

  await prisma.journeyEvent.create({
    data: {
      journey_id: journey.id,
      event_type: "CHECKIN_SAFE",
      latitude: journey.current_lat,
      longitude: journey.current_lng,
      details: "User confirmed safety check-in prompt on time.",
    },
  });

  return prisma.journey.update({
    where: { id: journey.id },
    data: {
      checkin_status: "SAFE",
      last_ping_at: new Date(),
    },
  });
}

export async function executeEscalateMissedCheckin(userId: string, journeyId: string) {
  const journey = await prisma.journey.findFirst({
    where: { id: journeyId, user_id: userId, status: "Active" },
    include: { user: true },
  });

  if (!journey) throw new Error("Active journey not found.");

  await prisma.journeyEvent.create({
    data: {
      journey_id: journey.id,
      event_type: "ESCALATED_SOS",
      latitude: journey.current_lat,
      longitude: journey.current_lng,
      details: "Safety check-in was missed! Escalated to emergency SOS dispatch.",
    },
  });

  const contacts =
    journey.user.emergency_contact_name && journey.user.emergency_contact_number
      ? [
          {
            name: journey.user.emergency_contact_name,
            phone: journey.user.emergency_contact_number,
            relation: "Primary Emergency Contact",
          },
        ]
      : [
          {
            name: "National Emergency Helpline",
            phone: "112",
            relation: "Institutional Helpline",
          },
        ];

  // Create SOS Alert
  const sosAlert = await prisma.sosAlert.create({
    data: {
      user_id: userId,
      trigger_type: "CHECKIN_ESCALATION",
      status: "ACTIVE",
      latitude: journey.current_lat,
      longitude: journey.current_lng,
      location_address: `Between ${journey.from_name} and ${journey.to_name}`,
      sms_dispatched_count: contacts.length,
      contacts_notified: contacts,
      delivery_status: "SENT",
    },
  });

  await prisma.journey.update({
    where: { id: journey.id },
    data: {
      checkin_status: "MISSED",
      risk_level: "High Risk",
    },
  });

  return { journey, sosAlert };
}

export async function executeCompleteJourney(userId: string, journeyId: string) {
  const journey = await prisma.journey.findFirst({
    where: { id: journeyId, user_id: userId, status: "Active" },
  });

  if (!journey) throw new Error("Active journey not found.");

  await prisma.journeyEvent.create({
    data: {
      journey_id: journey.id,
      event_type: "COMPLETED",
      latitude: journey.current_lat,
      longitude: journey.current_lng,
      details: "Journey safely completed at destination.",
    },
  });

  return prisma.journey.update({
    where: { id: journey.id },
    data: {
      status: "Completed",
      completed_at: new Date(),
      checkin_status: "NORMAL",
    },
  });
}

// TanStack Start Server Functions
export const startJourney = createServerFn({ method: "POST" })
  .validator(
    (d: {
      fromName: string;
      toName: string;
      startLat?: number;
      startLng?: number;
      destLat?: number;
      destLng?: number;
      checkinInterval?: number;
      expectedDurationMin?: number;
    }) => d,
  )
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeStartJourney(auth.user.id, data);
  });

export const pingJourneyLocation = createServerFn({ method: "POST" })
  .validator((d: { journeyId: string; lat: number; lng: number }) => d)
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executePingLocation(auth.user.id, data.journeyId, data.lat, data.lng);
  });

export const submitSafetyCheckin = createServerFn({ method: "POST" })
  .validator((d: { journeyId: string }) => d)
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeSafetyCheckin(auth.user.id, data.journeyId);
  });

export const escalateMissedCheckin = createServerFn({ method: "POST" })
  .validator((d: { journeyId: string }) => d)
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeEscalateMissedCheckin(auth.user.id, data.journeyId);
  });

export const completeJourney = createServerFn({ method: "POST" })
  .validator((d: { journeyId: string }) => d)
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeCompleteJourney(auth.user.id, data.journeyId);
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
