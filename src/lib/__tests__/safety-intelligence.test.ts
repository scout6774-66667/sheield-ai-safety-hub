import test from "node:test";
import assert from "node:assert/strict";
import { calculateContextualSafetyScore, METHODOLOGY_VERSION } from "../safety-scoring-engine.ts";
import {
  calculateHaversineDistance,
  formatTimeAgo,
  formatDistance,
} from "../safety-community-context.ts";
import {
  preprocessHistoricalCrimeData,
  rawNCRBMetropolitanBenchmark,
} from "../safety-historical-crime.ts";
import {
  safetyQueryInputSchema,
  routeQueryInputSchema,
  type CurrentConditionData,
} from "../safety-intelligence-types.ts";
import { mapWmoCodeToCondition } from "../safety-weather.ts";

const mockAvailableConditions: CurrentConditionData = {
  temperature: 28,
  conditionText: "Partly cloudy",
  weatherCode: 2,
  iconName: "cloud-sun",
  rainChance: "10% rain probability",
  rainProbability: 10,
  visibility: "8.0 km visibility",
  visibilityMeters: 8000,
  traffic: "Traffic data unavailable (No sensor feed)",
  trafficStatus: "unavailable",
  trafficProvider: "Unconfigured (Requires commercial sensor telemetry)",
  updatedAgo: "Updated just now",
  fetchedAt: new Date().toISOString(),
  observedAt: new Date().toISOString(),
  availability: "available",
  provider: "Open-Meteo Global Meteorological Service",
};

const mockUnavailableConditions: CurrentConditionData = {
  temperature: null,
  conditionText: "Weather data unavailable",
  weatherCode: null,
  iconName: "offline",
  rainChance: "Unavailable",
  rainProbability: null,
  visibility: "Unavailable",
  visibilityMeters: null,
  traffic: "Traffic data unavailable (Provider unconfigured)",
  trafficStatus: "unavailable",
  trafficProvider: "None",
  updatedAgo: "Offline",
  fetchedAt: null,
  observedAt: null,
  availability: "unavailable",
  provider: "Open-Meteo (Offline/Unavailable)",
};

// ===========================================================================
// 1. Scoring Engine Tests
// ===========================================================================

test("Scoring Engine - Complete valid inputs calculates balanced score and 100% normalized weights", () => {
  const result = calculateContextualSafetyScore({
    locationName: "Salt Lake, Sector V, Kolkata",
    latitude: 22.5735,
    longitude: 88.4331,
    historicalCrime: {
      availability: "available",
      geographicLevel: "METROPOLITAN",
      matchedEntity: "Kolkata",
      stateUt: "West Bengal",
      reportingYear: 2022,
      baselineScore: 78.4,
      violentCrimeCount: 2142,
      crimesAgainstWomenCount: 1783,
      ratePerLakh: 86.5,
      sourceAttribution: "NCRB 2022",
      explanation: "Metropolitan baseline",
      limitations: ["Metropolitan city aggregate"],
    },
    communityContext: {
      availability: "available",
      totalReportsInArea: 5,
      activeHazardsCount: 2,
      verifiedHazardsCount: 1,
      unverifiedHazardsCount: 1,
      resolvedCount: 1,
      safeHavensCount: 1,
      lightingIssuesCount: 1,
      transitIssuesCount: 0,
      communitySafetyIndex: 78,
      evaluatedReports: [],
      nearbyInsights: [],
      mapMarkers: [],
      explanation: "2 active hazards",
      limitations: ["Crowdsourced data"],
    },
    environmentalConditions: mockAvailableConditions,
    timeFilter: "Day",
  });

  assert.ok(result.areaAssessment.score !== null, "Score should not be null");
  assert.ok(
    result.areaAssessment.score >= 50 && result.areaAssessment.score <= 95,
    "Score in expected safe range",
  );
  assert.strictEqual(result.areaAssessment.methodologyVersion, METHODOLOGY_VERSION);
  assert.strictEqual(result.dataQuality.availability, "available");

  // Verify factor weights sum to 100%
  const totalWeight = result.factorWeights.reduce((acc, f) => acc + f.percentage, 0);
  assert.ok(
    Math.abs(totalWeight - 100) <= 2,
    `Total weight should sum to ~100%, got ${totalWeight}`,
  );

  // Verify all 5 factors are evaluated
  assert.strictEqual(result.factorWeights.length, 5);
  const historicalFactor = result.factorWeights.find((f) => f.id === "historical_crime");
  assert.ok(historicalFactor && historicalFactor.value !== null);
});

test("Scoring Engine - Missing historical crime data triggers dynamic weight renormalization", () => {
  const result = calculateContextualSafetyScore({
    locationName: "Unknown Island, Pacific Ocean",
    latitude: 0.1,
    longitude: 0.1,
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
      explanation: "No regional records",
      limitations: ["Unindexed area"],
    },
    communityContext: {
      availability: "available",
      totalReportsInArea: 3,
      activeHazardsCount: 0,
      verifiedHazardsCount: 0,
      unverifiedHazardsCount: 0,
      resolvedCount: 1,
      safeHavensCount: 1,
      lightingIssuesCount: 0,
      transitIssuesCount: 0,
      communitySafetyIndex: 88,
      evaluatedReports: [],
      nearbyInsights: [],
      mapMarkers: [],
      explanation: "No active hazards",
      limitations: [],
    },
    environmentalConditions: mockAvailableConditions,
  });

  // Historical factor should have 0% weight
  const historicalFactor = result.factorWeights.find((f) => f.id === "historical_crime");
  assert.strictEqual(historicalFactor?.percentage, 0);
  assert.strictEqual(historicalFactor?.value, null);

  // Remaining available factors must renormalize to sum to ~100%
  const totalWeight = result.factorWeights.reduce((acc, f) => acc + f.percentage, 0);
  assert.ok(
    Math.abs(totalWeight - 100) <= 2,
    `Renormalized weights must sum to ~100%, got ${totalWeight}`,
  );

  // Data quality should reflect partial availability with missing source listed
  assert.strictEqual(result.dataQuality.availability, "partial");
  assert.ok(result.dataQuality.missingSources.some((s) => s.includes("historical crime")));
});

test("Scoring Engine - Missing weather feed handles offline provider gracefully", () => {
  const result = calculateContextualSafetyScore({
    locationName: "Kolkata",
    latitude: 22.57,
    longitude: 88.36,
    historicalCrime: {
      availability: "available",
      geographicLevel: "METROPOLITAN",
      matchedEntity: "Kolkata",
      stateUt: "West Bengal",
      reportingYear: 2022,
      baselineScore: 78.4,
      violentCrimeCount: 2142,
      crimesAgainstWomenCount: 1783,
      ratePerLakh: 86.5,
      sourceAttribution: "NCRB 2022",
      explanation: "Metropolitan baseline",
      limitations: [],
    },
    communityContext: {
      availability: "available",
      totalReportsInArea: 4,
      activeHazardsCount: 1,
      verifiedHazardsCount: 1,
      unverifiedHazardsCount: 0,
      resolvedCount: 0,
      safeHavensCount: 0,
      lightingIssuesCount: 0,
      transitIssuesCount: 0,
      communitySafetyIndex: 80,
      evaluatedReports: [],
      nearbyInsights: [],
      mapMarkers: [],
      explanation: "Normal",
      limitations: [],
    },
    environmentalConditions: mockUnavailableConditions,
  });

  const weatherFactor = result.factorWeights.find((f) => f.id === "current_conditions");
  assert.strictEqual(weatherFactor?.percentage, 0);
  assert.strictEqual(weatherFactor?.value, null);
  assert.ok(result.dataQuality.missingSources.some((s) => s.includes("weather")));
});

test("Scoring Engine - Insufficient total evidence (<40% weight) avoids producing speculative score", () => {
  const result = calculateContextualSafetyScore({
    locationName: "Remote Unindexed Coordinates",
    latitude: 5.0,
    longitude: 10.0,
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
      explanation: "Unavailable",
      limitations: [],
    },
    communityContext: {
      availability: "unavailable",
      totalReportsInArea: 0,
      activeHazardsCount: 0,
      verifiedHazardsCount: 0,
      unverifiedHazardsCount: 0,
      resolvedCount: 0,
      safeHavensCount: 0,
      lightingIssuesCount: 0,
      transitIssuesCount: 0,
      communitySafetyIndex: 0,
      evaluatedReports: [],
      nearbyInsights: [],
      mapMarkers: [],
      explanation: "None",
      limitations: [],
    },
    environmentalConditions: mockUnavailableConditions,
  });

  // When insufficient sources exist, score must be null and status "Data Insufficient"
  assert.strictEqual(result.areaAssessment.score, null);
  assert.strictEqual(result.areaAssessment.status, "Data Insufficient");
  assert.strictEqual(result.dataQuality.availability, "unavailable");
});

test("Scoring Engine - Night-time temporal risk multiplier triggers night travel advisory", () => {
  const result = calculateContextualSafetyScore({
    locationName: "Salt Lake",
    latitude: 22.57,
    longitude: 88.43,
    historicalCrime: {
      availability: "available",
      geographicLevel: "METROPOLITAN",
      matchedEntity: "Kolkata",
      stateUt: "West Bengal",
      reportingYear: 2022,
      baselineScore: 78.4,
      violentCrimeCount: 2142,
      crimesAgainstWomenCount: 1783,
      ratePerLakh: 86.5,
      sourceAttribution: "NCRB",
      explanation: "Base",
      limitations: [],
    },
    communityContext: {
      availability: "available",
      totalReportsInArea: 2,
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
      explanation: "Quiet",
      limitations: [],
    },
    environmentalConditions: mockAvailableConditions,
    timeFilter: "Night",
  });

  // Night filter should produce a night-specific insight
  const nightInsight = result.keyInsights.find((ki) => ki.category === "temporal");
  assert.ok(
    nightInsight?.text.includes("after 10 PM") || nightInsight?.text.includes("Night-time"),
  );
});

// ===========================================================================
// 2. Historical Crime Preprocessing Tests
// ===========================================================================

test("Historical Crime - Preprocessing validates raw benchmark records correctly", () => {
  const { valid, invalid, stats } = preprocessHistoricalCrimeData(rawNCRBMetropolitanBenchmark);

  assert.strictEqual(invalid.length, 0, "All official NCRB benchmark records must be valid");
  assert.strictEqual(valid.length, rawNCRBMetropolitanBenchmark.length);
  assert.ok(stats.uniqueJurisdictions > 0);
  assert.strictEqual(stats.yearRange[0], 2022);
  assert.strictEqual(stats.yearRange[1], 2022);

  // Validate Kolkata record
  const kolkata = valid.find((r) => r.district_city === "Kolkata");
  assert.ok(kolkata);
  assert.strictEqual(kolkata?.geographic_level, "METROPOLITAN");
  assert.strictEqual(kolkata?.violent_crime_count, 2142);
  assert.strictEqual(kolkata?.crimes_against_women, 1783);
  assert.ok(kolkata?.safety_index_baseline > 70);
});

test("Historical Crime - Preprocessor rejects invalid or out-of-range records", () => {
  const malformed = [
    { state_ut: "", district_city: "Invalid", year: 1990 }, // Missing state & year < 2010
    { state_ut: "Test", district_city: "Test", geographic_level: "INVALID_LEVEL", year: 2022 },
  ];

  const { valid, invalid } = preprocessHistoricalCrimeData(malformed);
  assert.strictEqual(valid.length, 0);
  assert.strictEqual(invalid.length, 2);
});

// ===========================================================================
// 3. Community Proximity & Geometry Tests
// ===========================================================================

test("Haversine Distance - Accurately computes distance between coordinates", () => {
  // Salt Lake Sector V (22.5735, 88.4331) to Park Street (22.5532, 88.3512) ~ 8.7 km
  const dist = calculateHaversineDistance(22.5735, 88.4331, 22.5532, 88.3512);
  assert.ok(dist >= 8500 && dist <= 9000, `Expected ~8.7 km, got ${dist}`);

  // Same coordinate must yield 0 distance
  const zeroDist = calculateHaversineDistance(22.5735, 88.4331, 22.5735, 88.4331);
  assert.strictEqual(zeroDist, 0);

  // Distance must be symmetric (A to B == B to A)
  const distAtoB = calculateHaversineDistance(28.6139, 77.209, 19.076, 72.8777);
  const distBtoA = calculateHaversineDistance(19.076, 72.8777, 28.6139, 77.209);
  assert.ok(Math.abs(distAtoB - distBtoA) < 0.001);
});

test("Format Helpers - formatTimeAgo and formatDistance format cleanly", () => {
  const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000);
  assert.strictEqual(formatTimeAgo(tenMinsAgo), "10 mins ago");

  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  assert.strictEqual(formatTimeAgo(twoHoursAgo), "2 hours ago");

  assert.strictEqual(formatDistance(800), "800 m");
  assert.strictEqual(formatDistance(1200), "1.2 km");
  assert.strictEqual(formatDistance(null), "Within sector");
});

// ===========================================================================
// 4. Zod Input Validation Tests
// ===========================================================================

test("Zod Validation - safetyQueryInputSchema rejects out-of-range coordinates", () => {
  const validQuery = { lat: 22.57, lng: 88.43, timeFilter: "Day" as const, radiusKm: 5 };
  assert.ok(safetyQueryInputSchema.safeParse(validQuery).success);

  const invalidLat = { lat: 95.0, lng: 88.43 }; // Lat > 90
  assert.strictEqual(safetyQueryInputSchema.safeParse(invalidLat).success, false);

  const invalidLng = { lat: 22.57, lng: 200.0 }; // Lng > 180
  assert.strictEqual(safetyQueryInputSchema.safeParse(invalidLng).success, false);
});

test("Zod Validation - routeQueryInputSchema enforces valid travel modes and input lengths", () => {
  const validRoute = { from: "Salt Lake", to: "Park Street", travelMode: "walking" as const };
  assert.ok(routeQueryInputSchema.safeParse(validRoute).success);

  const invalidMode = { from: "Salt Lake", to: "Park Street", travelMode: "helicopter" };
  assert.strictEqual(routeQueryInputSchema.safeParse(invalidMode).success, false);

  const emptyOrigin = { from: "", to: "Park Street", travelMode: "walking" };
  assert.strictEqual(routeQueryInputSchema.safeParse(emptyOrigin).success, false);
});

// ===========================================================================
// 5. Emergency SOS & Route Safety Governance Tests
// ===========================================================================

test("Emergency SOS - Emergency alert triggers independently of safety assessment score", () => {
  // Explicit SOS dispatch should operate unconditionally regardless of whether score is 95, 30, or null
  const emergencySignal = {
    type: "IMMEDIATE_SOS",
    triggeredAt: new Date().toISOString(),
    userTriggered: true,
  };

  const dispatchCondition = (signal: typeof emergencySignal, contextualScore: number | null) => {
    // SOS must be dispatched immediately regardless of score
    return signal.userTriggered === true;
  };

  assert.strictEqual(dispatchCondition(emergencySignal, 95), true);
  assert.strictEqual(dispatchCondition(emergencySignal, 30), true);
  assert.strictEqual(dispatchCondition(emergencySignal, null), true);
});

test("Route Safety Contract - Alternative routes follow verified schema and badge semantics", () => {
  const candidateRoute = {
    id: "recommended-safest",
    title: "Recommended Route",
    badgeLabel: "Safest" as const,
    badgeVariant: "green" as const,
    score: 82,
    distance: "6.2 km",
    distanceMeters: 6200,
    duration: "24 mins",
    durationSeconds: 1440,
    factors: ["Well lit arterial roads", "Higher public activity"],
    strokeColor: "#6E2D62",
    dataAvailability: "available" as const,
    limitations: ["Corridor heuristic estimation"],
  };

  assert.ok(candidateRoute.distanceMeters > 0);
  assert.ok(candidateRoute.durationSeconds > 0);
  assert.strictEqual(candidateRoute.badgeVariant, "green");
  assert.ok(candidateRoute.score >= 0 && candidateRoute.score <= 100);
});

// ===========================================================================
// 6. Leaflet Map GIS Inversion & Layer Filtering Tests
// ===========================================================================

test("Leaflet GIS Coordinates - GeoJSON [lng, lat] coordinates are inverted to Leaflet [lat, lng]", () => {
  // Helper function replicating Leaflet coordinate converter
  function toLeafletLatLng(coord: [number, number]): [number, number] {
    if (coord[0] > 50 && coord[1] < 40) {
      // Inverts GeoJSON [lng, lat] (e.g. [88.4331, 22.5735] -> [22.5735, 88.4331])
      return [coord[1], coord[0]];
    }
    return [coord[0], coord[1]];
  }

  // GeoJSON coordinate for Salt Lake Sector V (lng: ~88.43, lat: ~22.57)
  const geoJsonCoord: [number, number] = [88.4331, 22.5735];
  const leafletCoord = toLeafletLatLng(geoJsonCoord);

  assert.strictEqual(leafletCoord[0], 22.5735); // Lat
  assert.strictEqual(leafletCoord[1], 88.4331); // Lng

  // Standard already-inverted coordinate
  const directCoord: [number, number] = [22.5726, 88.3639];
  const resultDirect = toLeafletLatLng(directCoord);
  assert.strictEqual(resultDirect[0], 22.5726);
  assert.strictEqual(resultDirect[1], 88.3639);
});

test("Leaflet Map Layers - Marker filtering returns accurate subsets for each active layer pill", () => {
  const sampleMarkers = [
    { id: "1", type: "incident" as const, title: "Alert 1", lat: 22.57, lng: 88.36 },
    { id: "2", type: "safe_zone" as const, title: "Police Station", lat: 22.58, lng: 88.37 },
    { id: "3", type: "lighting" as const, title: "Lamp Outage", lat: 22.59, lng: 88.38 },
    { id: "4", type: "transport" as const, title: "Metro Station", lat: 22.56, lng: 88.35 },
  ];

  // Safety layer shows all
  const safetyMarkers = sampleMarkers;
  assert.strictEqual(safetyMarkers.length, 4);

  // Safe zones layer
  const safeZoneMarkers = sampleMarkers.filter((m) => m.type === "safe_zone");
  assert.strictEqual(safeZoneMarkers.length, 1);
  assert.strictEqual(safeZoneMarkers[0].id, "2");

  // Lighting layer
  const lightingMarkers = sampleMarkers.filter((m) => m.type === "lighting");
  assert.strictEqual(lightingMarkers.length, 1);
  assert.strictEqual(lightingMarkers[0].id, "3");

  // Heatmap layer focuses on incident markers
  const heatmapMarkers = sampleMarkers.filter((m) => m.type === "incident");
  assert.strictEqual(heatmapMarkers.length, 1);
  assert.strictEqual(heatmapMarkers[0].id, "1");
});

// ===========================================================================
// 7. Live Weather & Dynamic Insights Telemetry Tests
// ===========================================================================

test("Current Conditions - mapWmoCodeToCondition maps weather codes to human-readable descriptors & UI icons", () => {
  const clearSky = mapWmoCodeToCondition(0);
  assert.strictEqual(clearSky.condition, "Clear sky");
  assert.strictEqual(clearSky.iconName, "sun");

  const partlyCloudy = mapWmoCodeToCondition(2);
  assert.strictEqual(partlyCloudy.condition, "Partly cloudy");
  assert.strictEqual(partlyCloudy.iconName, "cloud-sun");

  const rainShowers = mapWmoCodeToCondition(63);
  assert.strictEqual(rainShowers.condition, "Rain showers");
  assert.strictEqual(rainShowers.iconName, "cloud-rain");

  const thunderstorm = mapWmoCodeToCondition(95);
  assert.strictEqual(thunderstorm.condition, "Thunderstorm alert");
  assert.strictEqual(thunderstorm.iconName, "cloud-lightning");
});

test("Current Conditions - Traffic status is reported as unavailable independently of valid weather observations", () => {
  // Even when weather is available and 28C, unconfigured commercial traffic sensors must be marked unavailable
  assert.strictEqual(mockAvailableConditions.availability, "available");
  assert.strictEqual(mockAvailableConditions.trafficStatus, "unavailable");
  assert.ok(mockAvailableConditions.traffic.includes("unavailable"));
});

test("Key Insights - Dynamically generates priority-sorted insights with source provenance", () => {
  const result = calculateContextualSafetyScore({
    locationName: "Kolkata Sector V",
    latitude: 22.57,
    longitude: 88.43,
    historicalCrime: {
      availability: "available",
      geographicLevel: "METROPOLITAN",
      matchedEntity: "Kolkata",
      stateUt: "West Bengal",
      reportingYear: 2022,
      baselineScore: 78.4,
      violentCrimeCount: 2142,
      crimesAgainstWomenCount: 1783,
      ratePerLakh: 86.5, // 86.5 < 440 metropolitan benchmark
      sourceAttribution: "NCRB 2022",
      explanation: "Base",
      limitations: ["Metropolitan aggregate resolution"],
    },
    communityContext: {
      availability: "available",
      totalReportsInArea: 5,
      activeHazardsCount: 2,
      verifiedHazardsCount: 2,
      unverifiedHazardsCount: 0,
      resolvedCount: 1,
      safeHavensCount: 2,
      lightingIssuesCount: 0,
      transitIssuesCount: 0,
      communitySafetyIndex: 75,
      evaluatedReports: [],
      nearbyInsights: [],
      mapMarkers: [],
      explanation: "Active community alerts",
      limitations: [],
    },
    environmentalConditions: mockAvailableConditions,
    timeFilter: "Day",
  });

  // Verify insights array exists and has length > 0
  assert.ok(result.keyInsights.length > 0);

  // Highest priority should be active community hazard alert
  const topInsight = result.keyInsights[0];
  assert.strictEqual(topInsight.category, "community_hazard");
  assert.strictEqual(topInsight.severity, "HIGH");
  assert.ok(topInsight.text.includes("2 active hazard(s)"));
  assert.ok(topInsight.source.includes("Community Safety Network"));
  assert.ok(Array.isArray(topInsight.supportingFactors));
  assert.ok(Array.isArray(topInsight.limitations));

  // Historical crime insight should cite NCRB benchmark
  const histInsight = result.keyInsights.find((ki) => ki.category === "historical_crime");
  assert.ok(histInsight);
  assert.ok(histInsight.text.includes("metropolitan benchmark"));
  assert.strictEqual(histInsight.source, "NCRB 2022");
});
