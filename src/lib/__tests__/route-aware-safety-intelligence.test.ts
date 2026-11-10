import { test } from "node:test";
import assert from "node:assert/strict";
import {
  haversineMeters,
  pointToSegmentDistanceMeters,
  pointToPolylineDistanceMeters,
  bboxIntersectsRouteCorridor,
  evaluateIncidentEligibility,
  matchIncidentsToRouteGeometry,
  compareRouteAlternatives,
  type IncidentRecordForMatching,
} from "../route-incident-matcher.service.ts";
import { RuleBasedIncidentExtractor } from "../incident-extractor.service.ts";

// =============================================================================
// Reference Coordinates (West Bengal)
// =============================================================================
const COORDS = {
  // North 24 Parganas
  belgharia: { lat: 22.6533, lng: 88.3812 },
  barasat: { lat: 22.723, lng: 88.481 },
  madhyamgram: { lat: 22.6975, lng: 88.451 },

  // Belgachia & Shyambazar (North Kolkata)
  belgachia: { lat: 22.604, lng: 88.384 },
  rgKarHospital: { lat: 22.6047, lng: 88.3776 },

  // South / East Kolkata
  saltLakeKarunamoyee: { lat: 22.5867, lng: 88.4194 },
  emBypassRuby: { lat: 22.5133, lng: 88.4031 },
  jadavpur: { lat: 22.4988, lng: 88.3718 },
  parkStreet: { lat: 22.5532, lng: 88.3512 },
};

// Simulated Polylines (GeoJSON [lng, lat] format as returned by OSRM)
// Belgharia to Barasat via Belgharia Expressway & Jessore Road (heading northeast)
const BELGHARIA_TO_BARASAT_POLYLINE: [number, number][] = [
  [COORDS.belgharia.lng, COORDS.belgharia.lat],
  [88.41, 22.665],
  [88.435, 22.68],
  [COORDS.madhyamgram.lng, COORDS.madhyamgram.lat],
  [88.465, 22.71],
  [COORDS.barasat.lng, COORDS.barasat.lat],
];

// Belgharia to Belgachia via BT Road / Shyambazar (heading south)
const BELGHARIA_TO_BELGACHIA_POLYLINE: [number, number][] = [
  [COORDS.belgharia.lng, COORDS.belgharia.lat],
  [88.3805, 22.64],
  [88.3795, 22.625],
  [88.3785, 22.612],
  [88.378, 22.605], // Khudiram Bose Sarani outside RG Kar Medical College
  [COORDS.belgachia.lng, COORDS.belgachia.lat],
];

test("1. Scenario 1: Belgharia -> Barasat route matching excludes unrelated South Kolkata news", () => {
  const now = new Date("2026-11-10T12:00:00Z");

  const incidents: IncidentRecordForMatching[] = [
    // Incident A: Madhyamgram road harassment along the Belgharia -> Barasat corridor
    {
      id: "inc-madhyamgram-01",
      category: "HARASSMENT_STALKING",
      categoryLabel: "Harassment & Stalking",
      summary: "Stalking incident reported near Madhyamgram crossing along Jessore Road.",
      locality: "Madhyamgram",
      city: "Madhyamgram",
      district: "North 24 Parganas",
      state: "West Bengal",
      locationPrecision: "LOCALITY",
      latitude: COORDS.madhyamgram.lat,
      longitude: COORDS.madhyamgram.lng,
      geocodingStatus: "CONFIRMED",
      reviewStatus: "APPROVED",
      incidentDateStart: new Date("2026-11-05T10:00:00Z"),
      articlePublishedAt: new Date("2026-11-06T08:00:00Z"),
      primarySourceName: "Anandabazar Patrika",
      primarySourceUrl: "https://anandabazar.com/madhyamgram-incident",
    },
    // Incident B: Unrelated South Kolkata incident at EM Bypass Ruby Crossing (~20km away)
    {
      id: "inc-ruby-crossing-02",
      category: "HARASSMENT_STALKING",
      categoryLabel: "Harassment & Stalking",
      summary: "Eve-teasing incident reported near cab stand at Ruby Crossing.",
      locality: "Ruby Crossing",
      city: "Kolkata",
      district: "South 24 Parganas",
      state: "West Bengal",
      locationPrecision: "LOCALITY",
      latitude: COORDS.emBypassRuby.lat,
      longitude: COORDS.emBypassRuby.lng,
      geocodingStatus: "CONFIRMED",
      reviewStatus: "APPROVED",
      incidentDateStart: new Date("2026-11-07T14:00:00Z"),
      articlePublishedAt: new Date("2026-11-08T09:00:00Z"),
      primarySourceName: "Times of India",
      primarySourceUrl: "https://timesofindia.com/ruby-incident",
    },
    // Incident C: Unrelated Jadavpur incident (~23km away)
    {
      id: "inc-jadavpur-03",
      category: "HARASSMENT_STALKING",
      categoryLabel: "Harassment & Stalking",
      summary: "Harassment incident near Jadavpur 8B bus stand.",
      locality: "Jadavpur",
      city: "Kolkata",
      district: "South 24 Parganas",
      state: "West Bengal",
      locationPrecision: "LOCALITY",
      latitude: COORDS.jadavpur.lat,
      longitude: COORDS.jadavpur.lng,
      geocodingStatus: "CONFIRMED",
      reviewStatus: "APPROVED",
      incidentDateStart: new Date("2026-11-06T18:00:00Z"),
      articlePublishedAt: new Date("2026-11-07T11:00:00Z"),
      primarySourceName: "Ei Samay",
      primarySourceUrl: "https://eisamay.com/jadavpur-incident",
    },
  ];

  const matchResult = matchIncidentsToRouteGeometry({
    routeId: "belgharia-to-barasat",
    routeGeometry: BELGHARIA_TO_BARASAT_POLYLINE,
    incidents,
    proximityThresholdMeters: 500,
    maxAgeDays: 90,
    now,
  });

  // Verify only Madhyamgram along corridor matched
  assert.equal(matchResult.matchedIncidents.length, 1);
  assert.equal(matchResult.matchedIncidents[0].incidentId, "inc-madhyamgram-01");
  assert.equal(matchResult.matchedIncidents[0].matchType, "POINT_PROXIMITY");

  // Verify South Kolkata incidents (Ruby, Jadavpur) are excluded from the corridor
  const rubyFound = matchResult.matchedIncidents.some(
    (i) => i.incidentId === "inc-ruby-crossing-02",
  );
  const jadavpurFound = matchResult.matchedIncidents.some(
    (i) => i.incidentId === "inc-jadavpur-03",
  );
  assert.equal(
    rubyFound,
    false,
    "EM Bypass Ruby incident must be excluded from Belgharia -> Barasat",
  );
  assert.equal(
    jadavpurFound,
    false,
    "Jadavpur incident must be excluded from Belgharia -> Barasat",
  );
});

test("2. Scenario 2: Belgharia -> Belgachia matches RG Kar historical incident when corridor passes it; Belgharia -> Barasat excludes it", () => {
  const now = new Date("2026-11-10T12:00:00Z");

  const rgKarIncident: IncidentRecordForMatching = {
    id: "hist-rg-kar-2024",
    category: "HOMICIDE_VIOLENCE",
    categoryLabel: "Homicide & Severe Violence",
    summary: "August 2024 RG Kar Medical College incident and assault case.",
    locality: "Belgachia",
    city: "Kolkata",
    district: "Kolkata",
    state: "West Bengal",
    locationPrecision: "LOCALITY",
    latitude: COORDS.rgKarHospital.lat,
    longitude: COORDS.rgKarHospital.lng,
    geocodingStatus: "CONFIRMED",
    reviewStatus: "APPROVED",
    incidentDateStart: new Date("2024-08-09T03:00:00Z"), // Occurred Aug 2024 (>90 days ago)
    articlePublishedAt: new Date("2026-11-01T08:00:00Z"), // Retrospective article published recently
    primarySourceName: "The Hindu",
    primarySourceUrl: "https://thehindu.com/rg-kar-retrospective",
  };

  // Eligibility evaluation: must be marked as historical context
  const eligibility = evaluateIncidentEligibility(rgKarIncident, {
    maxAgeDays: 90,
    now,
    allowHistorical: true,
  });
  assert.equal(
    eligibility.isEligible,
    true,
    "Approved confirmed historical incident must be eligible",
  );
  assert.equal(eligibility.isRecent, false, "August 2024 incident must NOT be marked as recent");
  assert.equal(eligibility.isHistorical, true, "August 2024 incident must be marked as historical");

  // 1. Belgharia -> Belgachia (route corridor passes right next to RG Kar in Belgachia)
  const belgachiaMatch = matchIncidentsToRouteGeometry({
    routeId: "belgharia-to-belgachia",
    routeGeometry: BELGHARIA_TO_BELGACHIA_POLYLINE,
    incidents: [rgKarIncident],
    proximityThresholdMeters: 500,
    maxAgeDays: 90,
    now,
  });

  assert.equal(
    belgachiaMatch.matchedIncidents.length,
    1,
    "Belgharia -> Belgachia corridor must match RG Kar",
  );
  const matched = belgachiaMatch.matchedIncidents[0];
  assert.equal(matched.incidentId, "hist-rg-kar-2024");
  assert.equal(matched.isHistorical, true);
  assert.equal(matched.matchType, "HISTORICAL_CONTEXT");
  assert.match(matched.proximityDescription, /Historical context/i);
  assert.equal(belgachiaMatch.recentIncidents.length, 0, "Recent corridor incidents must be 0");
  assert.equal(
    belgachiaMatch.historicalIncidents.length,
    1,
    "Historical context incidents must be 1",
  );

  // 2. Belgharia -> Barasat (route heads northeast, miles away from Belgachia)
  const barasatMatch = matchIncidentsToRouteGeometry({
    routeId: "belgharia-to-barasat",
    routeGeometry: BELGHARIA_TO_BARASAT_POLYLINE,
    incidents: [rgKarIncident],
    proximityThresholdMeters: 500,
    maxAgeDays: 90,
    now,
  });

  assert.equal(
    barasatMatch.matchedIncidents.length,
    0,
    "Belgharia -> Barasat must NOT match RG Kar",
  );

  // 3. Historical incidents must NOT artificially penalize present-day route recommendations
  const comp = compareRouteAlternatives(
    [
      {
        id: "belgharia-to-belgachia",
        distanceMeters: 6200,
        durationSeconds: 960,
      },
    ],
    new Map([["belgharia-to-belgachia", belgachiaMatch.matchedIncidents]]),
  );

  assert.equal(comp.length, 1);
  assert.equal(comp[0].matchedIncidentsCount, 0, "Present-day recent incidents count must be 0");
  assert.equal(comp[0].historicalIncidentsCount, 1, "Historical context count must be 1");
  assert.equal(
    comp[0].recommendationBadge,
    "Recommended",
    "0 recent incidents allows recommended status",
  );
});

test("3. Scenario 3: Incident extractor distinguishes hospital of treatment and police station from crime scene", async () => {
  const extractor = new RuleBasedIncidentExtractor();

  const article = {
    title:
      "Woman assaulted near Barasat station crossing, shifted to RG Kar Medical College for treatment",
    summary:
      "A young commuter was assaulted near Barasat railway station crossing late Friday night. The victim was shifted to RG Kar Medical College in Belgachia for emergency treatment, while an FIR was registered at Barasat Police Station.",
    content: "Detailed news text describing the incident near the station...",
    sourceName: "Millennium Post",
    sourceUrl: "https://millenniumpost.in/barasat-assault",
    publishedAt: "2026-11-09T10:00:00Z",
  };

  const res = await extractor.extractIncident(article);
  assert.equal(res.success, true);
  assert.ok(res.candidate);

  const candidate = res.candidate;
  // Location should be Barasat / Station Crossing, NOT RG Kar Hospital and NOT Barasat Police Station
  assert.equal(candidate.city, "Barasat");
  assert.equal(candidate.state, "West Bengal");
  assert.equal(candidate.locationIsPoliceOrCourtOnly, false);
  // The crime locality is near the station crossing, not the hospital
  assert.notEqual(candidate.locality, "RG Kar Medical College");
});

test("4. Scenario 4: Dateline is not mistaken for incident location", async () => {
  const extractor = new RuleBasedIncidentExtractor();

  const article = {
    title: "Commuter stalked near Salt Lake Karunamoyee bus terminus",
    summary:
      "NEW DELHI: A woman was stalked and harassed outside Salt Lake Karunamoyee metro station yesterday evening while returning home from Sector V.",
    content: "NEW DELHI — Detailed report on commuter stalking near Karunamoyee...",
    sourceName: "PTI",
    sourceUrl: "https://pti.in/salt-lake-stalking",
    publishedAt: "2026-11-08T14:00:00Z",
  };

  const res = await extractor.extractIncident(article);
  assert.equal(res.success, true);
  assert.ok(res.candidate);

  const candidate = res.candidate;
  // Should identify West Bengal (Salt Lake / Kolkata), NOT New Delhi
  assert.equal(candidate.state, "West Bengal");
  assert.notEqual(candidate.city, "New Delhi");
  assert.ok(
    candidate.city === "Salt Lake" || candidate.city === "Kolkata",
    "City must be in West Bengal (Salt Lake or Kolkata)",
  );
  assert.match(candidate.locality || candidate.locationWording || "", /Karunamoyee/i);
});

test("5. Scenario 5: Republished retrospective article with explicit past date does not become a recent incident", async () => {
  const extractor = new RuleBasedIncidentExtractor();

  const article = {
    title:
      "Special retrospective: Looking back at the August 9, 2024 crime at RG Kar Medical College",
    summary:
      "KOLKATA: On August 9, 2024, a postgraduate trainee doctor was murdered inside RG Kar Medical College and Hospital. As the trial enters its final stage...",
    content: "Full retrospective analysis of the August 9, 2024 incident...",
    sourceName: "The Telegraph",
    sourceUrl: "https://telegraphindia.com/rg-kar-2024-retrospective",
    publishedAt: "2026-11-10T08:00:00Z", // Published today
  };

  const res = await extractor.extractIncident(article);
  assert.equal(res.success, true);
  assert.ok(res.candidate);

  const candidate = res.candidate;
  assert.equal(
    candidate.isHistoricalCase,
    true,
    "Article describing August 9, 2024 must be flagged as historical",
  );
  assert.ok(candidate.incidentDateStart);
  const occurrenceYear = new Date(candidate.incidentDateStart).getFullYear();
  assert.equal(
    occurrenceYear,
    2024,
    "Occurrence date must be parsed as 2024, not 2026 publication year",
  );

  // When evaluated for route proximity, it must NOT be classified as recent
  const eligibility = evaluateIncidentEligibility(
    {
      id: "extracted-rgkar",
      category: candidate.category,
      categoryLabel: candidate.categoryLabel,
      summary: candidate.summary,
      locality: candidate.locality,
      city: candidate.city,
      district: candidate.district,
      state: candidate.state,
      locationPrecision: candidate.locationPrecision,
      latitude: COORDS.rgKarHospital.lat,
      longitude: COORDS.rgKarHospital.lng,
      geocodingStatus: "CONFIRMED",
      reviewStatus: "APPROVED",
      incidentDateStart: candidate.incidentDateStart,
      articlePublishedAt: candidate.articlePublishedAt,
      primarySourceName: candidate.primarySourceName,
      primarySourceUrl: candidate.primarySourceUrl,
    },
    { now: new Date("2026-11-10T12:00:00Z") },
  );

  assert.equal(eligibility.isRecent, false, "Must not be recent");
  assert.equal(eligibility.isHistorical, true, "Must be historical context");
});

test("6. Scenario 6: Bounding box corridor overlap detects intersection even when centroid is outside corridor", () => {
  // A wide locality bounding box: South: 22.68, West: 88.42, North: 22.72, East: 88.47
  // Centroid is at (22.70, 88.445)
  const localityBbox: [number, number, number, number] = [22.68, 88.42, 22.72, 88.47];

  // A route polyline that cuts right through the eastern edge of the bounding box:
  // Polyline points: [88.46, 22.67] -> [88.465, 22.71] -> [88.48, 22.73]
  // Vertex [88.465, 22.71] is inside the bounding box (lat 22.71 between 22.68 and 22.72, lng 88.465 between 88.42 and 88.47)
  const routePolyline: [number, number][] = [
    [88.46, 22.67],
    [88.465, 22.71],
    [88.48, 22.73],
  ];

  const intersects = bboxIntersectsRouteCorridor(localityBbox, routePolyline, 300, true);
  assert.equal(
    intersects,
    true,
    "Polyline cutting through bounding box must be detected as intersecting",
  );

  // A distant route polyline in South Kolkata (lat ~22.50) that nowhere touches the box
  const distantPolyline: [number, number][] = [
    [88.35, 22.5],
    [88.37, 22.51],
    [88.4, 22.52],
  ];

  const distantIntersects = bboxIntersectsRouteCorridor(localityBbox, distantPolyline, 300, true);
  assert.equal(distantIntersects, false, "Distant polyline must not intersect bounding box");
});

test("7. Scenario 7: Independent matching per route alternative provides honest trade-off comparison", () => {
  const now = new Date("2026-11-10T12:00:00Z");

  // An incident located along the arterial BT Road (lat 22.64, lng 88.38)
  const arterialIncident: IncidentRecordForMatching = {
    id: "inc-arterial-bt-road-01",
    category: "HARASSMENT_STALKING",
    categoryLabel: "Harassment & Stalking",
    summary: "Repeated harassment reported along crowded BT Road bus corridor.",
    locality: "BT Road",
    city: "Kolkata",
    district: "North 24 Parganas",
    state: "West Bengal",
    locationPrecision: "LOCALITY",
    latitude: 22.64,
    longitude: 88.38,
    geocodingStatus: "CONFIRMED",
    reviewStatus: "APPROVED",
    incidentDateStart: new Date("2026-11-08T18:00:00Z"),
    articlePublishedAt: new Date("2026-11-09T08:00:00Z"),
    primarySourceName: "Ei Samay",
    primarySourceUrl: "https://eisamay.com/bt-road-incident",
  };

  // Alternative 1: Arterial route directly along BT Road (passes within 20m of the incident)
  const route1Geometry: [number, number][] = [
    [88.381, 22.653],
    [88.38, 22.64], // Right at incident!
    [88.379, 22.61],
  ];

  // Alternative 2: Eastern Bypass route that completely circumvents BT Road (distance > 3km)
  const route2Geometry: [number, number][] = [
    [88.381, 22.653],
    [88.43, 22.645], // Far to the east
    [88.42, 22.61],
  ];

  // Match independently
  const match1 = matchIncidentsToRouteGeometry({
    routeId: "fastest-baseline",
    routeGeometry: route1Geometry,
    incidents: [arterialIncident],
    proximityThresholdMeters: 500,
    maxAgeDays: 90,
    now,
  });

  const match2 = matchIncidentsToRouteGeometry({
    routeId: "alternative-bypass",
    routeGeometry: route2Geometry,
    incidents: [arterialIncident],
    proximityThresholdMeters: 500,
    maxAgeDays: 90,
    now,
  });

  // Verify independent matching
  assert.equal(
    match1.matchedIncidents.length,
    1,
    "Route 1 must match the incident along its corridor",
  );
  assert.equal(match2.matchedIncidents.length, 0, "Route 2 must NOT match the incident");

  // Compare alternatives
  const routes = [
    { id: "fastest-baseline", distanceMeters: 5000, durationSeconds: 600 },
    { id: "alternative-bypass", distanceMeters: 6200, durationSeconds: 780 }, // +3 mins
  ];

  const matchesMap = new Map([
    ["fastest-baseline", match1.matchedIncidents],
    ["alternative-bypass", match2.matchedIncidents],
  ]);

  const comparison = compareRouteAlternatives(routes, matchesMap);
  assert.equal(comparison.length, 2);

  // Baseline
  const base = comparison[0];
  assert.equal(base.isFastest, true);
  assert.equal(base.matchedIncidentsCount, 1);
  assert.equal(base.recommendationBadge, "Fastest Baseline");

  // Alternative
  const alt = comparison[1];
  assert.equal(alt.isFastest, false);
  assert.equal(alt.matchedIncidentsCount, 0);
  assert.equal(
    alt.recommendationBadge,
    "Recommended",
    "Alternative with fewer incidents within acceptable time trade-off should be recommended",
  );
  assert.match(
    alt.recommendationReason,
    /Recommended alternative: 0 reported incidents vs 1 on fastest route/,
  );
  assert.equal(alt.timeDeltaFormatted, "+3 mins vs fastest");
});
