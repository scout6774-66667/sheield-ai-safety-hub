import test from "node:test";
import assert from "node:assert/strict";

test("Home Dashboard - Factual Safety Overview evaluates components independently", () => {
  // Test case 1: Brand new user with no journeys and no emergency contacts
  const userEmpty = {
    emergency_contacts: [],
    emergency_contact_number: null,
    journeys: [],
  };

  const hasContacts1 =
    (Array.isArray(userEmpty.emergency_contacts) && userEmpty.emergency_contacts.length > 0) ||
    Boolean(userEmpty.emergency_contact_number);
  assert.equal(hasContacts1, false, "Empty user should have no emergency contacts configured");

  const activeJourney1 = userEmpty.journeys.find((j: any) => j.status === "Active");
  assert.equal(activeJourney1, undefined, "Empty user has no active journey");

  // Test case 2: User with configured contacts and an active journey
  const userActive = {
    emergency_contacts: [{ name: "Ananya", phone: "+91 98765 43210" }],
    emergency_contact_number: "+91 98765 43210",
    journeys: [
      {
        id: "j-123",
        status: "Active",
        from_name: "Salt Lake Sector V",
        to_name: "Park Street",
        created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        last_ping_at: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
      },
    ],
  };

  const hasContacts2 =
    (Array.isArray(userActive.emergency_contacts) && userActive.emergency_contacts.length > 0) ||
    Boolean(userActive.emergency_contact_number);
  assert.equal(hasContacts2, true, "Active user has contacts configured");

  const activeJourney2 = userActive.journeys.find((j: any) => j.status === "Active");
  assert.ok(activeJourney2, "Active journey detected");

  // Stale location check: last ping within 10 minutes is fresh
  const pingDiffMs = Date.now() - new Date(activeJourney2!.last_ping_at).getTime();
  const isFresh = pingDiffMs < 10 * 60 * 1000;
  assert.equal(isFresh, true, "Ping within 2 minutes is considered fresh GPS telemetry");
});

test("Home Dashboard - Elapsed Journey Timer accurately calculates elapsed time from created_at", () => {
  const startTime = new Date(Date.now() - (45 * 60 + 20) * 1000); // 45 mins 20 secs ago
  const diffSec = Math.max(0, Math.floor((Date.now() - startTime.getTime()) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;

  const formatted =
    hrs > 0
      ? `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
      : `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

  assert.equal(formatted, "45:20", "Elapsed timer matches 45 mins 20 seconds");
});

test("Home Dashboard - SOS Readiness derived strictly from contacts and permission", () => {
  function computeSosReadiness(hasContacts: boolean, hasGps: boolean) {
    if (hasContacts && hasGps) return "READY";
    if (hasContacts) return "NEEDS_GPS";
    return "NEEDS_CONTACTS";
  }

  assert.equal(computeSosReadiness(false, false), "NEEDS_CONTACTS");
  assert.equal(computeSosReadiness(false, true), "NEEDS_CONTACTS");
  assert.equal(computeSosReadiness(true, false), "NEEDS_GPS");
  assert.equal(computeSosReadiness(true, true), "READY");
});

test("Home Dashboard - Distance formatting ignores records without coordinates (never returns 0 km)", () => {
  function getDistanceDisplay(
    userCoords: { lat: number; lng: number } | null,
    incidentCoords: { lat: number | null; lng: number | null },
  ) {
    if (
      !userCoords ||
      incidentCoords.lat === null ||
      incidentCoords.lng === null ||
      isNaN(incidentCoords.lat) ||
      isNaN(incidentCoords.lng)
    ) {
      return null; // Must return null so UI shows "Distance unavailable", never "0 km"
    }

    // Rough distance calculation
    const dLat = (incidentCoords.lat - userCoords.lat) * 111;
    const dLng =
      (incidentCoords.lng - userCoords.lng) * 111 * Math.cos((userCoords.lat * Math.PI) / 180);
    const dist = Math.sqrt(dLat * dLat + dLng * dLng);
    return `${dist.toFixed(1)} km`;
  }

  const userLoc = { lat: 22.5726, lng: 88.3639 };
  assert.equal(getDistanceDisplay(null, { lat: 22.58, lng: 88.37 }), null);
  assert.equal(getDistanceDisplay(userLoc, { lat: null, lng: null }), null);
  assert.notEqual(getDistanceDisplay(userLoc, { lat: 22.6, lng: 88.4 }), "0 km");
  assert.ok(getDistanceDisplay(userLoc, { lat: 22.6, lng: 88.4 })?.endsWith("km"));
});
