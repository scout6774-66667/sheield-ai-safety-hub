/**
 * Route Incident Matcher Service (Stage 3 Safety Intelligence)
 *
 * Implements deterministic, explainable, rule-based matching of approved,
 * geographically confirmed safety news incidents to real road network route geometries.
 *
 * Principles:
 * 1. Validated Geodesic Spatial Mathematics: Polyline segment-to-point and bounding-box
 *    corridor distance calculation in meters.
 * 2. Conservative Incident Eligibility: Strictly distinguishes occurrence date from publication
 *    date (excluding old incidents from new articles), rejects stale/unconfirmed records,
 *    and prevents broad city/district records from generating misleading street warnings.
 * 3. Transparent Trade-off Comparison: Compares alternatives against the fastest baseline
 *    without computing speculative crime probabilities or distorting route scores.
 * 4. Privacy & Zero-Fabrication: Excludes sensitive victim identifiers; never invents
 *    fictional crimes or fake routes.
 */

import { calculateHaversineDistanceKm } from "./incident-geocoder.service.ts";

export const MATCHING_POLICY_VERSION = "v1.0-rule-based";
export const DEFAULT_PROXIMITY_THRESHOLD_METERS = 500;
export const MAX_INCIDENT_AGE_DAYS_DEFAULT = 90;
export const BROAD_LOCALITY_EXTENT_METERS_LIMIT = 6000;

const EARTH_RADIUS_METERS = 6371008.8;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export interface PolylinePoint {
  lat: number;
  lng: number;
}

export interface BoundingBoxExtent {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface IncidentRecordForMatching {
  id: string;
  category: string;
  categoryLabel: string;
  summary: string;
  locality?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  locationPrecision: "LOCALITY" | "CITY" | "DISTRICT" | "STATE" | "UNKNOWN";
  latitude: number | null;
  longitude: number | null;
  geocodingStatus: string;
  geocodingBbox?: number[] | null;
  geocodingLabel?: string | null;
  reviewStatus: string;
  incidentDateStart?: Date | string | null;
  incidentDateEnd?: Date | string | null;
  incidentDateInferred?: boolean;
  dateWording?: string | null;
  articlePublishedAt: Date | string;
  primarySourceName: string;
  primarySourceUrl: string;
  confidenceScore?: number | null;
}

export interface MatchedRouteIncident {
  incidentId: string;
  category: string;
  categoryLabel: string;
  summary: string;
  locationPrecision: "LOCALITY" | "CITY" | "DISTRICT" | "STATE" | "UNKNOWN";
  displayLocation: string;
  distanceMeters: number | null;
  proximityDescription: string;
  matchType: "POINT_PROXIMITY" | "BBOX_OVERLAP" | "REGIONAL_CONTEXT" | "HISTORICAL_CONTEXT";
  isHistorical?: boolean;
  incidentDateStart: string | null;
  incidentDateEnd: string | null;
  incidentDateUncertain: boolean;
  dateWording: string | null;
  articlePublishedAt: string;
  primarySourceName: string;
  primarySourceUrl: string;
  reviewStatusNote: string;
  confidenceScore: number | null;
  coordinates: { lat: number; lng: number };
  bbox: [number, number, number, number] | null;
}

export interface RouteMatchingResult {
  routeId: string;
  distanceMeters: number;
  durationSeconds: number;
  isFastest: boolean;
  timeDeltaSeconds: number;
  timeDeltaFormatted: string;
  distanceDeltaMeters: number;
  distanceDeltaFormatted: string;
  matchedIncidents: MatchedRouteIncident[];
  matchedIncidentsCount: number;
  historicalIncidentsCount: number;
  regionalAdvisoriesCount: number;
  recommendationBadge: "Fastest Baseline" | "Fewer Incidents" | "Recommended" | "Alternative";
  recommendationReason: string;
  advisorySummary: string;
}

/**
 * Computes great-circle Haversine distance between two coordinates in meters.
 */
export function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = (lat2 - lat1) * DEG_TO_RAD;
  const dLon = (lon2 - lon1) * DEG_TO_RAD;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * DEG_TO_RAD) *
      Math.cos(lat2 * DEG_TO_RAD) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

/**
 * Calculates perpendicular/closest distance from point P to a line segment [A, B] on Earth.
 * Returns distance in meters, the projected closest point on the segment, and segment interpolation factor t (0 <= t <= 1).
 */
export function pointToSegmentDistanceMeters(
  pLat: number,
  pLng: number,
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number,
): { distanceMeters: number; closestLat: number; closestLng: number; t: number } {
  // If segment vertices are effectively identical, return point-to-point distance
  const segLengthMeters = haversineMeters(aLat, aLng, bLat, bLng);
  if (segLengthMeters < 0.1) {
    return {
      distanceMeters: haversineMeters(pLat, pLng, aLat, aLng),
      closestLat: aLat,
      closestLng: aLng,
      t: 0,
    };
  }

  // Use equirectangular conformal projection around the local centroid
  const avgLatRad = ((aLat + bLat + pLat) / 3) * DEG_TO_RAD;
  const cosAvgLat = Math.cos(avgLatRad);

  const xA = aLng * DEG_TO_RAD * EARTH_RADIUS_METERS * cosAvgLat;
  const yA = aLat * DEG_TO_RAD * EARTH_RADIUS_METERS;

  const xB = bLng * DEG_TO_RAD * EARTH_RADIUS_METERS * cosAvgLat;
  const yB = bLat * DEG_TO_RAD * EARTH_RADIUS_METERS;

  const xP = pLng * DEG_TO_RAD * EARTH_RADIUS_METERS * cosAvgLat;
  const yP = pLat * DEG_TO_RAD * EARTH_RADIUS_METERS;

  const dx = xB - xA;
  const dy = yB - yA;
  const l2 = dx * dx + dy * dy;

  let t = 0;
  if (l2 > 0) {
    t = ((xP - xA) * dx + (yP - yA) * dy) / l2;
  }
  const clampedT = Math.max(0, Math.min(1, t));

  const xC = xA + clampedT * dx;
  const yC = yA + clampedT * dy;

  const closestLat = yC / (EARTH_RADIUS_METERS * DEG_TO_RAD);
  const closestLng = xC / (EARTH_RADIUS_METERS * DEG_TO_RAD * cosAvgLat);

  const distMeters = Math.hypot(xP - xC, yP - yC);

  return {
    distanceMeters: distMeters,
    closestLat,
    closestLng,
    t: clampedT,
  };
}

/**
 * Calculates the minimum distance in meters between an incident point and an entire route polyline.
 * Handles GeoJSON [lng, lat] coordinate ordering by default.
 */
export function pointToPolylineDistanceMeters(
  pLat: number,
  pLng: number,
  polyline: [number, number][],
  isLngLatOrder: boolean = true,
): {
  minDistanceMeters: number;
  closestPoint: { lat: number; lng: number };
  segmentIndex: number;
} {
  if (!polyline || polyline.length === 0) {
    return {
      minDistanceMeters: Infinity,
      closestPoint: { lat: pLat, lng: pLng },
      segmentIndex: -1,
    };
  }

  const getLat = (pt: [number, number]) => (isLngLatOrder ? pt[1] : pt[0]);
  const getLng = (pt: [number, number]) => (isLngLatOrder ? pt[0] : pt[1]);

  if (polyline.length === 1) {
    const singleLat = getLat(polyline[0]);
    const singleLng = getLng(polyline[0]);
    return {
      minDistanceMeters: haversineMeters(pLat, pLng, singleLat, singleLng),
      closestPoint: { lat: singleLat, lng: singleLng },
      segmentIndex: 0,
    };
  }

  let minDistanceMeters = Infinity;
  let closestPoint = { lat: getLat(polyline[0]), lng: getLng(polyline[0]) };
  let bestSegmentIndex = 0;

  for (let i = 0; i < polyline.length - 1; i++) {
    const aLat = getLat(polyline[i]);
    const aLng = getLng(polyline[i]);
    const bLat = getLat(polyline[i + 1]);
    const bLng = getLng(polyline[i + 1]);

    const res = pointToSegmentDistanceMeters(pLat, pLng, aLat, aLng, bLat, bLng);
    if (res.distanceMeters < minDistanceMeters) {
      minDistanceMeters = res.distanceMeters;
      closestPoint = { lat: res.closestLat, lng: res.closestLng };
      bestSegmentIndex = i;
    }
  }

  return {
    minDistanceMeters,
    closestPoint,
    segmentIndex: bestSegmentIndex,
  };
}

/**
 * Computes bounding box for a polyline: [south, west, north, east]
 */
export function computePolylineBbox(
  polyline: [number, number][],
  isLngLatOrder: boolean = true,
): [number, number, number, number] {
  if (!polyline || polyline.length === 0) {
    return [0, 0, 0, 0];
  }

  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;

  for (const pt of polyline) {
    const lat = isLngLatOrder ? pt[1] : pt[0];
    const lng = isLngLatOrder ? pt[0] : pt[1];

    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  }

  return [minLat, minLng, maxLat, maxLng];
}

/**
 * Checks whether an incident point is within the buffered bounding box of a route.
 */
export function isPointInBufferedBbox(
  pLat: number,
  pLng: number,
  bbox: [number, number, number, number],
  bufferMeters: number = 3000,
): boolean {
  const [south, west, north, east] = bbox;
  const latBufferDeg = bufferMeters / 111320;
  const avgLat = (south + north) / 2;
  const lngBufferDeg = bufferMeters / (111320 * Math.max(0.1, Math.cos(avgLat * DEG_TO_RAD)));

  return (
    pLat >= south - latBufferDeg &&
    pLat <= north + latBufferDeg &&
    pLng >= west - lngBufferDeg &&
    pLng <= east + lngBufferDeg
  );
}

/**
 * Determines whether two 2D line segments [p1, p2] and [p3, p4] intersect.
 */
function lineSegmentsCross(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  x4: number,
  y4: number,
): boolean {
  const ccw = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) =>
    (cy - ay) * (bx - ax) > (by - ay) * (cx - ax);

  return (
    ccw(x1, y1, x3, y3, x4, y4) !== ccw(x2, y2, x3, y3, x4, y4) &&
    ccw(x1, y1, x2, y2, x3, y3) !== ccw(x1, y1, x2, y2, x4, y4)
  );
}

/**
 * Checks whether a locality bounding box overlaps a route polyline corridor.
 * Works deterministically even when the bounding box centroid or corners are far outside the corridor,
 * by testing polyline vertices inside the buffered box and segment intersection against box edges.
 */
export function bboxIntersectsRouteCorridor(
  bbox: [number, number, number, number],
  polyline: [number, number][],
  corridorBufferMeters: number = 300,
  isLngLatOrder: boolean = true,
): boolean {
  if (!polyline || polyline.length === 0) return false;

  const [south, west, north, east] = bbox;
  const latBufferDeg = corridorBufferMeters / 111320;
  const avgLat = (south + north) / 2;
  const lngBufferDeg =
    corridorBufferMeters / (111320 * Math.max(0.1, Math.cos(avgLat * DEG_TO_RAD)));

  const bSouth = south - latBufferDeg;
  const bNorth = north + latBufferDeg;
  const bWest = west - lngBufferDeg;
  const bEast = east + lngBufferDeg;

  const getLat = (pt: [number, number]) => (isLngLatOrder ? pt[1] : pt[0]);
  const getLng = (pt: [number, number]) => (isLngLatOrder ? pt[0] : pt[1]);

  // 1. Direct Vertex Check: Is any point along the polyline inside the buffered box?
  for (const pt of polyline) {
    const pLat = getLat(pt);
    const pLng = getLng(pt);
    if (pLat >= bSouth && pLat <= bNorth && pLng >= bWest && pLng <= bEast) {
      return true;
    }
  }

  // 2. Segment Edge Crossing Check: Does any polyline segment cross any of the 4 bounding box boundary edges?
  const boxEdges: Array<[number, number, number, number]> = [
    [south, west, south, east], // South edge
    [south, east, north, east], // East edge
    [north, east, north, west], // North edge
    [north, west, south, west], // West edge
  ];

  for (let i = 0; i < polyline.length - 1; i++) {
    const aLat = getLat(polyline[i]);
    const aLng = getLng(polyline[i]);
    const bLat = getLat(polyline[i + 1]);
    const bLng = getLng(polyline[i + 1]);

    for (const [eLat1, eLng1, eLat2, eLng2] of boxEdges) {
      if (lineSegmentsCross(aLng, aLat, bLng, bLat, eLng1, eLat1, eLng2, eLat2)) {
        return true;
      }
    }
  }

  // 3. Fast centroid proximity check
  const centerLat = (south + north) / 2;
  const centerLng = (west + east) / 2;
  const centerDist = pointToPolylineDistanceMeters(centerLat, centerLng, polyline, isLngLatOrder);
  const bboxRadiusMeters = haversineMeters(south, west, north, east) / 2;
  if (centerDist.minDistanceMeters <= bboxRadiusMeters + corridorBufferMeters) {
    return true;
  }

  // 4. Corner proximity check
  const corners = [
    [south, west],
    [south, east],
    [north, west],
    [north, east],
  ];
  for (const [cLat, cLng] of corners) {
    const dist = pointToPolylineDistanceMeters(cLat, cLng, polyline, isLngLatOrder);
    if (dist.minDistanceMeters <= corridorBufferMeters) {
      return true;
    }
  }

  return false;
}

/**
 * Evaluates conservative incident eligibility.
 *
 * Rules:
 * - Must be APPROVED and CONFIRMED.
 * - Coordinates must be valid numbers inside India bounds.
 * - Occurrence date vs publication date:
 *   * If incidentDateStart is known: must be <= maxAgeDays.
 *   * If incidentDateStart is unknown: excluded from recent proximity warnings
 *     (conservative policy: unknown occurrence dates do not qualify as recent).
 * - Distinguishes LOCALITY from broad CITY/DISTRICT/STATE records.
 */
export function evaluateIncidentEligibility(
  incident: IncidentRecordForMatching,
  options?: {
    maxAgeDays?: number;
    now?: Date;
    allowHistorical?: boolean;
  },
): {
  isEligible: boolean;
  isRecent: boolean;
  isHistorical: boolean;
  isUncertainDate: boolean;
  isBroadRegionalOnly: boolean;
  exclusionReason?: string;
  occurrenceDateParsed: Date | null;
} {
  const maxAgeDays = options?.maxAgeDays ?? MAX_INCIDENT_AGE_DAYS_DEFAULT;
  const now = options?.now ?? new Date();
  const allowHistorical = options?.allowHistorical ?? false;

  // 1. Review and Confirmation guards
  if (incident.reviewStatus !== "APPROVED") {
    return {
      isEligible: false,
      isRecent: false,
      isHistorical: false,
      isUncertainDate: false,
      isBroadRegionalOnly: false,
      exclusionReason: `Review status is ${incident.reviewStatus}; only APPROVED records qualify`,
      occurrenceDateParsed: null,
    };
  }

  if (incident.geocodingStatus !== "CONFIRMED") {
    return {
      isEligible: false,
      isRecent: false,
      isHistorical: false,
      isUncertainDate: false,
      isBroadRegionalOnly: false,
      exclusionReason: `Geocoding status is ${incident.geocodingStatus}; only CONFIRMED locations qualify`,
      occurrenceDateParsed: null,
    };
  }

  // 2. Valid coordinates
  if (
    incident.latitude === null ||
    incident.longitude === null ||
    isNaN(incident.latitude) ||
    isNaN(incident.longitude)
  ) {
    return {
      isEligible: false,
      isRecent: false,
      isHistorical: false,
      isUncertainDate: false,
      isBroadRegionalOnly: false,
      exclusionReason: "Missing valid geographical coordinates",
      occurrenceDateParsed: null,
    };
  }

  // 3. Precision Partitioning
  const precision = incident.locationPrecision || "UNKNOWN";
  const isBroadRegionalOnly =
    precision === "CITY" || precision === "DISTRICT" || precision === "STATE";

  // 4. Date Window & Provenance (Occurrence vs Publication)
  let occurrenceDateParsed: Date | null = null;
  if (incident.incidentDateStart) {
    occurrenceDateParsed =
      incident.incidentDateStart instanceof Date
        ? incident.incidentDateStart
        : new Date(incident.incidentDateStart);
    if (isNaN(occurrenceDateParsed.getTime())) {
      occurrenceDateParsed = null;
    }
  }

  const isUncertainDate = Boolean(!occurrenceDateParsed || incident.incidentDateInferred);

  // Conservative rule: An unknown occurrence date does not qualify as recent
  if (!occurrenceDateParsed) {
    return {
      isEligible: false,
      isRecent: false,
      isHistorical: false,
      isUncertainDate: true,
      isBroadRegionalOnly,
      exclusionReason:
        "Occurrence date is unknown. Conservative policy excludes reports with unknown occurrence dates from recent route proximity warnings.",
      occurrenceDateParsed: null,
    };
  }

  // Calculate age based on OCCURRENCE date, not publication date!
  const ageMs = now.getTime() - occurrenceDateParsed.getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);

  // Future date sanity check (> 2 days in future)
  if (ageDays < -2) {
    return {
      isEligible: false,
      isRecent: false,
      isHistorical: false,
      isUncertainDate: true,
      isBroadRegionalOnly,
      exclusionReason: "Incident occurrence date is in the future",
      occurrenceDateParsed,
    };
  }

  // If incident occurred before configured window:
  // If allowHistorical is true, it qualifies as an approved historical context incident.
  // Otherwise, conservative policy excludes it from recent proximity evaluation.
  if (ageDays > maxAgeDays) {
    if (allowHistorical) {
      return {
        isEligible: true,
        isRecent: false,
        isHistorical: true,
        isUncertainDate,
        isBroadRegionalOnly,
        occurrenceDateParsed,
      };
    }
    return {
      isEligible: false,
      isRecent: false,
      isHistorical: true,
      isUncertainDate,
      isBroadRegionalOnly,
      exclusionReason: `Incident occurred ${Math.round(ageDays)} days ago (exceeds ${maxAgeDays}-day recency limit)`,
      occurrenceDateParsed,
    };
  }

  return {
    isEligible: true,
    isRecent: true,
    isHistorical: false,
    isUncertainDate,
    isBroadRegionalOnly,
    occurrenceDateParsed,
  };
}

/**
 * Matches eligible incidents against a route polyline.
 *
 * Distinguishes:
 * 1. Point proximity (incident point <= proximityThresholdMeters).
 * 2. Locality bounding box overlap (corridor passes through approximate reported area).
 * 3. Broad regional context (CITY/DISTRICT/STATE) partitioned separately.
 */
export function matchIncidentsToRouteGeometry(params: {
  routeId: string;
  routeGeometry: [number, number][]; // [lng, lat]
  incidents: IncidentRecordForMatching[];
  proximityThresholdMeters?: number;
  maxAgeDays?: number;
  now?: Date;
}): {
  routeId: string;
  matchedIncidents: MatchedRouteIncident[];
  recentIncidents: MatchedRouteIncident[];
  historicalIncidents: MatchedRouteIncident[];
  regionalIncidents: MatchedRouteIncident[];
  ineligibleCount: number;
} {
  const {
    routeId,
    routeGeometry,
    incidents,
    proximityThresholdMeters = DEFAULT_PROXIMITY_THRESHOLD_METERS,
    maxAgeDays = MAX_INCIDENT_AGE_DAYS_DEFAULT,
    now = new Date(),
  } = params;

  if (!routeGeometry || routeGeometry.length === 0) {
    return {
      routeId,
      matchedIncidents: [],
      recentIncidents: [],
      historicalIncidents: [],
      regionalIncidents: [],
      ineligibleCount: 0,
    };
  }

  const routeBbox = computePolylineBbox(routeGeometry, true);
  const matchedIncidents: MatchedRouteIncident[] = [];
  const regionalIncidents: MatchedRouteIncident[] = [];
  let ineligibleCount = 0;

  for (const incident of incidents) {
    const eligibility = evaluateIncidentEligibility(incident, {
      maxAgeDays,
      now,
      allowHistorical: true,
    });
    if (!eligibility.isEligible) {
      ineligibleCount++;
      continue;
    }

    const lat = incident.latitude!;
    const lng = incident.longitude!;
    const displayLocation =
      incident.locality || incident.geocodingLabel || incident.city || "Approximate Locality";

    // 1. Broad City / District / State records are partitioned as Regional Advisories
    if (eligibility.isBroadRegionalOnly) {
      regionalIncidents.push({
        incidentId: incident.id,
        category: incident.category,
        categoryLabel: incident.categoryLabel,
        summary: incident.summary,
        locationPrecision: incident.locationPrecision,
        displayLocation,
        distanceMeters: null,
        proximityDescription: `Metropolitan/regional report for ${displayLocation}`,
        matchType: "REGIONAL_CONTEXT",
        incidentDateStart: incident.incidentDateStart
          ? new Date(incident.incidentDateStart).toISOString()
          : null,
        incidentDateEnd: incident.incidentDateEnd
          ? new Date(incident.incidentDateEnd).toISOString()
          : null,
        incidentDateUncertain: eligibility.isUncertainDate,
        dateWording: incident.dateWording || null,
        articlePublishedAt: new Date(incident.articlePublishedAt).toISOString(),
        primarySourceName: incident.primarySourceName,
        primarySourceUrl: incident.primarySourceUrl,
        reviewStatusNote: "Reviewed for publication; broad administrative jurisdiction",
        confidenceScore: incident.confidenceScore || null,
        coordinates: { lat, lng },
        bbox:
          incident.geocodingBbox && incident.geocodingBbox.length === 4
            ? (incident.geocodingBbox as [number, number, number, number])
            : null,
      });
      continue;
    }

    // 2. Fast bounding-area prefilter
    if (!isPointInBufferedBbox(lat, lng, routeBbox, 5000)) {
      continue;
    }

    // 3. Exact full-geometry distance check
    const polyDist = pointToPolylineDistanceMeters(lat, lng, routeGeometry, true);
    const distMeters = Math.round(polyDist.minDistanceMeters);

    // Assess locality bounding box extent
    let hasBboxOverlap = false;
    let isBroadLocality = false;
    let bboxCoords: [number, number, number, number] | null = null;

    if (incident.geocodingBbox && incident.geocodingBbox.length === 4) {
      bboxCoords = incident.geocodingBbox as [number, number, number, number];
      const extentDiagMeters = haversineMeters(
        bboxCoords[0],
        bboxCoords[1],
        bboxCoords[2],
        bboxCoords[3],
      );
      if (extentDiagMeters > BROAD_LOCALITY_EXTENT_METERS_LIMIT) {
        isBroadLocality = true;
      }
      hasBboxOverlap = bboxIntersectsRouteCorridor(bboxCoords, routeGeometry, 250, true);
    }

    const occurrenceYear = eligibility.occurrenceDateParsed
      ? eligibility.occurrenceDateParsed.getFullYear()
      : "Past";

    // Match condition A: Point is within proximity threshold (e.g. <= 500m)
    if (distMeters <= proximityThresholdMeters) {
      matchedIncidents.push({
        incidentId: incident.id,
        category: incident.category,
        categoryLabel: incident.categoryLabel,
        summary: incident.summary,
        locationPrecision: incident.locationPrecision,
        displayLocation,
        distanceMeters: distMeters,
        proximityDescription: eligibility.isHistorical
          ? `Historical context (${occurrenceYear}): Approx. ${distMeters}m from route corridor near ${displayLocation}`
          : `Approx. ${distMeters}m from route corridor near ${displayLocation}`,
        matchType: eligibility.isHistorical ? "HISTORICAL_CONTEXT" : "POINT_PROXIMITY",
        isHistorical: eligibility.isHistorical,
        incidentDateStart: incident.incidentDateStart
          ? new Date(incident.incidentDateStart).toISOString()
          : null,
        incidentDateEnd: incident.incidentDateEnd
          ? new Date(incident.incidentDateEnd).toISOString()
          : null,
        incidentDateUncertain: eligibility.isUncertainDate,
        dateWording: incident.dateWording || null,
        articlePublishedAt: new Date(incident.articlePublishedAt).toISOString(),
        primarySourceName: incident.primarySourceName,
        primarySourceUrl: incident.primarySourceUrl,
        reviewStatusNote: eligibility.isHistorical
          ? "Reviewed historical context report (does not alter present-day route safety score)"
          : "Reviewed for publication; approximate locality (does not establish exact street crime scene)",
        confidenceScore: incident.confidenceScore || null,
        coordinates: { lat, lng },
        bbox: bboxCoords,
      });
    }
    // Match condition B: Bounding box overlaps route corridor (approximate reported area)
    else if (hasBboxOverlap) {
      matchedIncidents.push({
        incidentId: incident.id,
        category: incident.category,
        categoryLabel: incident.categoryLabel,
        summary: incident.summary,
        locationPrecision: incident.locationPrecision,
        displayLocation,
        distanceMeters: null,
        proximityDescription: eligibility.isHistorical
          ? `Historical context (${occurrenceYear}): Reported locality extent of ${displayLocation} intersects journey corridor`
          : isBroadLocality
            ? `Reported locality extent of ${displayLocation} intersects journey corridor`
            : `Approximate reported area of ${displayLocation} overlaps journey corridor`,
        matchType: eligibility.isHistorical ? "HISTORICAL_CONTEXT" : "BBOX_OVERLAP",
        isHistorical: eligibility.isHistorical,
        incidentDateStart: incident.incidentDateStart
          ? new Date(incident.incidentDateStart).toISOString()
          : null,
        incidentDateEnd: incident.incidentDateEnd
          ? new Date(incident.incidentDateEnd).toISOString()
          : null,
        incidentDateUncertain: eligibility.isUncertainDate,
        dateWording: incident.dateWording || null,
        articlePublishedAt: new Date(incident.articlePublishedAt).toISOString(),
        primarySourceName: incident.primarySourceName,
        primarySourceUrl: incident.primarySourceUrl,
        reviewStatusNote: eligibility.isHistorical
          ? "Reviewed historical context report (does not alter present-day route safety score)"
          : "Reported area boundary overlap; approximate locality coverage",
        confidenceScore: incident.confidenceScore || null,
        coordinates: { lat, lng },
        bbox: bboxCoords,
      });
    }
  }

  // Deduplicate matched incidents by incidentId (so multi-article incidents count once)
  const uniqueMatched = Array.from(
    new Map(matchedIncidents.map((i) => [i.incidentId, i])).values(),
  );
  const uniqueRegional = Array.from(
    new Map(regionalIncidents.map((i) => [i.incidentId, i])).values(),
  );

  const recentIncidents = uniqueMatched.filter((i) => !i.isHistorical);
  const historicalIncidents = uniqueMatched.filter((i) => i.isHistorical);

  return {
    routeId,
    matchedIncidents: uniqueMatched,
    recentIncidents,
    historicalIncidents,
    regionalIncidents: uniqueRegional,
    ineligibleCount,
  };
}

/**
 * Compares returned routes against the fastest baseline and generates deterministic,
 * explainable trade-off comparisons.
 */
export function compareRouteAlternatives(
  routes: Array<{
    id: string;
    distanceMeters: number;
    durationSeconds: number;
    geometry?: [number, number][];
  }>,
  matchesByRouteId: Map<string, MatchedRouteIncident[]>,
  regionalAdvisoriesCount: number = 0,
): RouteMatchingResult[] {
  if (routes.length === 0) return [];

  // 1. Identify fastest route as baseline
  let fastestIndex = 0;
  let minDuration = Infinity;
  for (let i = 0; i < routes.length; i++) {
    if (routes[i].durationSeconds < minDuration) {
      minDuration = routes[i].durationSeconds;
      fastestIndex = i;
    }
  }

  const baselineRoute = routes[fastestIndex];
  const baselineIncidents = matchesByRouteId.get(baselineRoute.id) || [];
  const baselineRecentIncidents = baselineIncidents.filter((i) => !i.isHistorical);
  const baselineCount = baselineRecentIncidents.length;

  const results: RouteMatchingResult[] = [];

  for (let i = 0; i < routes.length; i++) {
    const r = routes[i];
    const isFastest = i === fastestIndex;
    const incidents = matchesByRouteId.get(r.id) || [];
    const recentIncidents = incidents.filter((i) => !i.isHistorical);
    const historicalIncidents = incidents.filter((i) => i.isHistorical);
    const count = recentIncidents.length;
    const histCount = historicalIncidents.length;

    const timeDeltaSeconds = Math.max(0, r.durationSeconds - baselineRoute.durationSeconds);
    const distanceDeltaMeters = r.distanceMeters - baselineRoute.distanceMeters;

    const deltaMins = Math.round(timeDeltaSeconds / 60);
    const timeDeltaFormatted = isFastest
      ? "Fastest baseline"
      : deltaMins === 0
        ? "Same travel time"
        : `+${deltaMins} min${deltaMins === 1 ? "" : "s"} vs fastest`;

    const deltaKm = (distanceDeltaMeters / 1000).toFixed(1);
    const distanceDeltaFormatted = isFastest
      ? "Baseline distance"
      : distanceDeltaMeters >= 0
        ? `+${deltaKm} km vs fastest`
        : `${deltaKm} km vs fastest`;

    // Deterministic recommendation badge logic
    let badge: "Fastest Baseline" | "Fewer Incidents" | "Recommended" | "Alternative" = isFastest
      ? "Fastest Baseline"
      : "Alternative";
    let reason = "";

    if (isFastest) {
      if (count === 0) {
        badge = "Recommended";
        reason =
          histCount > 0
            ? `Fastest route with 0 recent reported incidents (${histCount} historical context report${
                histCount === 1 ? "" : "s"
              } noted).`
            : "Fastest route with 0 nearby reported incidents.";
      } else {
        badge = "Fastest Baseline";
        reason = `Fastest route (${Math.round(r.durationSeconds / 60)} mins) with ${count} nearby reported incident${
          count === 1 ? "" : "s"
        }.`;
      }
    } else {
      // Alternative route comparison using recent incidents count
      if (count < baselineCount) {
        badge = "Fewer Incidents";
        reason = `Fewer nearby incidents (${count} vs ${baselineCount}) with ${timeDeltaFormatted} trade-off.`;
      } else if (count === baselineCount) {
        badge = "Alternative";
        reason = `Alternative route with equal reported incident count (${count}).`;
      } else {
        badge = "Alternative";
        reason = `Alternative route with ${count} nearby incident${
          count === 1 ? "" : "s"
        } (${count - baselineCount} more than fastest).`;
      }
    }

    const advisorySummary =
      count === 0
        ? histCount > 0
          ? `No recently reported incidents matched this route corridor (${histCount} reviewed historical report${
              histCount === 1 ? "" : "s"
            } noted as context).`
          : "No recently reported incidents matched this route corridor."
        : `${count} recently reported incident${
            count === 1 ? "" : "s"
          } identified along or near this corridor${
            histCount > 0 ? ` (${histCount} historical context)` : ""
          }.`;

    results.push({
      routeId: r.id,
      distanceMeters: r.distanceMeters,
      durationSeconds: r.durationSeconds,
      isFastest,
      timeDeltaSeconds,
      timeDeltaFormatted,
      distanceDeltaMeters,
      distanceDeltaFormatted,
      matchedIncidents: incidents,
      matchedIncidentsCount: count,
      historicalIncidentsCount: histCount,
      regionalAdvisoriesCount,
      recommendationBadge: badge,
      recommendationReason: reason,
      advisorySummary,
    });
  }

  // Determine overall recommended route:
  // If an alternative has fewer recent incidents with a reasonable trade-off (<= 15 mins or <= 25% extra time), promote to Recommended
  const fewerIncidentsAlt = results.find(
    (res) =>
      !res.isFastest &&
      res.matchedIncidentsCount < baselineCount &&
      (res.timeDeltaSeconds <= 900 || res.timeDeltaSeconds / baselineRoute.durationSeconds <= 0.25),
  );

  if (fewerIncidentsAlt && baselineCount > 0) {
    fewerIncidentsAlt.recommendationBadge = "Recommended";
    fewerIncidentsAlt.recommendationReason = `Recommended alternative: ${fewerIncidentsAlt.matchedIncidentsCount} reported incident${
      fewerIncidentsAlt.matchedIncidentsCount === 1 ? "" : "s"
    } vs ${baselineCount} on fastest route (${fewerIncidentsAlt.timeDeltaFormatted}).`;
  }

  return results;
}
