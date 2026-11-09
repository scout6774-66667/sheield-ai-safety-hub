import test from "node:test";
import assert from "node:assert/strict";

import {
  planSaferRouteWithContext,
  geocodeLocation,
  invalidateRouteCache,
  WEST_BENGAL_LANDMARKS,
} from "../safety-routing.ts";
import type { ActiveJourneyResult } from "../safety-intelligence-types.ts";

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

test("Dynamic Routing - Belgharia and Barasat coordinates resolve accurately across West Bengal", async () => {
  const belgharia = await geocodeLocation("Belgharia");
  const barasat = await geocodeLocation("Barasat");

  assert.ok(belgharia, "Belgharia must be resolvable");
  assert.ok(barasat, "Barasat must be resolvable");

  // Belgharia is in North 24 Parganas near 22.65-22.66 N, 88.38-88.39 E
  assert.ok(
    belgharia.lat > 22.64 && belgharia.lat < 22.68,
    `Belgharia lat ${belgharia.lat} out of expected range`,
  );
  assert.ok(
    belgharia.lng > 88.36 && belgharia.lng < 88.41,
    `Belgharia lng ${belgharia.lng} out of expected range`,
  );

  // Barasat is North 24 Parganas HQ near 22.71-22.73 N, 88.47-88.49 E
  assert.ok(
    barasat.lat > 22.7 && barasat.lat < 22.75,
    `Barasat lat ${barasat.lat} out of expected range`,
  );
  assert.ok(
    barasat.lng > 88.46 && barasat.lng < 88.51,
    `Barasat lng ${barasat.lng} out of expected range`,
  );

  // Salt Lake coordinates (~22.58, 88.42) and Park Street (~22.55, 88.35) must not match Belgharia/Barasat
  assert.notEqual(belgharia.lat.toFixed(2), "22.58", "Belgharia lat must not match Salt Lake");
  assert.notEqual(barasat.lat.toFixed(2), "22.55", "Barasat lat must not match Park Street");
});

test("Dynamic Routing - Planning Belgharia -> Barasat returns actual corridor geometry and authoritative requestId", async () => {
  invalidateRouteCache();

  const result = await planSaferRouteWithContext({
    from: "Belgharia",
    to: "Barasat",
    travelMode: "car",
  });

  assert.ok(result, "Journey planning result must be returned");
  assert.ok(result.requestId, "Result must contain a unique authoritative requestId");
  assert.ok(result.routes.length > 0, "Must return at least one route option");

  const primaryRoute = result.routes[0];
  assert.ok(primaryRoute, "Primary route must exist");
  assert.ok(
    primaryRoute.geometry && primaryRoute.geometry.length >= 2,
    "Route geometry must contain at least 2 coordinate points",
  );

  const startPoint = primaryRoute.geometry[0]; // [lng, lat] in GeoJSON
  const endPoint = primaryRoute.geometry[primaryRoute.geometry.length - 1];

  // Start point must be within 0.05 deg (~5 km) of Belgharia (lat: 22.656, lng: 88.384)
  const distToBelgharia = Math.hypot(startPoint[1] - 22.656, startPoint[0] - 88.384);
  assert.ok(
    distToBelgharia < 0.05,
    `Start coordinate ${startPoint} must be near Belgharia, dist=${distToBelgharia}`,
  );

  // End point must be within 0.05 deg (~5 km) of Barasat (lat: 22.723, lng: 88.481)
  const distToBarasat = Math.hypot(endPoint[1] - 22.723, endPoint[0] - 88.481);
  assert.ok(
    distToBarasat < 0.05,
    `End coordinate ${endPoint} must be near Barasat, dist=${distToBarasat}`,
  );

  // Distance must reflect actual ~10-18 km corridor, NOT Salt Lake -> Park Street (~6 km)
  assert.ok(
    primaryRoute.distanceMeters > 9000 && primaryRoute.distanceMeters < 25000,
    `Distance ${primaryRoute.distanceMeters}m must reflect Belgharia->Barasat corridor, not Salt Lake->Park Street (~6200m)`,
  );
});

test("Dynamic Routing - Swapping endpoints creates distinct cache keys and reversed geometry", async () => {
  invalidateRouteCache();

  const forward = await planSaferRouteWithContext({
    from: "Belgharia",
    to: "Barasat",
    travelMode: "car",
  });

  const reverse = await planSaferRouteWithContext({
    from: "Barasat",
    to: "Belgharia",
    travelMode: "car",
  });

  assert.notEqual(
    forward.requestId,
    reverse.requestId,
    "Request IDs must be unique per plan invocation",
  );

  const forwardStart = forward.routes[0]?.geometry?.[0];
  const reverseStart = reverse.routes[0]?.geometry?.[0];

  assert.ok(forwardStart && reverseStart, "Both geometries must have start points");

  // Forward starts near Belgharia (lat ~22.656), reverse starts near Barasat (lat ~22.723)
  assert.ok(
    Math.abs(forwardStart[1] - reverseStart[1]) > 0.03,
    "Forward and reverse start latitudes must differ",
  );
});

test("Dynamic Routing - Provider failure returns honest error and routes: [], never substituting default route", async () => {
  invalidateRouteCache();

  try {
    const impossibleResult = await planSaferRouteWithContext({
      from: "NonExistentPlaceX998877",
      to: "Barasat",
      travelMode: "walking",
    });

    for (const r of impossibleResult.routes) {
      if (r.geometry) {
        const isSaltLakeParkStreet =
          r.geometry.some(
            (pt) => Math.abs(pt[1] - 22.58) < 0.01 && Math.abs(pt[0] - 88.42) < 0.01,
          ) &&
          r.geometry.some((pt) => Math.abs(pt[1] - 22.55) < 0.01 && Math.abs(pt[0] - 88.35) < 0.01);
        assert.equal(
          isSaltLakeParkStreet,
          false,
          "Must never return Salt Lake -> Park Street fallback on failure",
        );
      }
    }
  } catch (err: any) {
    assert.ok(
      err.message.includes("Unable to locate") || err.message.includes("NonExistentPlace"),
      "Must report honest location error rather than returning default route",
    );
  }
});

test("Dynamic Routing - ActiveJourneyResult contract binds requestId, coordinates, and route metadata", () => {
  const activeJourney: ActiveJourneyResult = {
    requestId: "req-belgharia-barasat-001",
    origin: {
      name: "Belgharia",
      displayName: "Belgharia Railway Station, North 24 Parganas",
      lat: 22.656,
      lng: 88.384,
    },
    destination: {
      name: "Barasat",
      displayName: "Barasat Champadali More, North 24 Parganas",
      lat: 22.723,
      lng: 88.481,
    },
    travelMode: "car",
    routes: [
      {
        id: "fastest-belgharia-barasat",
        title: "Via Belgharia Expressway & Jessore Rd",
        badgeLabel: "Safest",
        badgeVariant: "green",
        score: 84,
        distance: "13.8 km",
        distanceMeters: 13800,
        duration: "28 mins",
        durationSeconds: 1680,
        factors: ["Highway corridor"],
        strokeColor: "#10b981",
        dataAvailability: "available",
        limitations: [],
        isFastest: true,
        geometry: [
          [88.384, 22.656],
          [88.43, 22.69],
          [88.481, 22.723],
        ],
      },
    ],
    activeRouteId: "fastest-belgharia-barasat",
    fastestRouteId: "fastest-belgharia-barasat",
    recommendedRouteId: "fastest-belgharia-barasat",
    tradeoffExplanation: "Direct highway route with active lighting.",
    regionalAdvisories: [],
    calculatedAt: new Date().toISOString(),
  };

  assert.equal(activeJourney.requestId, "req-belgharia-barasat-001");
  assert.equal(activeJourney.origin.displayName, "Belgharia Railway Station, North 24 Parganas");
  assert.equal(activeJourney.routes[0]?.geometry?.[0]?.[1], 22.656);
  assert.equal(activeJourney.routes[0]?.geometry?.[2]?.[1], 22.723);
});
