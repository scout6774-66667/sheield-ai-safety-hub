import test from "node:test";
import assert from "node:assert/strict";
import { detectDistrictsCrossed, evaluateRouteCorridorFactors } from "../route-corridor-factors.ts";
import type { RouteOption, ActiveJourneyResult } from "../safety-intelligence-types.ts";

test("detectDistrictsCrossed detects North 24 Parganas for Belgharia to Barasat corridor", () => {
  // Belgharia (~22.66, 88.38) -> Barasat (~22.72, 88.48)
  const coords: [number, number][] = [
    [88.3853, 22.6598],
    [88.42, 22.69],
    [88.482, 22.7225],
  ];

  const result = detectDistrictsCrossed(coords);
  assert.ok(result.districts.includes("North 24 Parganas"), "Should include North 24 Parganas");
  assert.equal(result.primaryDistrict, "North 24 Parganas");
  assert.equal(result.violentCrimeRate, 97.2);
});

test("detectDistrictsCrossed detects multi-jurisdiction for Belgharia to Park Street corridor", () => {
  // Belgharia (~22.66, 88.38) -> Park Street (~22.55, 88.35)
  const coords: [number, number][] = [
    [88.3853, 22.6598], // North 24 Parganas / Northern fringe
    [88.37, 22.6], // North Kolkata
    [88.3526, 22.5512], // Central Kolkata / Park Street
  ];

  const result = detectDistrictsCrossed(coords);
  assert.ok(result.districts.length >= 1, "Should identify at least one crossed district");
  assert.ok(result.districts.includes("Kolkata"), "Should include Kolkata for Park Street");
  assert.ok(
    result.districts.includes("North 24 Parganas"),
    "Should include North 24 Parganas for Belgharia",
  );
});

test("evaluateRouteCorridorFactors generates evidence-based factors with factual units", () => {
  const mockRoute: RouteOption = {
    id: "route-primary-1",
    title: "Via Jessore Road",
    badgeLabel: "Safest",
    badgeVariant: "green",
    score: 84,
    distance: "14.2 km",
    distanceMeters: 14200,
    duration: "32 mins",
    durationSeconds: 1920,
    factors: ["Well-lit arterial road"],
    strokeColor: "#2E7D32",
    dataAvailability: "available",
    limitations: [],
    geometry: [
      [88.3853, 22.6598],
      [88.43, 22.69],
      [88.482, 22.7225],
    ],
    matchedAdvisories: [
      {
        incidentId: "inc-1",
        category: "THEFT",
        categoryLabel: "Theft",
        summary: "Theft reported near road intersection",
        locationPrecision: "LOCALITY",
        displayLocation: "Jessore Road",
        distanceMeters: 240,
        proximityDescription: "240m from corridor",
        matchType: "POINT_PROXIMITY",
        incidentDateStart: "2026-03-15",
        incidentDateEnd: null,
        incidentDateUncertain: false,
        dateWording: null,
        articlePublishedAt: "2026-03-15T10:00:00Z",
        primarySourceName: "Times of India",
        primarySourceUrl: "https://timesofindia.indiatimes.com/city/kolkata/authentic-article-1",
        reviewStatusNote: "Reviewed",
        confidenceScore: 0.95,
        coordinates: { lat: 22.69, lng: 88.43 },
        bbox: null,
      },
      // Synthetic record that must be filtered out
      {
        incidentId: "inc-fake",
        category: "CYBER",
        categoryLabel: "Cyber",
        summary: "Synthetic test entry",
        locationPrecision: "LOCALITY",
        displayLocation: "Test Locality",
        distanceMeters: 100,
        proximityDescription: "100m from corridor",
        matchType: "POINT_PROXIMITY",
        incidentDateStart: "2026-03-10",
        incidentDateEnd: null,
        incidentDateUncertain: false,
        dateWording: null,
        articlePublishedAt: "2026-03-10T10:00:00Z",
        primarySourceName: "Ei Samay",
        primarySourceUrl: "https://eisamay.com/kolkata/cyber-stalking-manual-test-3",
        reviewStatusNote: "Synthetic test",
        confidenceScore: 0.9,
        coordinates: { lat: 22.68, lng: 88.42 },
        bbox: null,
      },
    ],
  };
  (mockRoute as any).verifiedSafeHavens = 3;

  const mockJourney: ActiveJourneyResult = {
    requestId: "req_test_123",
    origin: {
      name: "Belgharia",
      displayName: "Belgharia, North 24 Parganas",
      lat: 22.6598,
      lng: 88.3853,
    },
    destination: {
      name: "Barasat",
      displayName: "Barasat, North 24 Parganas",
      lat: 22.7225,
      lng: 88.482,
    },
    travelMode: "car",
    routes: [mockRoute],
    activeRouteId: "route-primary-1",
    recommendedRouteId: "route-primary-1",
    fastestRouteId: "route-primary-1",
    calculatedAt: new Date().toISOString(),
  };

  const assessment = evaluateRouteCorridorFactors({
    route: mockRoute,
    journey: mockJourney,
    environmentalConditions: {
      temperature: 28,
      conditionText: "Clear",
      weatherCode: 0,
      iconName: "sun",
      rainChance: "0% chance",
      rainProbability: 0,
      visibility: "Optimal (10km)",
      visibilityMeters: 10000,
      traffic: "Moderate",
      trafficStatus: "unavailable",
      trafficProvider: "Unmeasured",
      updatedAgo: "Just now",
      fetchedAt: new Date().toISOString(),
      observedAt: new Date().toISOString(),
      availability: "available",
      provider: "Open-Meteo",
    },
  });

  assert.equal(assessment.routeId, "route-primary-1");
  assert.equal(assessment.routeTitle, "Via Jessore Road");
  assert.equal(assessment.factors.length, 5, "Must provide exactly 5 corridor factors");

  // Verify factors have valid units, sources, and no confusing percentages
  const crimeFactor = assessment.factors.find((f) => f.id === "historical_crime");
  assert.ok(crimeFactor, "Must include historical crime factor");
  assert.ok(crimeFactor.valueDisplay.includes("lakh"), "Value display should be rate per lakh");
  assert.ok(
    crimeFactor.sourcePeriod.includes("NCRB"),
    "Source period should reference official records",
  );

  const incidentFactor = assessment.factors.find((f) => f.id === "corridor_incidents");
  assert.ok(incidentFactor, "Must include corridor incidents factor");
  // The synthetic incident should have been excluded, leaving 1 authentic incident
  assert.equal(incidentFactor.valueDisplay, "1 verified report");

  const lightingFactor = assessment.factors.find((f) => f.id === "lighting_infra");
  assert.ok(lightingFactor, "Must include lighting factor");
  assert.equal(lightingFactor.availability, "unavailable");
  assert.equal(lightingFactor.valueDisplay, "Telemetry unmeasured");

  const transitFactor = assessment.factors.find((f) => f.id === "transport_access");
  assert.ok(transitFactor, "Must include transit and safe havens factor");
  assert.equal(transitFactor.valueDisplay, "3 verified safe havens");

  const envFactor = assessment.factors.find((f) => f.id === "current_conditions");
  assert.ok(envFactor, "Must include environmental conditions factor");
  assert.ok(envFactor.valueDisplay.includes("28°C"), "Must reflect live ambient temperature");

  // Verify XGBoost Governance Disclosure
  assert.equal(
    assessment.modelGovernance.status,
    "MODEL_INFERENCE_DISABLED",
    "Must disclose XGBoost rule-based fallback and sample size restraint",
  );
  assert.equal(assessment.modelGovernance.methodology, "RULE_BASED_CORRIDOR_EVIDENCE");
});

test("evaluateRouteCorridorFactors switches factors when a different route is selected", () => {
  const routeA: RouteOption = {
    id: "route-a",
    title: "Route A",
    badgeLabel: "Safest",
    badgeVariant: "green",
    distance: "10 km",
    distanceMeters: 10000,
    duration: "25 mins",
    durationSeconds: 1500,
    factors: [],
    strokeColor: "#2E7D32",
    dataAvailability: "available",
    limitations: [],
    geometry: [
      [88.38, 22.65],
      [88.48, 22.72],
    ],
  };
  (routeA as any).verifiedSafeHavens = 1;

  const routeB: RouteOption = {
    id: "route-b",
    title: "Route B",
    badgeLabel: "Fastest",
    badgeVariant: "neutral",
    distance: "12 km",
    distanceMeters: 12000,
    duration: "30 mins",
    durationSeconds: 1800,
    factors: [],
    strokeColor: "#6E2D62",
    dataAvailability: "available",
    limitations: [],
    geometry: [
      [88.38, 22.65],
      [88.45, 22.7],
      [88.48, 22.72],
    ],
  };
  (routeB as any).verifiedSafeHavens = 4;

  const journey: ActiveJourneyResult = {
    requestId: "req_multi",
    origin: { name: "A", displayName: "A", lat: 22.65, lng: 88.38 },
    destination: { name: "B", displayName: "B", lat: 22.72, lng: 88.48 },
    travelMode: "walking",
    routes: [routeA, routeB],
    activeRouteId: "route-a",
    fastestRouteId: "route-a",
    recommendedRouteId: "route-b",
    calculatedAt: new Date().toISOString(),
  };

  const assessmentA = evaluateRouteCorridorFactors({ route: routeA, journey });
  const transitA = assessmentA.factors.find((f) => f.id === "transport_access");
  assert.equal(transitA?.valueDisplay, "1 verified safe haven");

  const assessmentB = evaluateRouteCorridorFactors({ route: routeB, journey });
  const transitB = assessmentB.factors.find((f) => f.id === "transport_access");
  assert.equal(transitB?.valueDisplay, "4 verified safe havens");
});
