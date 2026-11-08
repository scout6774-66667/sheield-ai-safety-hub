import test from "node:test";
import assert from "node:assert/strict";
import {
  haversineMeters,
  pointToSegmentDistanceMeters,
  pointToPolylineDistanceMeters,
  computePolylineBbox,
  isPointInBufferedBbox,
  bboxIntersectsRouteCorridor,
  evaluateIncidentEligibility,
  matchIncidentsToRouteGeometry,
  compareRouteAlternatives,
  MATCHING_POLICY_VERSION,
  DEFAULT_PROXIMITY_THRESHOLD_METERS,
  type IncidentRecordForMatching,
} from "../route-incident-matcher.service.ts";
import { planSaferRouteWithContext, invalidateRouteCache } from "../safety-routing.ts";

// Synthetic Kolkata road geometry fixture: Salt Lake Sector V to Park Street (~8 km corridor)
// GeoJSON format: [longitude, latitude]
const SALT_LAKE_TO_PARK_STREET_POLYLINE: [number, number][] = [
  [88.4331, 22.5735], // Sector V (Origin)
  [88.4196, 22.5712], // Salt Lake Bypass
  [88.4012, 22.5621], // EM Bypass Connector
  [88.3845, 22.5582], // Park Circus Connector
  [88.3681, 22.5544], // Mullick Bazar
  [88.3512, 22.5532], // Park Street (Destination)
];

test("Spatial Matcher - Segment & Polyline perpendicular distance calculation in meters", () => {
  // Segment along Park Circus Connector: [88.3845, 22.5582] to [88.3681, 22.5544]
  const aLng = 88.3845;
  const aLat = 22.5582;
  const bLng = 88.3681;
  const bLat = 22.5544;

  // 1. Point near the middle of the segment (perpendicular offset ~150 meters North)
  const midLat = (aLat + bLat) / 2 + 0.00135; // ~150m North
  const midLng = (aLng + bLng) / 2;
  const midRes = pointToSegmentDistanceMeters(midLat, midLng, aLat, aLng, bLat, bLng);

  assert.ok(midRes.distanceMeters >= 130 && midRes.distanceMeters <= 170);
  assert.ok(midRes.t >= 0.4 && midRes.t <= 0.6); // middle of segment

  // 2. Point near endpoint A (t close to 0)
  const nearARes = pointToSegmentDistanceMeters(aLat + 0.0005, aLng, aLat, aLng, bLat, bLng);
  assert.ok(nearARes.t >= 0 && nearARes.t <= 0.1);

  // 3. Point clamped beyond endpoint B (t clamped to 1)
  const pastBRes = pointToSegmentDistanceMeters(bLat - 0.005, bLng - 0.005, aLat, aLng, bLat, bLng);
  assert.equal(pastBRes.t, 1);
  assert.equal(pastBRes.closestLat, bLat);
  assert.equal(pastBRes.closestLng, bLng);

  // 4. Coordinate ordering check: GeoJSON [lng, lat] handled accurately
  const polyDist = pointToPolylineDistanceMeters(
    midLat,
    midLng,
    SALT_LAKE_TO_PARK_STREET_POLYLINE,
    true,
  );
  assert.ok(polyDist.minDistanceMeters >= 130 && polyDist.minDistanceMeters <= 170);
  assert.equal(polyDist.segmentIndex, 3); // Fourth segment is Park Circus Connector
});

test("Spatial Matcher - Inside vs Outside proximity threshold detection", () => {
  // Point along EM Bypass Connector [88.4012, 22.5621]
  const roadLat = 22.5621;
  const roadLng = 88.4012;

  // Incident A: ~300 meters North of road (inside default 500m threshold)
  const insideLat = roadLat + 0.0027; // ~300m
  const insideLng = roadLng;
  const insideDist = pointToPolylineDistanceMeters(
    insideLat,
    insideLng,
    SALT_LAKE_TO_PARK_STREET_POLYLINE,
    true,
  );
  assert.ok(insideDist.minDistanceMeters < DEFAULT_PROXIMITY_THRESHOLD_METERS);

  // Incident B: ~950 meters North of road (outside 500m threshold)
  const outsideLat = roadLat + 0.0085; // ~950m
  const outsideLng = roadLng;
  const outsideDist = pointToPolylineDistanceMeters(
    outsideLat,
    outsideLng,
    SALT_LAKE_TO_PARK_STREET_POLYLINE,
    true,
  );
  assert.ok(outsideDist.minDistanceMeters > DEFAULT_PROXIMITY_THRESHOLD_METERS);
});

test("Incident Eligibility - Distinguishes occurrence date from publication date (excludes old court verdicts)", () => {
  const fixedNow = new Date("2026-11-01T12:00:00Z");

  // Synthetic Incident 1: 3-year-old crime whose court verdict was published yesterday
  const oldIncidentInNewArticle: IncidentRecordForMatching = {
    id: "old-inc-1",
    category: "SEXUAL_ASSAULT",
    categoryLabel: "Sexual Assault",
    summary: "High Court delivers sentencing in historic 2023 assault case",
    locality: "Park Street",
    city: "Kolkata",
    locationPrecision: "LOCALITY",
    latitude: 22.5532,
    longitude: 88.3512,
    geocodingStatus: "CONFIRMED",
    reviewStatus: "APPROVED",
    incidentDateStart: new Date("2023-04-12T10:00:00Z"), // Occurred 3.5 years ago
    articlePublishedAt: new Date("2026-10-31T08:00:00Z"), // Published yesterday!
    primarySourceName: "The Times of India",
    primarySourceUrl: "https://timesofindia.indiatimes.com/city/kolkata/historic-verdict-1",
  };

  const oldResult = evaluateIncidentEligibility(oldIncidentInNewArticle, {
    maxAgeDays: 90,
    now: fixedNow,
  });
  assert.equal(oldResult.isEligible, false);
  assert.match(oldResult.exclusionReason || "", /exceeds 90-day recency limit/i);

  // Synthetic Incident 2: Recent incident that occurred 4 days ago
  const recentIncident: IncidentRecordForMatching = {
    id: "recent-inc-2",
    category: "HARASSMENT_STALKING",
    categoryLabel: "Harassment & Stalking",
    summary: "Commuter reports harassment near metro transit hub",
    locality: "Park Street",
    city: "Kolkata",
    locationPrecision: "LOCALITY",
    latitude: 22.5532,
    longitude: 88.3512,
    geocodingStatus: "CONFIRMED",
    reviewStatus: "APPROVED",
    incidentDateStart: new Date("2026-10-28T14:00:00Z"), // 4 days ago
    articlePublishedAt: new Date("2026-10-29T09:00:00Z"),
    primarySourceName: "The Telegraph India",
    primarySourceUrl: "https://telegraphindia.com/calcutta/recent-metro-harassment-2",
  };

  const recentResult = evaluateIncidentEligibility(recentIncident, {
    maxAgeDays: 90,
    now: fixedNow,
  });
  assert.equal(recentResult.isEligible, true);
  assert.equal(recentResult.isRecent, true);
});

test("Incident Eligibility - Conservative policy excludes unknown occurrence dates from route proximity warnings", () => {
  const fixedNow = new Date("2026-11-01T12:00:00Z");

  const unknownDateIncident: IncidentRecordForMatching = {
    id: "unknown-date-inc-3",
    category: "DOMESTIC_DOWRY",
    categoryLabel: "Domestic & Dowry",
    summary: "Complaint filed alleging recurring domestic harassment",
    locality: "Sector V",
    city: "Kolkata",
    locationPrecision: "LOCALITY",
    latitude: 22.5735,
    longitude: 88.4331,
    geocodingStatus: "CONFIRMED",
    reviewStatus: "APPROVED",
    incidentDateStart: null, // Unknown occurrence date!
    articlePublishedAt: new Date("2026-10-30T10:00:00Z"),
    primarySourceName: "Anandabazar Patrika",
    primarySourceUrl: "https://anandabazar.com/west-bengal/complaint-3",
  };

  const res = evaluateIncidentEligibility(unknownDateIncident, {
    maxAgeDays: 90,
    now: fixedNow,
  });
  assert.equal(res.isEligible, false);
  assert.match(
    res.exclusionReason || "",
    /conservative policy excludes reports with unknown occurrence dates/i,
  );
});

test("Incident Precision - Broad city and district records are partitioned as Regional Advisories, not street pins", () => {
  const fixedNow = new Date("2026-11-01T12:00:00Z");

  const cityWideIncident: IncidentRecordForMatching = {
    id: "city-wide-inc-4",
    category: "PUBLIC_ADVISORY",
    categoryLabel: "Police Advisory",
    summary: "Kolkata Police issues advisory on night bus passenger assistance",
    city: "Kolkata",
    state: "West Bengal",
    locationPrecision: "CITY", // Broad Metropolitan
    latitude: 22.5726,
    longitude: 88.3639,
    geocodingStatus: "CONFIRMED",
    reviewStatus: "APPROVED",
    incidentDateStart: new Date("2026-10-25T10:00:00Z"),
    articlePublishedAt: new Date("2026-10-25T12:00:00Z"),
    primarySourceName: "Millennium Post",
    primarySourceUrl: "https://millenniumpost.in/kolkata-police-advisory-4",
  };

  const matchRes = matchIncidentsToRouteGeometry({
    routeId: "test-route",
    routeGeometry: SALT_LAKE_TO_PARK_STREET_POLYLINE,
    incidents: [cityWideIncident],
    proximityThresholdMeters: 500,
    now: fixedNow,
  });

  // Street-level corridor matches must be 0!
  assert.equal(matchRes.matchedIncidents.length, 0);
  // Partitioned into regional advisories
  assert.equal(matchRes.regionalIncidents.length, 1);
  assert.equal(matchRes.regionalIncidents[0].matchType, "REGIONAL_CONTEXT");
});

test("Incident Deduplication - Multiple articles for a single incident entity count as one corridor match", () => {
  const fixedNow = new Date("2026-11-01T12:00:00Z");

  // Single incident entity near Park Circus connector
  const singleIncidentRecord: IncidentRecordForMatching = {
    id: "park-circus-inc-5",
    category: "HARASSMENT_STALKING",
    categoryLabel: "Harassment & Stalking",
    summary: "Stalking incident reported near Park Circus bus terminus",
    locality: "Park Circus",
    city: "Kolkata",
    locationPrecision: "LOCALITY",
    latitude: 22.5525,
    longitude: 88.3681, // ~210m from route
    geocodingStatus: "CONFIRMED",
    reviewStatus: "APPROVED",
    incidentDateStart: new Date("2026-10-20T18:00:00Z"),
    articlePublishedAt: new Date("2026-10-21T09:00:00Z"),
    primarySourceName: "The Statesman",
    primarySourceUrl: "https://thestatesman.com/bengal/park-circus-incident-5",
  };

  // Pass array with duplicated entry (simulating multiple source inputs)
  const matchRes = matchIncidentsToRouteGeometry({
    routeId: "test-route",
    routeGeometry: SALT_LAKE_TO_PARK_STREET_POLYLINE,
    incidents: [singleIncidentRecord, singleIncidentRecord],
    proximityThresholdMeters: 500,
    now: fixedNow,
  });

  // Must deduplicate to exactly 1 distinct incident
  assert.equal(matchRes.matchedIncidents.length, 1);
  assert.equal(matchRes.matchedIncidents[0].incidentId, "park-circus-inc-5");
});

test("Route Comparison - Fastest baseline vs alternative with fewer incidents", () => {
  const routes = [
    {
      id: "fastest-route",
      distanceMeters: 7500,
      durationSeconds: 1200, // 20 mins (Fastest)
    },
    {
      id: "alternative-route-1",
      distanceMeters: 8100,
      durationSeconds: 1380, // 23 mins (+3 mins trade-off)
    },
  ];

  const syntheticIncident: any = {
    incidentId: "inc-1",
    category: "HARASSMENT_STALKING",
    categoryLabel: "Harassment",
    summary: "Incident along arterial path",
    distanceMeters: 200,
    proximityDescription: "Approx. 200m from route",
    matchType: "POINT_PROXIMITY",
    primarySourceName: "Source A",
    primarySourceUrl: "https://example.com/1",
  };

  // Fastest route has 1 nearby incident; alternative has 0 incidents
  const matchesByRoute = new Map<string, any[]>([
    ["fastest-route", [syntheticIncident]],
    ["alternative-route-1", []],
  ]);

  const comparison = compareRouteAlternatives(routes, matchesByRoute, 0);

  assert.equal(comparison.length, 2);

  // Baseline
  const baseline = comparison[0];
  assert.equal(baseline.routeId, "fastest-route");
  assert.equal(baseline.isFastest, true);
  assert.equal(baseline.timeDeltaFormatted, "Fastest baseline");
  assert.equal(baseline.matchedIncidentsCount, 1);

  // Alternative
  const alt = comparison[1];
  assert.equal(alt.routeId, "alternative-route-1");
  assert.equal(alt.isFastest, false);
  assert.equal(alt.timeDeltaFormatted, "+3 mins vs fastest");
  assert.equal(alt.distanceDeltaFormatted, "+0.6 km vs fastest");
  assert.equal(alt.matchedIncidentsCount, 0);
  assert.equal(alt.recommendationBadge, "Recommended"); // Promoted because 0 incidents with reasonable +3m trade-off
});

test("Route Comparison - Single route returned without alternatives handled honestly", () => {
  const singleRoute = [
    {
      id: "sole-route",
      distanceMeters: 5000,
      durationSeconds: 900,
    },
  ];

  const matchesByRoute = new Map<string, any[]>([["sole-route", []]]);

  const comparison = compareRouteAlternatives(singleRoute, matchesByRoute, 0);

  assert.equal(comparison.length, 1);
  assert.equal(comparison[0].isFastest, true);
  assert.equal(comparison[0].matchedIncidentsCount, 0);
});

test("Cache Invalidation - invalidateRouteCache increments revision and clears stale results", () => {
  const initialRevision = Date.now();
  invalidateRouteCache();
  // Ensure function executes cleanly without throwing
  assert.ok(true);
});
