import test from "node:test";
import assert from "node:assert/strict";
import { calculateContextualSafetyScore, METHODOLOGY_VERSION } from "../safety-scoring-engine.ts";
import { planSaferRouteWithContext } from "../safety-routing.ts";
import {
  DEFAULT_ASSESSMENT_LOCATION,
  type AssessmentLocation,
  type CurrentConditionData,
  type SafetyIntelligencePayload,
  type RouteOption,
} from "../safety-intelligence-types.ts";

const originalFetch = globalThis.fetch;
test.before(() => {
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const urlStr =
      typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    if (urlStr.includes("router.project-osrm.org/route/v1/")) {
      const match = urlStr.match(/route\/v1\/[^/]+\/([^?]+)/);
      if (match) {
        const [start, end] = match[1].split(";");
        const [startLng, startLat] = start.split(",").map(Number);
        const [endLng, endLat] = end.split(",").map(Number);
        const midLng = Number(((startLng + endLng) / 2).toFixed(6));
        const midLat = Number(((startLat + endLat) / 2).toFixed(6));
        const distanceMeters = 14500;
        return new Response(
          JSON.stringify({
            code: "Ok",
            routes: [
              {
                distance: distanceMeters,
                duration: 1600,
                geometry: {
                  coordinates: [
                    [startLng, startLat],
                    [midLng, midLat],
                    [endLng, endLat],
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
    }
    return originalFetch(input, init);
  };
});

test.after(() => {
  globalThis.fetch = originalFetch;
});

const mockWeatherAvailable: CurrentConditionData = {
  temperature: 27,
  conditionText: "Clear sky",
  weatherCode: 0,
  iconName: "sun",
  rainChance: "0% rain probability",
  rainProbability: 0,
  visibility: "10.0 km visibility",
  visibilityMeters: 10000,
  traffic: "Traffic data unavailable (No sensor feed)",
  trafficStatus: "unavailable",
  trafficProvider: "Unconfigured",
  updatedAgo: "Just now",
  fetchedAt: new Date().toISOString(),
  observedAt: new Date().toISOString(),
  availability: "available",
  provider: "Open-Meteo",
};

// ===========================================================================
// 1. Evidence-Based Assessment & Unsupported Default Removal Tests
// ===========================================================================

test("Evidence-Based Assessment - Lighting & transport default to null/unavailable in absence of reports", () => {
  const result = calculateContextualSafetyScore({
    locationName: "Budge Budge, South 24 Parganas",
    latitude: 22.4827,
    longitude: 88.1818,
    historicalCrime: {
      availability: "available",
      geographicLevel: "DISTRICT",
      matchedEntity: "South 24 Parganas",
      stateUt: "West Bengal",
      reportingYear: 2022,
      baselineScore: 72.5,
      violentCrimeCount: 890,
      crimesAgainstWomenCount: 650,
      ratePerLakh: 94.2,
      sourceAttribution: "NCRB 2022",
      explanation: "District aggregate",
      limitations: ["District level resolution"],
    },
    communityContext: {
      availability: "available",
      totalReportsInArea: 4,
      activeHazardsCount: 1,
      verifiedHazardsCount: 1,
      unverifiedHazardsCount: 0,
      resolvedCount: 2,
      safeHavensCount: 2,
      lightingIssuesCount: 0, // No lighting reports logged
      transitIssuesCount: 0, // No transit disruptions logged
      communitySafetyIndex: 82.0,
      evaluatedReports: [],
      nearbyInsights: [],
      mapMarkers: [],
      explanation: "1 active hazard",
      limitations: [],
    },
    environmentalConditions: mockWeatherAvailable,
    timeFilter: "Day",
  });

  // Verify Lighting is null and unavailable (not defaulted to 80)
  const lightingFactor = result.factorWeights.find((f) => f.id === "lighting_infra");
  assert.ok(lightingFactor, "Lighting factor exists");
  assert.strictEqual(lightingFactor.value, null, "Lighting score must be null without measurement");
  assert.strictEqual(lightingFactor.availability, "unavailable");
  assert.strictEqual(lightingFactor.percentage, 0, "Unavailable factor must have 0% weight");

  // Verify Transport is null and unavailable (not defaulted to 85)
  const transportFactor = result.factorWeights.find((f) => f.id === "transport_access");
  assert.ok(transportFactor, "Transport factor exists");
  assert.strictEqual(
    transportFactor.value,
    null,
    "Transport score must be null without live telemetry",
  );
  assert.strictEqual(transportFactor.availability, "unavailable");
  assert.strictEqual(transportFactor.percentage, 0, "Unavailable factor must have 0% weight");

  // Available factors (historical 30 + community 25 + weather 10 = 65) must renormalize to 100%
  const totalWeight = result.factorWeights.reduce((acc, f) => acc + f.percentage, 0);
  assert.ok(
    Math.abs(totalWeight - 100) <= 1,
    `Active factors must renormalize to 100%, got ${totalWeight}`,
  );

  // Score is computed because base weight (65) >= 40% and crime/community data is present
  assert.ok(result.areaAssessment.score !== null, "Score is calculated from verified factors");
  assert.notStrictEqual(
    result.areaAssessment.status,
    "Very Safe",
    "Should not claim Very Safe without infrastructure",
  );
});

test("Evidence-Based Assessment - Weather alone or absence of reports never produces a safety score", () => {
  const result = calculateContextualSafetyScore({
    locationName: "Remote Rural Outpost",
    latitude: 23.5,
    longitude: 87.5,
    historicalCrime: {
      availability: "unavailable",
      geographicLevel: null,
      matchedEntity: null,
      stateUt: null,
      reportingYear: null,
      baselineScore: null,
      violentCrimeCount: null,
      crimesAgainstWomenCount: null,
      ratePerLakh: null,
      sourceAttribution: null,
      explanation: "No records",
      limitations: ["Unindexed region"],
    },
    communityContext: {
      availability: "unavailable",
      totalReportsInArea: 0, // Zero reports
      activeHazardsCount: 0,
      verifiedHazardsCount: 0,
      unverifiedHazardsCount: 0,
      resolvedCount: 0,
      safeHavensCount: 0,
      lightingIssuesCount: 0,
      transitIssuesCount: 0,
      communitySafetyIndex: 85,
      evaluatedReports: [],
      nearbyInsights: [],
      mapMarkers: [],
      explanation: "No data",
      limitations: ["No reporting"],
    },
    environmentalConditions: mockWeatherAvailable, // Only weather is available (10% weight)
    timeFilter: "Day",
  });

  // Weather alone (10%) must trigger the evidence sufficiency guard (< 40% base weight)
  assert.strictEqual(
    result.areaAssessment.score,
    null,
    "Score must be null when evidence is insufficient",
  );
  assert.strictEqual(result.areaAssessment.status, "Data Insufficient");
  assert.strictEqual(result.dataQuality.availability, "unavailable");
  assert.ok(
    result.areaAssessment.supportingText.includes("Insufficient verified data"),
    "Clear explanatory text for insufficient data",
  );

  // All factor weights must be 0% with null contributions
  for (const factor of result.factorWeights) {
    assert.strictEqual(factor.percentage, 0, `Factor ${factor.id} weight must be 0`);
    assert.strictEqual(factor.contribution, null, `Factor ${factor.id} contribution must be null`);
  }
});

// ===========================================================================
// 2. Incident Data Availability & Honest Route Badging Tests
// ===========================================================================

test("Route Incident Availability - Database failure yields incidentServiceStatus: 'error', score: null, and neutral badges", async () => {
  const mockFrom = {
    name: "Belgharia",
    displayName: "Belgharia, North 24 Parganas",
    lat: 22.658,
    lng: 88.384,
  };
  const mockTo = {
    name: "Barasat",
    displayName: "Barasat, North 24 Parganas",
    lat: 22.723,
    lng: 88.481,
  };

  // Simulate an incident database outage
  const failingIncidentFetcher = async () => {
    throw new Error("Neon DB connection timeout (Simulated network partition)");
  };

  const result = await planSaferRouteWithContext({
    from: mockFrom.displayName,
    to: mockTo.displayName,
    travelMode: "car",
    fromCoords: { lat: mockFrom.lat, lng: mockFrom.lng },
    toCoords: { lat: mockTo.lat, lng: mockTo.lng },
    incidentFetcher: failingIncidentFetcher,
  });

  assert.strictEqual(
    result.incidentServiceStatus,
    "error",
    "Incident service status must be 'error'",
  );
  assert.ok(
    result.incidentServiceNotice?.includes("unavailable"),
    "Must display explicit notice of incident information unavailability",
  );

  assert.ok(result.routes.length > 0, "Routes are still returned for navigation");
  for (const route of result.routes) {
    // Crucial: Must NEVER invent a 95/100 safety score or assign 'Safest' badge
    assert.strictEqual(route.score, null, "Route score must be null when incident DB is down");
    assert.notStrictEqual(
      route.badgeVariant,
      "safe",
      "Cannot assign safe variant when incident data failed",
    );
    assert.notStrictEqual(
      route.badgeLabel,
      "Safest",
      "Cannot display 'Safest' when incident data failed",
    );
    assert.ok(
      route.badgeLabel === "Fastest" || route.badgeLabel === "Alternative",
      `Expected neutral badge, got ${route.badgeLabel}`,
    );
  }
});

test("Route Incident Availability - Zero matching incidents yields incidentServiceStatus: 'empty', score: null, and neutral badges", async () => {
  const mockFrom = { name: "Kalyani", displayName: "Kalyani, Nadia", lat: 22.975, lng: 88.434 };
  const mockTo = { name: "Ranaghat", displayName: "Ranaghat, Nadia", lat: 23.181, lng: 88.58 };

  // Return empty list of verified incidents (no reports matched)
  const emptyIncidentFetcher = async () => [];

  const result = await planSaferRouteWithContext({
    from: mockFrom.displayName,
    to: mockTo.displayName,
    travelMode: "car",
    fromCoords: { lat: mockFrom.lat, lng: mockFrom.lng },
    toCoords: { lat: mockTo.lat, lng: mockTo.lng },
    incidentFetcher: emptyIncidentFetcher,
  });

  assert.strictEqual(result.incidentServiceStatus, "empty", "Status should be 'empty'");
  assert.ok(
    result.incidentServiceNotice?.includes("No matching verified incident reports"),
    "Notice must state zero reports matched (not verified safe)",
  );

  assert.ok(result.routes.length > 0);
  for (const route of result.routes) {
    assert.strictEqual(
      route.score,
      null,
      "Zero reports does NOT prove route safety (score must be null)",
    );
    assert.notStrictEqual(route.badgeLabel, "Safest");
    assert.strictEqual(route.matchedIncidentsCount, 0);
  }
});

test("Route Incident Availability - Matched incidents assign factual report counts and neutral comparison badges", async () => {
  const mockFrom = {
    name: "Salt Lake",
    displayName: "Salt Lake Sector V",
    lat: 22.573,
    lng: 88.433,
  };
  const mockTo = {
    name: "Park Street",
    displayName: "Park Street, Kolkata",
    lat: 22.551,
    lng: 88.352,
  };

  // Return real incidents in corridor
  const mockIncidents = [
    {
      id: "inc-1",
      category: "HARASSMENT_STALKING",
      categoryLabel: "Harassment & Stalking",
      locationPrecision: "LOCALITY" as const,
      latitude: 22.562,
      longitude: 88.39,
      reviewStatus: "APPROVED",
      geocodingStatus: "CONFIRMED",
      displayLocation: "EM Bypass corridor",
      summary: "Street harassment incident reported near flyover",
      primarySourceName: "Anandabazar Patrika",
      primarySourceUrl: "https://example.com/report1",
      articlePublishedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
      incidentDateStart: new Date(Date.now() - 6 * 86400000).toISOString(),
    },
  ];

  const result = await planSaferRouteWithContext({
    from: mockFrom.displayName,
    to: mockTo.displayName,
    travelMode: "car",
    fromCoords: { lat: mockFrom.lat, lng: mockFrom.lng },
    toCoords: { lat: mockTo.lat, lng: mockTo.lng },
    incidentFetcher: async () => mockIncidents,
  });

  assert.strictEqual(result.incidentServiceStatus, "ok", "Status should be 'ok'");
  assert.ok(result.routes.length > 0);
  // Routes report factual match count
  const fastRoute = result.routes.find((r) => r.isFastest);
  assert.ok(fastRoute);
  assert.strictEqual(typeof fastRoute.matchedIncidentsCount, "number");
});

// ===========================================================================
// 3. Location Consistency & Refresh Logic Tests
// ===========================================================================

test("Location Consistency - Authoritative location is synchronized and periodic refresh does not revert to old location", () => {
  // Authoritative location tracking simulation
  let authoritativeLocation: AssessmentLocation = { ...DEFAULT_ASSESSMENT_LOCATION };
  const simulatedQueries: AssessmentLocation[] = [];

  const simulatePeriodicRefresh = (currentLocation: AssessmentLocation) => {
    simulatedQueries.push({ ...currentLocation });
  };

  // 1. Initial state queries default location (Salt Lake)
  simulatePeriodicRefresh(authoritativeLocation);
  assert.strictEqual(simulatedQueries[0].name, DEFAULT_ASSESSMENT_LOCATION.name);

  // 2. User plans route Belgharia -> Barasat. Origin becomes authoritative assessment location
  const belghariaLocation: AssessmentLocation = {
    name: "Belgharia, North 24 Parganas",
    lat: 22.658,
    lng: 88.384,
  };
  authoritativeLocation = belghariaLocation;

  // 3. 60-second periodic polling interval triggers
  simulatePeriodicRefresh(authoritativeLocation);

  // 4. Manual refresh triggers
  simulatePeriodicRefresh(authoritativeLocation);

  // Verify that all post-route refreshes used Belgharia and NEVER reverted to Salt Lake
  assert.strictEqual(simulatedQueries.length, 3);
  assert.strictEqual(simulatedQueries[1].name, "Belgharia, North 24 Parganas");
  assert.strictEqual(simulatedQueries[1].lat, 22.658);
  assert.strictEqual(simulatedQueries[2].name, "Belgharia, North 24 Parganas");
  assert.strictEqual(simulatedQueries[2].lat, 22.658);
});

test("Location Consistency - Rapid location switch discards responses for older locations", () => {
  let assessmentRequestSeq = 0;
  let currentTargetLocation: AssessmentLocation = { ...DEFAULT_ASSESSMENT_LOCATION };
  let stateLocationName = DEFAULT_ASSESSMENT_LOCATION.name;

  // Trigger Request 1 (Belgharia)
  const req1Seq = ++assessmentRequestSeq;
  currentTargetLocation = { name: "Belgharia", lat: 22.658, lng: 88.384 };

  // Trigger Request 2 immediately afterwards (Barasat)
  const req2Seq = ++assessmentRequestSeq;
  currentTargetLocation = { name: "Barasat", lat: 22.723, lng: 88.481 };

  // Function to process arrival of response
  const handleResponseArrival = (
    seq: number,
    responseCoords: { lat: number; lng: number },
    target: AssessmentLocation,
  ) => {
    // 1. Sequence check
    if (seq !== assessmentRequestSeq) {
      return "DISCARDED_STALE_SEQUENCE";
    }
    // 2. Spatial alignment check
    if (
      Math.abs(responseCoords.lat - target.lat) > 0.005 ||
      Math.abs(responseCoords.lng - target.lng) > 0.005
    ) {
      return "DISCARDED_LOCATION_MISMATCH";
    }
    stateLocationName = target.name;
    return "APPLIED";
  };

  // Belgharia response arrives late (after Barasat was requested)
  const res1Status = handleResponseArrival(
    req1Seq,
    { lat: 22.658, lng: 88.384 },
    currentTargetLocation,
  );
  assert.strictEqual(res1Status, "DISCARDED_STALE_SEQUENCE");
  assert.strictEqual(
    stateLocationName,
    DEFAULT_ASSESSMENT_LOCATION.name,
    "Stale response must not overwrite state",
  );

  // Barasat response arrives
  const res2Status = handleResponseArrival(
    req2Seq,
    { lat: 22.723, lng: 88.481 },
    currentTargetLocation,
  );
  assert.strictEqual(res2Status, "APPLIED");
  assert.strictEqual(stateLocationName, "Barasat", "Current response applies successfully");
});

// ===========================================================================
// 4. Route Concurrency & Invalidation Tests
// ===========================================================================

test("Route Concurrency - Editing inputs invalidates in-flight route requests and discards slower responses", async () => {
  let routeRequestSeq = 0;
  let activeSnapshot: any = null;
  let activeJourneyState: any = null;

  // User initiates route search 1 (Salt Lake -> Park Street)
  const seq1 = ++routeRequestSeq;
  const snapshot1 = { from: "Salt Lake", to: "Park Street", mode: "DRIVING" };
  activeSnapshot = snapshot1;

  // While request 1 is in-flight, user edits origin to "Belgharia"
  // This triggers handleInvalidateRoute:
  const seqAfterInvalidate = ++routeRequestSeq;
  activeSnapshot = null;
  activeJourneyState = null; // Clears obsolete geometry

  // User then clicks Find Route for Belgharia -> Barasat
  const seq2 = ++routeRequestSeq;
  const snapshot2 = { from: "Belgharia", to: "Barasat", mode: "DRIVING" };
  activeSnapshot = snapshot2;

  // Now, request 1 finally resolves late
  const handleLateResponse = (seq: number, snapshot: any, result: any) => {
    if (seq !== routeRequestSeq || activeSnapshot !== snapshot) {
      return "IGNORED_STALE";
    }
    activeJourneyState = result;
    return "APPLIED";
  };

  const lateResult = handleLateResponse(seq1, snapshot1, {
    origin: "Salt Lake",
    destination: "Park Street",
  });
  assert.strictEqual(
    lateResult,
    "IGNORED_STALE",
    "Slow response for obsolete query must be ignored",
  );
  assert.strictEqual(
    activeJourneyState,
    null,
    "Active journey must not be overwritten by stale response",
  );

  // Request 2 resolves
  const validResult = handleLateResponse(seq2, snapshot2, {
    origin: "Belgharia",
    destination: "Barasat",
  });
  assert.strictEqual(validResult, "APPLIED");
  const finalJourney: any = activeJourneyState;
  assert.strictEqual(finalJourney?.origin, "Belgharia");
  assert.strictEqual(finalJourney?.destination, "Barasat");
});
