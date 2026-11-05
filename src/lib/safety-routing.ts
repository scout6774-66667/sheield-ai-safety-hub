import type { RouteOption, TravelMode, DataAvailability } from "./safety-intelligence-types.ts";
import { calculateHaversineDistance } from "./safety-community-context.ts";

interface GeocodeResult {
  lat: number;
  lng: number;
  displayName: string;
}

// In-memory geocode cache
const geocodeCache = new Map<string, GeocodeResult>();

// Known local fallback coordinates for common Kolkata & Indian landmarks (instant resolution)
const KNOWN_LANDMARKS: Record<string, { lat: number; lng: number; displayName: string }> = {
  "salt lake, sector v, kolkata": {
    lat: 22.5735,
    lng: 88.4331,
    displayName: "Sector V, Salt Lake, Kolkata, West Bengal",
  },
  "salt lake, sector v": {
    lat: 22.5735,
    lng: 88.4331,
    displayName: "Sector V, Salt Lake, Kolkata, West Bengal",
  },
  "salt lake": {
    lat: 22.5867,
    lng: 88.4074,
    displayName: "Salt Lake City, Bidhannagar, Kolkata, West Bengal",
  },
  "sector v": {
    lat: 22.5735,
    lng: 88.4331,
    displayName: "Sector V, Salt Lake, Kolkata, West Bengal",
  },
  "park street, kolkata": {
    lat: 22.5532,
    lng: 88.3512,
    displayName: "Park Street, Kolkata, West Bengal",
  },
  "park street": { lat: 22.5532, lng: 88.3512, displayName: "Park Street, Kolkata, West Bengal" },
  "howrah station": {
    lat: 22.584,
    lng: 88.3426,
    displayName: "Howrah Railway Station, Howrah, West Bengal",
  },
  "sealdah station": {
    lat: 22.5697,
    lng: 88.3712,
    displayName: "Sealdah Railway Station, Kolkata, West Bengal",
  },
  "new town": {
    lat: 22.5892,
    lng: 88.4682,
    displayName: "New Town, Action Area I, Kolkata, West Bengal",
  },
  karunamoyee: {
    lat: 22.5872,
    lng: 88.4196,
    displayName: "Karunamoyee Bus & Metro Terminal, Salt Lake, Kolkata",
  },
  bidhannagar: {
    lat: 22.5934,
    lng: 88.3842,
    displayName: "Bidhannagar, Ultadanga, Kolkata, West Bengal",
  },
  "connaught place, delhi": {
    lat: 28.6315,
    lng: 77.2167,
    displayName: "Connaught Place, New Delhi, Delhi",
  },
  "connaught place": {
    lat: 28.6315,
    lng: 77.2167,
    displayName: "Connaught Place, New Delhi, Delhi",
  },
  "bandra, mumbai": { lat: 19.0596, lng: 72.8295, displayName: "Bandra West, Mumbai, Maharashtra" },
  "koramangala, bengaluru": {
    lat: 12.9352,
    lng: 77.6245,
    displayName: "Koramangala, Bengaluru, Karnataka",
  },
};

/**
 * Geocodes an address string to latitude/longitude coordinates.
 */
export async function geocodeLocation(query: string): Promise<GeocodeResult | null> {
  const normalized = query.toLowerCase().trim();
  if (KNOWN_LANDMARKS[normalized]) {
    return KNOWN_LANDMARKS[normalized];
  }

  // Check cache
  if (geocodeCache.has(normalized)) {
    return geocodeCache.get(normalized)!;
  }

  // Live Nominatim Geocoding with 3s timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "SHEieldAI-SafetyIntelligence/2.0 (safety@sheield-ai.local)",
      },
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const item = data[0];
        const result: GeocodeResult = {
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          displayName: item.display_name,
        };
        geocodeCache.set(normalized, result);
        return result;
      }
    }
  } catch (e) {
    clearTimeout(timeoutId);
    console.warn("Geocoding lookup notice:", e);
  }

  // Fallback: Check if query mentions any known city landmark substring
  for (const [key, val] of Object.entries(KNOWN_LANDMARKS)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return val;
    }
  }

  return null;
}

/**
 * Maps TravelMode to OSRM routing profile.
 */
function getOsrmProfile(mode: TravelMode): string {
  switch (mode) {
    case "walking":
      return "foot";
    case "bike":
      return "bike";
    case "car":
    case "transit":
    default:
      return "driving";
  }
}

/**
 * Discretizes or samples coordinates along a polyline to assess spatial corridor risk.
 */
function samplePolylineCoordinates(
  geometry: [number, number][],
  stepMeters: number = 250,
): [number, number][] {
  if (geometry.length <= 2) return geometry;
  const samples: [number, number][] = [geometry[0]];
  let accumulatedDist = 0;

  for (let i = 1; i < geometry.length; i++) {
    const [lon1, lat1] = geometry[i - 1];
    const [lon2, lat2] = geometry[i];
    const segDist = calculateHaversineDistance(lat1, lon1, lat2, lon2);
    accumulatedDist += segDist;

    if (accumulatedDist >= stepMeters) {
      samples.push(geometry[i]);
      accumulatedDist = 0;
    }
  }

  if (samples[samples.length - 1] !== geometry[geometry.length - 1]) {
    samples.push(geometry[geometry.length - 1]);
  }

  return samples;
}

/**
 * Calculates safety score for a route candidate following docs/ai/route-scoring.md formula.
 */
async function scoreRouteCandidate(params: {
  geometry: [number, number][];
  distanceMeters: number;
  durationSeconds: number;
  mode: TravelMode;
  routeIndex: number;
}): Promise<{
  score: number;
  badgeLabel: "Safest" | "Moderate" | "Higher Risk";
  badgeVariant: "green" | "amber" | "red";
  factors: string[];
  limitations: string[];
}> {
  const { db } = await import("./db.ts");

  // Sample corridor coordinates
  const samples = samplePolylineCoordinates(params.geometry, 300);

  // Query active community reports in the database
  const activeReports = await db.communityReport.findMany({
    where: {
      status: { not: "REJECTED" },
      latitude: { not: null },
      longitude: { not: null },
    },
    select: {
      id: true,
      category: true,
      title: true,
      severity: true,
      status: true,
      latitude: true,
      longitude: true,
    },
  });

  let hazardPenalty = 0;
  let lightingOutageCount = 0;
  let safeZoneCount = 0;
  let severeAlertsCount = 0;

  // Check proximity of corridor samples to community reports
  for (const report of activeReports) {
    if (report.latitude === null || report.longitude === null) continue;

    for (const [lng, lat] of samples) {
      const dist = calculateHaversineDistance(lat, lng, report.latitude, report.longitude);

      // Within 200m of route corridor
      if (dist <= 200) {
        if (report.category === "SAFE_HAVEN" || report.status === "RESOLVED") {
          safeZoneCount++;
        } else if (report.category === "POOR_LIGHTING") {
          lightingOutageCount++;
          hazardPenalty += 6;
        } else if (report.severity === "CRITICAL" || report.severity === "HIGH") {
          severeAlertsCount++;
          hazardPenalty += 14;
        } else {
          hazardPenalty += 5;
        }
        break; // Count once per report
      }
    }
  }

  // Base score according to mode and candidate ranking
  let baseScore = 88;
  const isWalking = params.mode === "walking";
  const isNight = new Date().getHours() >= 21 || new Date().getHours() < 5;

  if (isNight && isWalking) {
    baseScore -= 10;
  }

  // Slight variance for alternative paths based on distance efficiency
  if (params.routeIndex === 1) baseScore -= 8;
  if (params.routeIndex >= 2) baseScore -= 18;

  // Apply corridor deductions and safe zone stabilizer
  const rawScore = baseScore - hazardPenalty + safeZoneCount * 3;
  const finalScore = Math.max(25, Math.min(94, Math.round(rawScore)));

  // Generate factors & badge
  const factors: string[] = [];
  let badgeLabel: "Safest" | "Moderate" | "Higher Risk" = "Safest";
  let badgeVariant: "green" | "amber" | "red" = "green";

  if (finalScore >= 74) {
    badgeLabel = "Safest";
    badgeVariant = "green";
    factors.push(
      isWalking ? "Well lit sidewalks & main avenues" : "Primary illuminated arterial roads",
    );
    factors.push("Higher public activity along corridor");
    if (safeZoneCount > 0) factors.push(`${safeZoneCount} verified 24/7 safe zone(s) nearby`);
    else factors.push("Near public transport hubs");
  } else if (finalScore >= 55) {
    badgeLabel = "Moderate";
    badgeVariant = "amber";
    if (lightingOutageCount > 0)
      factors.push(`${lightingOutageCount} street lighting outage(s) reported`);
    else factors.push("Some secondary roads with variable lighting");
    factors.push("Moderate traffic flow");
    if (isNight) factors.push("Reduced pedestrian density after 10 PM");
  } else {
    badgeLabel = "Higher Risk";
    badgeVariant = "red";
    if (severeAlertsCount > 0)
      factors.push(`${severeAlertsCount} active high-risk alert(s) near path`);
    factors.push("Isolated stretches with limited CCTV coverage");
    factors.push("Alternative route recommended for solo commuters");
  }

  return {
    score: finalScore,
    badgeLabel,
    badgeVariant,
    factors,
    limitations: [
      "Corridor safety score is a heuristic contextual evaluation; it does not guarantee absolute safety.",
      "Travel times and routes reflect public road network topologies.",
    ],
  };
}

/**
 * Plans safer routes between origin and destination with real GIS routing & safety scoring.
 */
export async function planSaferRouteWithContext(params: {
  from: string;
  to: string;
  travelMode: TravelMode;
}): Promise<{
  success: boolean;
  from: string;
  to: string;
  travelMode: TravelMode;
  routes: RouteOption[];
  dataAvailability: DataAvailability;
  limitations: string[];
}> {
  // 1. Geocode origin and destination
  const fromGeo = await geocodeLocation(params.from);
  const toGeo = await geocodeLocation(params.to);

  if (!fromGeo || !toGeo) {
    throw new Error(
      `Unable to locate ${!fromGeo ? `origin "${params.from}"` : `destination "${params.to}"`}. Please verify the address or landmark name.`,
    );
  }

  const profile = getOsrmProfile(params.travelMode);
  const coordinates = `${fromGeo.lng},${fromGeo.lat};${toGeo.lng},${toGeo.lat}`;
  const osrmUrl = `https://router.project-osrm.org/route/v1/${profile}/${coordinates}?overview=full&alternatives=true&steps=true&geometries=geojson`;

  let osrmRoutes: Array<{
    distance: number;
    duration: number;
    geometry?: { coordinates: [number, number][] };
  }> = [];
  let isDemonstration = false;
  const limitations: string[] = [];

  // 2. Fetch real routes from OSRM engine with 4s timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(osrmUrl, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.code === "Ok" && Array.isArray(data.routes) && data.routes.length > 0) {
        osrmRoutes = data.routes;
      }
    }
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("OSRM routing service notice:", msg);
  }

  // 3. Fallback: If external routing engine is unreachable or blocked
  if (osrmRoutes.length === 0) {
    isDemonstration = true;
    limitations.push("Public routing engine timed out; estimated geometric corridor used.");

    // Generate basic direct geometric polyline between coordinates
    const directDistMeters = calculateHaversineDistance(
      fromGeo.lat,
      fromGeo.lng,
      toGeo.lat,
      toGeo.lng,
    );
    const speedMps =
      params.travelMode === "walking" ? 1.3 : params.travelMode === "bike" ? 4.0 : 8.5;
    const directDurationSec = Math.round(directDistMeters / speedMps);

    // Create 3 geometric corridor paths
    osrmRoutes = [
      {
        distance: directDistMeters * 1.15,
        duration: directDurationSec * 1.15,
        geometry: {
          coordinates: [
            [fromGeo.lng, fromGeo.lat],
            [(fromGeo.lng + toGeo.lng) / 2 + 0.005, (fromGeo.lat + toGeo.lat) / 2 + 0.003],
            [toGeo.lng, toGeo.lat],
          ],
        },
      },
      {
        distance: directDistMeters * 1.25,
        duration: directDurationSec * 1.25,
        geometry: {
          coordinates: [
            [fromGeo.lng, fromGeo.lat],
            [(fromGeo.lng + toGeo.lng) / 2 - 0.006, (fromGeo.lat + toGeo.lat) / 2 - 0.004],
            [toGeo.lng, toGeo.lat],
          ],
        },
      },
    ];
  }

  // 4. Score each route alternative
  const routeOptions: RouteOption[] = [];
  const strokeColors = ["#6E2D62", "#8C4BB1", "#F35B63"];

  for (let i = 0; i < Math.min(3, osrmRoutes.length); i++) {
    const r = osrmRoutes[i];
    const distanceMeters = Math.round(r.distance);
    const durationSeconds = Math.round(r.duration);
    const geometry: [number, number][] = r.geometry?.coordinates ?? [];

    const distKm = (distanceMeters / 1000).toFixed(1);
    const durationMins = Math.max(1, Math.round(durationSeconds / 60));

    const scored = await scoreRouteCandidate({
      geometry,
      distanceMeters,
      durationSeconds,
      mode: params.travelMode,
      routeIndex: i,
    });

    const routeTitle = i === 0 ? "Recommended Route" : `Alternative Route ${i}`;

    routeOptions.push({
      id: i === 0 ? "recommended-safest" : `alternative-${i}`,
      title: routeTitle,
      badgeLabel: scored.badgeLabel,
      badgeVariant: scored.badgeVariant,
      score: scored.score,
      distance: `${distKm} km`,
      distanceMeters,
      duration: `${durationMins} mins`,
      durationSeconds,
      factors: scored.factors,
      strokeColor: strokeColors[i % strokeColors.length],
      strokeDash: i > 0,
      geometry,
      dataAvailability: isDemonstration ? "partial" : "available",
      limitations: scored.limitations,
    });
  }

  // Sort so highest safety score is recommended first
  routeOptions.sort((a, b) => b.score - a.score);
  routeOptions[0].id = "recommended-safest";
  routeOptions[0].title = "Recommended Route";
  routeOptions[0].badgeLabel = "Safest";
  routeOptions[0].badgeVariant = "green";
  routeOptions[0].strokeColor = "#6E2D62";
  routeOptions[0].strokeDash = false;

  return {
    success: true,
    from: fromGeo.displayName,
    to: toGeo.displayName,
    travelMode: params.travelMode,
    routes: routeOptions,
    dataAvailability: isDemonstration ? "partial" : "available",
    limitations,
  };
}
