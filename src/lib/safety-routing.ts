import type {
  RouteOption,
  TravelMode,
  DataAvailability,
  PlaceCandidate,
  JourneyPlanningResult,
} from "./safety-intelligence-types.ts";
import { calculateHaversineDistance } from "./safety-community-context.ts";
import {
  matchIncidentsToRouteGeometry,
  compareRouteAlternatives,
  MATCHING_POLICY_VERSION,
  DEFAULT_PROXIMITY_THRESHOLD_METERS,
  MAX_INCIDENT_AGE_DAYS_DEFAULT,
  type IncidentRecordForMatching,
  type MatchedRouteIncident,
} from "./route-incident-matcher.service.ts";

export interface GeocodeResult {
  lat: number;
  lng: number;
  displayName: string;
}

// In-memory geocode cache
const geocodeCache = new Map<string, GeocodeResult>();

// In-memory route plan cache with bounded capacity and incident revision invalidation
interface CachedJourneyPlan {
  timestamp: number;
  incidentRevision: number;
  result: JourneyPlanningResult;
}
const routePlanCache = new Map<string, CachedJourneyPlan>();
const MAX_CACHE_CAPACITY = 50;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export let incidentStoreRevision = Date.now();

/**
 * Invalidates cached journey plans whenever incident data is modified, reviewed, or confirmed.
 */
export function invalidateRouteCache() {
  incidentStoreRevision = Date.now();
  routePlanCache.clear();
}

// Known local fallback coordinates for common Kolkata & Indian landmarks (instant resolution)
export const KNOWN_LANDMARKS: Record<string, { lat: number; lng: number; displayName: string }> = {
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
  "park street": {
    lat: 22.5532,
    lng: 88.3512,
    displayName: "Park Street, Kolkata, West Bengal",
  },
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
  "bandra, mumbai": {
    lat: 19.0596,
    lng: 72.8295,
    displayName: "Bandra West, Mumbai, Maharashtra",
  },
  "koramangala, bengaluru": {
    lat: 12.9352,
    lng: 77.6245,
    displayName: "Koramangala, Bengaluru, Karnataka",
  },
};

/**
 * Searches and resolves ambiguous location names into candidate place matches.
 */
export async function resolvePlaceCandidates(query: string): Promise<PlaceCandidate[]> {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return [];

  const candidates: PlaceCandidate[] = [];

  // 1. Check known landmark database
  for (const [key, val] of Object.entries(KNOWN_LANDMARKS)) {
    if (key.includes(normalized) || normalized.includes(key)) {
      candidates.push({
        displayName: val.displayName,
        lat: val.lat,
        lng: val.lng,
        type: "landmark",
        importance: 0.95,
      });
    }
  }

  // 2. Query Nominatim geocoder with timeout & India countrycode filter
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query,
    )}&format=json&limit=5&countrycodes=in&addressdetails=1`;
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
      if (Array.isArray(data)) {
        for (const item of data) {
          const lat = parseFloat(item.lat);
          const lng = parseFloat(item.lon);
          if (isNaN(lat) || isNaN(lng)) continue;

          // Deduplicate against already added landmark candidates
          const exists = candidates.some(
            (c) => Math.abs(c.lat - lat) < 0.002 && Math.abs(c.lng - lng) < 0.002,
          );
          if (!exists) {
            candidates.push({
              displayName: item.display_name,
              lat,
              lng,
              type: item.type || "place",
              importance: item.importance ? parseFloat(item.importance) : 0.5,
            });
          }
        }
      }
    }
  } catch (err) {
    clearTimeout(timeoutId);
    console.warn("Place candidate resolution notice:", err);
  }

  return candidates.slice(0, 5);
}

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
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query,
    )}&format=json&limit=1&countrycodes=in`;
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
 * OSRM public demo server supports foot, bike, and driving.
 * Transit schedules (GTFS/metro) are not supported by OSRM demo; we query driving/foot corridor with honest transit disclosure.
 */
function getOsrmProfile(mode: TravelMode): string {
  switch (mode) {
    case "walking":
      return "foot";
    case "bike":
      return "bike";
    case "car":
      return "driving";
    case "transit":
    default:
      return "driving";
  }
}

/**
 * Plans safer routes between origin and destination with real GIS routing & Stage 3 incident matching.
 */
export async function planSaferRouteWithContext(params: {
  from: string;
  to: string;
  travelMode: TravelMode;
  fromCoords?: { lat: number; lng: number };
  toCoords?: { lat: number; lng: number };
  proximityThresholdMeters?: number;
  maxAgeDays?: number;
}): Promise<JourneyPlanningResult> {
  const {
    from,
    to,
    travelMode,
    fromCoords,
    toCoords,
    proximityThresholdMeters = DEFAULT_PROXIMITY_THRESHOLD_METERS,
    maxAgeDays = MAX_INCIDENT_AGE_DAYS_DEFAULT,
  } = params;

  // 1. Check in-memory route plan cache
  const cacheKey = `${from.toLowerCase().trim()}|${to.toLowerCase().trim()}|${travelMode}|${proximityThresholdMeters}|${maxAgeDays}`;
  const cached = routePlanCache.get(cacheKey);
  if (
    cached &&
    cached.incidentRevision === incidentStoreRevision &&
    Date.now() - cached.timestamp < CACHE_TTL_MS
  ) {
    return cached.result;
  }

  // 2. Geocode origin and destination (or use provided coordinates)
  let fromGeo: GeocodeResult | null = null;
  if (fromCoords && !isNaN(fromCoords.lat) && !isNaN(fromCoords.lng)) {
    fromGeo = {
      lat: fromCoords.lat,
      lng: fromCoords.lng,
      displayName: from,
    };
  } else {
    fromGeo = await geocodeLocation(from);
  }

  let toGeo: GeocodeResult | null = null;
  if (toCoords && !isNaN(toCoords.lat) && !isNaN(toCoords.lng)) {
    toGeo = {
      lat: toCoords.lat,
      lng: toCoords.lng,
      displayName: to,
    };
  } else {
    toGeo = await geocodeLocation(to);
  }

  if (!fromGeo || !toGeo) {
    throw new Error(
      `Unable to locate ${!fromGeo ? `origin "${from}"` : `destination "${to}"`}. Please verify the address or landmark name.`,
    );
  }

  const profile = getOsrmProfile(travelMode);
  const coordinates = `${fromGeo.lng},${fromGeo.lat};${toGeo.lng},${toGeo.lat}`;
  const osrmUrl = `https://router.project-osrm.org/route/v1/${profile}/${coordinates}?overview=full&alternatives=true&steps=true&geometries=geojson`;

  let osrmRoutes: Array<{
    distance: number;
    duration: number;
    geometry?: { coordinates: [number, number][] };
  }> = [];

  const limitations: string[] = [
    "Rule-based advisory based on verified public news reports; does not predict future crime, compute criminal probabilities, or guarantee safety.",
    "News media coverage is inherently incomplete; the absence of reports along this corridor does not establish zero risk.",
  ];

  if (travelMode === "transit") {
    limitations.push(
      "Public transit timetable routing (buses/metro schedules) is not supplied by the public routing engine. Showing road corridor with transit hub indicators.",
    );
  }

  // 3. Fetch real routes from OSRM engine with 5s timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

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

  // 4. If routing engine is unreachable, fail honestly without fabricating fake geometry
  if (osrmRoutes.length === 0) {
    return {
      success: false,
      from: fromGeo.displayName,
      to: toGeo.displayName,
      resolvedFrom: { displayName: fromGeo.displayName, lat: fromGeo.lat, lng: fromGeo.lng },
      resolvedTo: { displayName: toGeo.displayName, lat: toGeo.lat, lng: toGeo.lng },
      travelMode,
      routes: [],
      fastestRouteId: "",
      recommendedRouteId: "",
      tradeoffExplanation:
        "Public routing service is temporarily unreachable; road network navigation is currently unavailable.",
      regionalAdvisories: [],
      incidentFreshnessTimestamp: new Date().toISOString(),
      dataAvailability: "unavailable",
      incidentServiceStatus: "error",
      incidentServiceNotice: "Routing engine unreachable.",
      limitations: [
        "Public routing engine timed out or was unreachable; road network navigation is currently unavailable.",
      ],
      rankingPolicy: {
        version: MATCHING_POLICY_VERSION,
        description: "Deterministic trade-off comparison against fastest baseline",
      },
    };
  }

  if (osrmRoutes.length === 1) {
    limitations.push(
      "Only one navigable route alternative was provided by the routing engine for this mode and corridor.",
    );
  }

  // 5. Query eligible verified NewsIncident records from database
  let dbIncidents: IncidentRecordForMatching[] = [];
  let incidentServiceStatus: "ok" | "empty" | "error" = "ok";
  let incidentServiceNotice: string | undefined = undefined;

  try {
    const { db } = await import("./db.ts");
    const rawIncidents = await db.newsIncident.findMany({
      where: {
        review_status: "APPROVED",
        geocoding_status: "CONFIRMED",
        latitude: { not: null },
        longitude: { not: null },
      },
      select: {
        id: true,
        category: true,
        summary: true,
        locality: true,
        city: true,
        district: true,
        state: true,
        location_precision: true,
        latitude: true,
        longitude: true,
        geocoding_status: true,
        geocoding_bbox: true,
        geocoding_label: true,
        review_status: true,
        incident_date_start: true,
        incident_date_end: true,
        incident_date_inferred: true,
        date_wording: true,
        article_published_at: true,
        primary_source_name: true,
        primary_source_url: true,
        confidence_score: true,
      },
    });

    dbIncidents = rawIncidents.map((i) => ({
      id: i.id,
      category: i.category,
      categoryLabel: i.category.replace(/_/g, " "),
      summary: i.summary,
      locality: i.locality,
      city: i.city,
      district: i.district,
      state: i.state,
      locationPrecision: i.location_precision as any,
      latitude: i.latitude,
      longitude: i.longitude,
      geocodingStatus: i.geocoding_status,
      geocodingBbox: i.geocoding_bbox,
      geocodingLabel: i.geocoding_label,
      reviewStatus: i.review_status,
      incidentDateStart: i.incident_date_start,
      incidentDateEnd: i.incident_date_end,
      incidentDateInferred: i.incident_date_inferred,
      dateWording: i.date_wording,
      articlePublishedAt: i.article_published_at || new Date(),
      primarySourceName: i.primary_source_name,
      primarySourceUrl: i.primary_source_url,
      confidenceScore: i.confidence_score,
    }));

    if (dbIncidents.length === 0) {
      incidentServiceStatus = "empty";
    }
  } catch (dbErr) {
    console.warn("Notice: News incident database lookup failed:", dbErr);
    incidentServiceStatus = "error";
    incidentServiceNotice =
      "Incident advisory data is currently unavailable. Routes calculated without news incident cross-matching.";
    limitations.push(
      "Incident advisory data could not be retrieved from the database. Absence of displayed advisories does not indicate zero incidents.",
    );
  }

  // 6. Match incidents against each returned route geometry
  const matchesByRouteId = new Map<string, MatchedRouteIncident[]>();
  let allRegionalAdvisories: MatchedRouteIncident[] = [];

  const rawRouteCandidates: Array<{
    id: string;
    distanceMeters: number;
    durationSeconds: number;
    geometry: [number, number][];
  }> = [];

  for (let i = 0; i < Math.min(3, osrmRoutes.length); i++) {
    const r = osrmRoutes[i];
    const routeId = i === 0 ? "fastest-baseline" : `alternative-${i}`;
    const geometry = r.geometry?.coordinates || [];

    rawRouteCandidates.push({
      id: routeId,
      distanceMeters: Math.round(r.distance),
      durationSeconds: Math.round(r.duration),
      geometry,
    });

    if (incidentServiceStatus === "ok") {
      const matchResult = matchIncidentsToRouteGeometry({
        routeId,
        routeGeometry: geometry,
        incidents: dbIncidents,
        proximityThresholdMeters,
        maxAgeDays,
      });

      matchesByRouteId.set(routeId, matchResult.matchedIncidents);
      if (i === 0) {
        allRegionalAdvisories = matchResult.regionalIncidents;
      }
    } else {
      matchesByRouteId.set(routeId, []);
    }
  }

  // 7. Perform deterministic, versioned route comparison
  const comparisonResults = compareRouteAlternatives(
    rawRouteCandidates,
    matchesByRouteId,
    allRegionalAdvisories.length,
  );

  const strokeColors = ["#6E2D62", "#8C4BB1", "#F35B63"];
  const formattedRoutes: RouteOption[] = [];

  const fastestRouteId = rawRouteCandidates[0]?.id || "";
  let recommendedRouteId = fastestRouteId;

  for (let i = 0; i < rawRouteCandidates.length; i++) {
    const raw = rawRouteCandidates[i];
    const comp = comparisonResults[i];

    const distKm = (raw.distanceMeters / 1000).toFixed(1);
    const durationMins = Math.max(1, Math.round(raw.durationSeconds / 60));

    // Explainable contextual factor list
    const factors: string[] = [];
    if (comp.isFastest) {
      factors.push(`Fastest route (${durationMins} mins)`);
    } else {
      factors.push(comp.timeDeltaFormatted);
    }
    factors.push(`Distance: ${distKm} km`);

    if (incidentServiceStatus === "error") {
      factors.push("Incident advisory data unavailable");
    } else if (comp.matchedIncidentsCount === 0) {
      factors.push("0 nearby reported incidents identified");
    } else {
      factors.push(
        `${comp.matchedIncidentsCount} recently reported incident${
          comp.matchedIncidentsCount === 1 ? "" : "s"
        } near corridor`,
      );
    }

    // Badge styling
    let badgeLabel: "Safest" | "Moderate" | "Higher Risk" = "Safest";
    let badgeVariant: "green" | "amber" | "red" = "green";

    if (comp.matchedIncidentsCount === 0) {
      badgeLabel = "Safest";
      badgeVariant = "green";
    } else if (comp.matchedIncidentsCount <= 2) {
      badgeLabel = "Moderate";
      badgeVariant = "amber";
    } else {
      badgeLabel = "Higher Risk";
      badgeVariant = "red";
    }

    const routeTitle = comp.isFastest
      ? "Fastest Route"
      : `Alternative Route ${i} (${comp.timeDeltaFormatted})`;

    if (comp.recommendationBadge === "Recommended") {
      recommendedRouteId = raw.id;
    }

    formattedRoutes.push({
      id: raw.id,
      title: routeTitle,
      badgeLabel,
      badgeVariant,
      score: Math.max(30, 95 - comp.matchedIncidentsCount * 12),
      distance: `${distKm} km`,
      distanceMeters: raw.distanceMeters,
      duration: `${durationMins} mins`,
      durationSeconds: raw.durationSeconds,
      factors,
      strokeColor: strokeColors[i % strokeColors.length],
      strokeDash: i > 0,
      geometry: raw.geometry,
      dataAvailability: incidentServiceStatus === "ok" ? "available" : "partial",
      limitations,

      // Stage 3 Explainable Fields
      isFastest: comp.isFastest,
      timeDeltaSeconds: comp.timeDeltaSeconds,
      timeDeltaFormatted: comp.timeDeltaFormatted,
      distanceDeltaMeters: comp.distanceDeltaMeters,
      distanceDeltaFormatted: comp.distanceDeltaFormatted,
      matchedIncidentsCount: comp.matchedIncidentsCount,
      matchedAdvisories: comp.matchedIncidents,
      recommendationBadge: comp.recommendationBadge,
      recommendationReason: comp.recommendationReason,
      advisorySummary: comp.advisorySummary,
    });
  }

  // Generate overall trade-off summary
  let tradeoffExplanation = "";
  if (formattedRoutes.length === 1) {
    tradeoffExplanation =
      "Single route returned by routing engine. Review nearby reported advisories.";
  } else {
    const recRoute = formattedRoutes.find((r) => r.id === recommendedRouteId) || formattedRoutes[0];
    tradeoffExplanation =
      recRoute.recommendationReason ||
      "Compare alternatives by travel time, distance, and reported advisories.";
  }

  const result: JourneyPlanningResult = {
    success: true,
    from: fromGeo.displayName,
    to: toGeo.displayName,
    resolvedFrom: { displayName: fromGeo.displayName, lat: fromGeo.lat, lng: fromGeo.lng },
    resolvedTo: { displayName: toGeo.displayName, lat: toGeo.lat, lng: toGeo.lng },
    travelMode,
    routes: formattedRoutes,
    fastestRouteId,
    recommendedRouteId,
    tradeoffExplanation,
    regionalAdvisories: allRegionalAdvisories,
    incidentFreshnessTimestamp: new Date().toISOString(),
    dataAvailability: incidentServiceStatus === "ok" ? "available" : "partial",
    incidentServiceStatus,
    incidentServiceNotice,
    limitations,
    rankingPolicy: {
      version: MATCHING_POLICY_VERSION,
      description: "Deterministic trade-off comparison against fastest baseline",
    },
  };

  // Cache result
  if (routePlanCache.size >= MAX_CACHE_CAPACITY) {
    const oldestKey = routePlanCache.keys().next().value;
    if (oldestKey) routePlanCache.delete(oldestKey);
  }
  routePlanCache.set(cacheKey, {
    timestamp: Date.now(),
    incidentRevision: incidentStoreRevision,
    result,
  });

  return result;
}
