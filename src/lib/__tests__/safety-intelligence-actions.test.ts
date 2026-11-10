import test from "node:test";
import assert from "node:assert/strict";
import { db } from "../db.ts";
import {
  calculateBoundingBox,
  calculateHaversineDistance,
  getCommunitySafetyContext,
} from "../safety-community-context.ts";
import { getHistoricalCrimeContext } from "../safety-historical-crime.ts";

test("1. calculateBoundingBox calculates appropriate margins around center", () => {
  const centerLat = 22.65;
  const centerLng = 88.38;
  const radiusKm = 3;

  const bbox = calculateBoundingBox(centerLat, centerLng, radiusKm, 1.15);

  assert.ok(bbox.minLat < centerLat, "minLat must be less than center");
  assert.ok(bbox.maxLat > centerLat, "maxLat must be greater than center");
  assert.ok(bbox.minLng < centerLng, "minLng must be less than center");
  assert.ok(bbox.maxLng > centerLng, "maxLng must be greater than center");

  // Verify latitude delta is roughly ~ (3 * 1.15) / 111 = 0.031 deg
  const latDelta = bbox.maxLat - centerLat;
  assert.ok(latDelta > 0.025 && latDelta < 0.045, `latDelta ${latDelta} within expected range`);
});

test("2. Bounding box prefilter preserves older nearby community reports when >50 newer distant reports exist", async () => {
  // Clear any existing reports
  await db.communityReport.deleteMany({});

  const now = Date.now();

  // Create 55 distant reports in Siliguri (lat: 26.72, lng: 88.42) - ~450km away from Belgharia
  for (let i = 0; i < 55; i++) {
    await db.communityReport.create({
      data: {
        id: `siliguri-report-${i}`,
        user_id: "test-user",
        category: "POOR_LIGHTING" as any,
        title: `Siliguri Dark Spot #${i}`,
        description: "Broken street light in North Bengal",
        latitude: 26.72 + i * 0.001,
        longitude: 88.42 + i * 0.001,
        severity: "LOW",
        status: "VERIFIED" as any,
        verification_count: 2,
        dispute_count: 0,
        created_at: new Date(now - i * 1000), // Very recent
      },
    });
  }

  // Create 1 older local report in Belgharia (lat: 22.65, lng: 88.38)
  await db.communityReport.create({
    data: {
      id: "belgharia-local-report-1",
      user_id: "test-user",
      category: "POOR_LIGHTING" as any,
      title: "Belgharia Station Road Dark Area",
      description: "Severe poor lighting near rail crossing",
      latitude: 22.651,
      longitude: 88.381,
      severity: "HIGH",
      status: "VERIFIED" as any,
      verification_count: 12,
      dispute_count: 0,
      created_at: new Date(now - 3 * 24 * 3600 * 1000), // 3 days old (well within 7 days)
    },
  });

  // Query Belgharia with a 2 km radius
  const context = await getCommunitySafetyContext({ lat: 22.65, lng: 88.38, radiusKm: 2 });

  // The local Belgharia report MUST be present despite being older than 55 newer Siliguri reports
  const localFound = context.nearbyInsights.find((item) =>
    item.id.includes("belgharia-local-report-1"),
  );
  assert.ok(
    localFound,
    "Belgharia report must be preserved and found in nearby insights by geographic bounding box prefilter",
  );
  assert.equal(localFound.title, "Belgharia Station Road Dark Area");
  assert.ok(!localFound.areaOverlap, "Exact local report should not be areaOverlap");
});

test("3. Missing-coordinate reports are excluded from nearby distance counts and map pins", async () => {
  await db.communityReport.deleteMany({});

  // Seed a report with null coordinates
  await db.communityReport.create({
    data: {
      id: "unpinned-report-1",
      user_id: "test-user",
      category: "HARASSMENT" as any,
      title: "Vague Broad Report Without Coordinates",
      description: "Somewhere in the state",
      latitude: null,
      longitude: null,
      severity: "MODERATE" as any,
      status: "VERIFIED" as any,
      verification_count: 1,
      dispute_count: 0,
      created_at: new Date(),
    },
  });

  const context = await getCommunitySafetyContext({ lat: 22.65, lng: 88.38, radiusKm: 3 });

  // Must NOT include the null coordinate report in nearbyInsights
  const missingFound = context.nearbyInsights.find((item) => item.id === "unpinned-report-1");
  assert.equal(
    missingFound,
    undefined,
    "Missing-coordinate report must be excluded from nearbyInsights",
  );

  // Must NOT be included in markers
  const markerFound = context.mapMarkers.find((m) => m.id === "unpinned-report-1");
  assert.equal(markerFound, undefined, "Missing-coordinate report must not produce a map marker");
});

test("4. Bounding box prefilter preserves nearby news incidents when >80 newer distant incidents exist", async () => {
  await db.newsIncident.deleteMany({});

  const now = Date.now();

  // Create 85 distant news incidents in Asansol (lat: 23.68, lng: 86.98) - ~180km away
  for (let i = 0; i < 85; i++) {
    await db.newsIncident.create({
      data: {
        id: `asansol-news-${i}`,
        category: "OTHER" as any,
        summary: `Asansol Incident #${i}`,
        review_status: "APPROVED",
        geocoding_status: "CONFIRMED",
        location_precision: "LOCALITY",
        latitude: 23.68 + i * 0.001,
        longitude: 86.98 + i * 0.001,
        article_published_at: new Date(now - i * 1000), // Recent
        primary_source_name: "Local Press",
        primary_source_url: `https://millenniumpost.in/asansol/incident-${i}`,
      },
    });
  }

  // Create 1 nearby incident in Barasat (lat: 22.72, lng: 88.48)
  await db.newsIncident.create({
    data: {
      id: "barasat-news-incident-1",
      category: "HARASSMENT_STALKING",
      summary: "Barasat Station Evening Harassment Incident",
      review_status: "APPROVED",
      geocoding_status: "CONFIRMED",
      location_precision: "LOCALITY",
      latitude: 22.721,
      longitude: 88.481,
      article_published_at: new Date(now - 14 * 24 * 3600 * 1000), // 14 days old
      primary_source_name: "Bengal News Daily",
      primary_source_url: "https://millenniumpost.in/kolkata/barasat-station-incident",
    },
  });

  // Query Barasat with 3 km radius
  const context = await getCommunitySafetyContext({ lat: 22.72, lng: 88.48, radiusKm: 3 });

  const barasatFound = context.nearbyInsights.find((item) =>
    item.id.includes("barasat-news-incident-1"),
  );
  assert.ok(
    barasatFound,
    "Barasat news incident must be found by geographic prefilter even with >80 newer distant records in DB",
  );
  assert.equal(barasatFound.sourceType, "NEWS");
  assert.equal(barasatFound.canRoute, false, "News incidents must never offer route directions");
});

test("5. News incident with bounding box overlapping search radius is flagged as areaOverlap: true", async () => {
  await db.newsIncident.deleteMany({});

  // Centroid is at 22.76, 88.40 (~4.5 km away, outside a 3km circle from 22.72, 88.40)
  // But its extent bbox reaches south down to 22.73 (within 3km of 22.72)
  await db.newsIncident.create({
    data: {
      id: "overlapping-locality-incident",
      category: "OTHER",
      summary: "Locality-wide safety advisory in Northern Zone",
      review_status: "APPROVED",
      geocoding_status: "CONFIRMED",
      location_precision: "LOCALITY",
      latitude: 22.76,
      longitude: 88.4,
      geocoding_bbox: [22.71, 88.38, 22.78, 88.42], // Overlaps search center 22.72, 88.40!
      article_published_at: new Date(),
      primary_source_name: "The Statesman",
      primary_source_url: "https://thestatesman.com/bengal/north-zone-locality-advisory",
    },
  });

  const context = await getCommunitySafetyContext({ lat: 22.72, lng: 88.4, radiusKm: 3 });
  const overlapItem = context.nearbyInsights.find((i) =>
    i.id.includes("overlapping-locality-incident"),
  );

  assert.ok(overlapItem, "Overlapping bounding box incident should be matched");
  assert.equal(overlapItem.areaOverlap, true, "Should have areaOverlap flag set to true");
  assert.ok(Array.isArray(overlapItem.bbox), "Should provide bbox on insight");
});

test("6. Historical crime matching distinguishes North 24 Parganas from Kolkata metropolitan core", async () => {
  // Belgharia is in North 24 Parganas district (Kamalhati / Barrackpore subdivision)
  // Even if an address contains "Kolkata, West Bengal"
  const belghariaResult = await getHistoricalCrimeContext({
    lat: 22.65,
    lng: 88.38,
    locality: "Belgharia",
    district: "North 24 Parganas",
    state: "West Bengal",
  });

  assert.equal(
    belghariaResult.matchedEntity,
    "North 24 Parganas",
    "Belgharia must match North 24 Parganas, NOT Kolkata metropolitan aggregate",
  );
  assert.equal(belghariaResult.geographicLevel, "DISTRICT");
  assert.equal(belghariaResult.ratePerLakh, 97.2);

  // Barasat is also North 24 Parganas district headquarters
  const barasatResult = await getHistoricalCrimeContext({
    lat: 22.72,
    lng: 88.48,
    locality: "Barasat",
    city: "Barasat",
    district: "North 24 Parganas",
  });

  assert.equal(
    barasatResult.matchedEntity,
    "North 24 Parganas",
    "Barasat must match North 24 Parganas district",
  );
  assert.equal(barasatResult.geographicLevel, "DISTRICT");
});

test("7. Historical crime matching correctly identifies Kolkata metropolitan core", async () => {
  // Park Street / Central Kolkata
  const kolkataCoreResult = await getHistoricalCrimeContext({
    lat: 22.55,
    lng: 88.35,
    locality: "Park Street",
    city: "Kolkata",
    district: "Kolkata",
    state: "West Bengal",
  });

  assert.equal(kolkataCoreResult.matchedEntity, "Kolkata");
  assert.equal(kolkataCoreResult.geographicLevel, "METROPOLITAN");
  assert.equal(kolkataCoreResult.ratePerLakh, 86.5);
});

test("8. Unindexed West Bengal districts fall back to West Bengal STATE aggregate with transparent labeling", async () => {
  // Purulia or Jhargram (rural/unindexed district in local NCRB sheet)
  const ruralResult = await getHistoricalCrimeContext({
    lat: 23.33,
    lng: 86.36,
    locality: "Purulia Town",
    district: "Purulia",
    state: "West Bengal",
  });

  assert.equal(
    ruralResult.matchedEntity,
    "West Bengal",
    "Unindexed district must fall back to West Bengal state aggregate",
  );
  assert.equal(ruralResult.geographicLevel, "STATE");
  assert.ok(
    ruralResult.explanation.includes("Broader Regional Context") ||
      ruralResult.explanation.includes("state-level aggregate") ||
      ruralResult.explanation.includes("unindexed"),
    "Must clearly label broader regional context in explanation",
  );
  assert.ok(
    ruralResult.limitations.some(
      (lim) => lim.includes("state-level") || lim.includes("West Bengal"),
    ),
    "Must document limitation regarding state baseline",
  );
});
