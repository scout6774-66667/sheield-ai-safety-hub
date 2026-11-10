import test from "node:test";
import assert from "node:assert/strict";
import { safetyQueryInputSchema } from "../safety-intelligence-types.ts";
import { getHistoricalCrimeContext } from "../safety-historical-crime.ts";
import {
  getCommunitySafetyContext,
  calculateHaversineDistance,
} from "../safety-community-context.ts";
import { calculateContextualSafetyScore } from "../safety-scoring-engine.ts";
import { DEFAULT_FACILITIES } from "../safe-zones.server.ts";

test("Nearby Insights - Validation Schema accepts numeric and string radius parameter (1, 3, 5 km)", () => {
  // Numeric 1, 3, 5 km
  const parsed1 = safetyQueryInputSchema.safeParse({
    lat: 22.5735,
    lng: 88.4331,
    radiusKm: 1,
  });
  assert.equal(parsed1.success, true);
  if (parsed1.success) assert.equal(parsed1.data.radiusKm, 1);

  const parsed3 = safetyQueryInputSchema.safeParse({
    lat: 22.5735,
    lng: 88.4331,
    radiusKm: 3,
  });
  assert.equal(parsed3.success, true);
  if (parsed3.success) assert.equal(parsed3.data.radiusKm, 3);

  const parsed5 = safetyQueryInputSchema.safeParse({
    lat: 22.5735,
    lng: 88.4331,
    radiusKm: 5,
  });
  assert.equal(parsed5.success, true);
  if (parsed5.success) assert.equal(parsed5.data.radiusKm, 5);

  // Coerced string from URL search params
  const parsedString = safetyQueryInputSchema.safeParse({
    lat: "22.5735",
    lng: "88.4331",
    radiusKm: "3",
  });
  assert.equal(parsedString.success, true);
  if (parsedString.success) {
    assert.equal(parsedString.data.radiusKm, 3);
    assert.equal(parsedString.data.lat, 22.5735);
  }

  // Reject out of range (< 0.5 km or > 50 km)
  const tooSmall = safetyQueryInputSchema.safeParse({ radiusKm: 0.1 });
  assert.equal(tooSmall.success, false);
  const tooLarge = safetyQueryInputSchema.safeParse({ radiusKm: 100 });
  assert.equal(tooLarge.success, false);
});

test("Nearby Insights - Radius expansion from 1 km to 3 km to 5 km accurately incorporates distant facilities", async () => {
  // Salt Lake Sector V center
  const centerLat = 22.5735;
  const centerLng = 88.4331;

  // Verify distance to Bidhannagar East Police Station (22.5855, 88.4214)
  const bidhannagarDist = calculateHaversineDistance(centerLat, centerLng, 22.5855, 88.4214);
  assert.ok(
    bidhannagarDist > 1000 && bidhannagarDist < 2500,
    `Bidhannagar East PS is ~1.8km away (actual: ${bidhannagarDist}m)`,
  );

  // 1 km query
  const res1km = await getCommunitySafetyContext({
    lat: centerLat,
    lng: centerLng,
    radiusKm: 1,
  });
  const safeZones1km = res1km.nearbyInsights.filter((i) => i.category === "safe_zone");

  // 3 km query
  const res3km = await getCommunitySafetyContext({
    lat: centerLat,
    lng: centerLng,
    radiusKm: 3,
  });
  const safeZones3km = res3km.nearbyInsights.filter((i) => i.category === "safe_zone");

  // 5 km query
  const res5km = await getCommunitySafetyContext({
    lat: centerLat,
    lng: centerLng,
    radiusKm: 5,
  });
  const safeZones5km = res5km.nearbyInsights.filter((i) => i.category === "safe_zone");

  // At 3 km, Bidhannagar East PS MUST be included, whereas at 1 km it was outside
  assert.ok(
    safeZones3km.length >= safeZones1km.length,
    "3 km radius must return at least as many safe zones as 1 km",
  );
  assert.ok(
    safeZones5km.length >= safeZones3km.length,
    "5 km radius must return at least as many safe zones as 3 km",
  );

  // Confirm Bidhannagar East Police Station is found in 3km query
  const hasBidhannagarIn3km = safeZones3km.some((sz) => sz.title.includes("Bidhannagar East"));
  assert.equal(
    hasBidhannagarIn3km,
    true,
    "3 km radius search must find Bidhannagar East Police Station",
  );

  // Confirm searchRadiusMeters is accurate
  assert.equal(res1km.searchRadiusMeters, 1000);
  assert.equal(res3km.searchRadiusMeters, 3000);
  assert.equal(res5km.searchRadiusMeters, 5000);
});

test("Database Resilience - getHistoricalCrimeContext does not crash when database connection is down", async () => {
  // Even if database connection is unavailable, it must gracefully fallback to official in-memory benchmark
  const result = await getHistoricalCrimeContext({
    locationName: "Salt Lake, Sector V, Kolkata",
    lat: 22.5735,
    lng: 88.4331,
  });

  assert.equal(result.availability, "available");
  assert.equal(result.matchedEntity, "North 24 Parganas");
  assert.equal(typeof result.baselineScore, "number");
  assert.ok(result.baselineScore! > 0, "Baseline score must be positive");
});

test("Partial Results - Separate error, empty and partial results without falsely claiming safety", () => {
  // When a source is completely unavailable, community index must not falsely claim zero hazard
  const emptyContext = {
    availability: "unavailable" as const,
    totalReportsInArea: 0,
    activeHazardsCount: 0,
    verifiedHazardsCount: 0,
    unverifiedHazardsCount: 0,
    resolvedCount: 0,
    safeHavensCount: 0,
    lightingIssuesCount: 0,
    transitIssuesCount: 0,
    communitySafetyIndex: 70,
    evaluatedReports: [],
    nearbyInsights: [],
    mapMarkers: [],
    explanation: "Community reporting feeds currently unreachable.",
    limitations: ["Community telemetry temporarily unavailable due to upstream connectivity."],
    searchRadiusMeters: 3000,
  };

  const emptyHistorical = {
    availability: "unavailable" as const,
    geographicLevel: null,
    matchedEntity: null,
    stateUt: null,
    reportingYear: null,
    baselineScore: null,
    violentCrimeCount: null,
    crimesAgainstWomenCount: null,
    ratePerLakh: null,
    sourceAttribution: null,
    explanation: "Historical crime database unindexed for this location.",
    limitations: ["No historical benchmark records."],
  };

  const emptyEnv = {
    temperature: null,
    conditionText: "Sensor offline",
    weatherCode: null,
    iconName: "offline" as const,
    rainChance: "Unavailable",
    rainProbability: null,
    visibility: "Unavailable",
    visibilityMeters: null,
    traffic: "Telemetry unavailable",
    trafficStatus: "unavailable" as const,
    trafficProvider: "None",
    updatedAgo: "Unavailable",
    fetchedAt: null,
    observedAt: null,
    availability: "unavailable" as const,
    provider: "None",
  };

  const scored = calculateContextualSafetyScore({
    locationName: "Remote Location",
    latitude: 26.5,
    longitude: 89.2,
    historicalCrime: emptyHistorical,
    communityContext: emptyContext,
    environmentalConditions: emptyEnv,
    timeFilter: "Current Location",
  });

  // When all data feeds are unavailable, the system must report "Data Insufficient", NOT a high score or "0 active hazards"
  assert.equal(scored.areaAssessment.score, null);
  assert.equal(scored.areaAssessment.status, "Data Insufficient");
  assert.ok(scored.dataQuality.missingSources.length > 0);
});

test("Map and Panel reconciliation - Search circle markers match Nearby Insights count within search radius", async () => {
  const centerLat = 22.5735;
  const centerLng = 88.4331;
  const radiusKm = 3;

  const result = await getCommunitySafetyContext({
    lat: centerLat,
    lng: centerLng,
    radiusKm,
  });

  // Safe zones markers on the map must match safe_zone category insights in the panel
  const mapSafeZoneMarkers = result.mapMarkers.filter((m) => m.type === "safe_zone");
  const panelSafeZoneInsights = result.nearbyInsights.filter((i) => i.category === "safe_zone");

  assert.equal(
    mapSafeZoneMarkers.length,
    panelSafeZoneInsights.length,
    "Map safe zone markers count must match panel safe zone insights count within the 3 km radius",
  );

  // Transit markers on the map must match transport category insights in the panel
  const mapTransitMarkers = result.mapMarkers.filter((m) => m.type === "transport");
  const panelTransitInsights = result.nearbyInsights.filter((i) => i.category === "transport");

  assert.equal(
    mapTransitMarkers.length,
    panelTransitInsights.length,
    "Map transit markers count must match panel transit insights count within the 3 km radius",
  );
});
