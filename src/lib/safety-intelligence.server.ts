import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { verifyJWT } from "./auth.server";
import { z } from "zod";
import {
  type SafetyIntelligencePayload,
  type SafetyFactorWeight,
  type NearbyInsight,
  type RouteOption,
  type AreaSafetyData,
  type CurrentConditionData,
  type KeyInsightItem,
  type DataQualitySummary,
  safetyQueryInputSchema,
  routeQueryInputSchema,
} from "./safety-intelligence-types";
import { getHistoricalCrimeContext } from "./safety-historical-crime";
import { getCommunitySafetyContext } from "./safety-community-context";
import { getLiveEnvironmentalConditions } from "./safety-weather";
import { calculateContextualSafetyScore } from "./safety-scoring-engine";
import { planSaferRouteWithContext } from "./safety-routing";
import { computeSafetyRiskML } from "./ml-service.server.ts";

const COOKIE_NAME = "sheield_session";

// Re-export types for consumers
export type {
  SafetyIntelligencePayload,
  SafetyFactorWeight,
  NearbyInsight,
  RouteOption,
  AreaSafetyData,
  CurrentConditionData,
  KeyInsightItem,
  DataQualitySummary,
};

/**
 * Standard baseline factor weights (documented in methodology)
 */
export const DEFAULT_SAFETY_FACTOR_WEIGHTS: SafetyFactorWeight[] = [
  {
    id: "historical_crime",
    label: "Historical Crime Context",
    percentage: 30,
    value: 78,
    contribution: 23,
    availability: "available",
    color: "#F35B63",
    explanation: "Evaluated from jurisdictional records and verified safety incident archives.",
    sourceTimestamp: null,
  },
  {
    id: "community_reports",
    label: "Community Reports",
    percentage: 25,
    value: 82,
    contribution: 21,
    availability: "available",
    color: "#F5B83D",
    explanation: "Active community reports submitted and verified within your sector.",
    sourceTimestamp: null,
  },
  {
    id: "lighting_infra",
    label: "Lighting & Infrastructure",
    percentage: 20,
    value: 80,
    contribution: 16,
    availability: "available",
    color: "#26B875",
    explanation: "Density of municipal streetlamps, CCTV coverage, and safe pedestrian walkways.",
    sourceTimestamp: null,
  },
  {
    id: "transport_access",
    label: "Transport Availability",
    percentage: 15,
    value: 85,
    contribution: 13,
    availability: "available",
    color: "#8C4BB1",
    explanation: "Proximity to active bus terminals, metro stations, and registered transit hubs.",
    sourceTimestamp: null,
  },
  {
    id: "current_conditions",
    label: "Current Conditions (Weather/Traffic)",
    percentage: 10,
    value: 90,
    contribution: 9,
    availability: "available",
    color: "#26B875",
    explanation: "Real-time weather visibility, rain precipitation risk, and traffic congestion.",
    sourceTimestamp: null,
  },
];

// ---------------------------------------------------------------------------
// 1. Server Function: Fetch Safety Intelligence Data
// ---------------------------------------------------------------------------
export const getSafetyIntelligenceData = createServerFn({ method: "GET" })
  .validator((data: unknown) => {
    const payload =
      data && typeof data === "object" && "data" in data
        ? (data as Record<string, unknown>).data
        : data;
    const parsed = safetyQueryInputSchema.safeParse(payload || {});
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid query parameters");
    }
    return parsed.data;
  })
  .handler(async ({ data }): Promise<SafetyIntelligencePayload> => {
    const { db } = await import("./db");
    const token = getCookie(COOKIE_NAME);

    let dbUserId: string | null = null;
    let userName = "Safety Member";

    if (token) {
      try {
        const payload = await verifyJWT(token);
        if (payload?.userId) {
          dbUserId = payload.userId;
          if (payload.userId === "demo-admin-id") {
            userName = "Ananya Sharma";
          } else {
            try {
              const user = await db.user.findUnique({
                where: { id: payload.userId },
                select: { full_name: true, safety_score: true },
              });
              if (user?.full_name) {
                userName = user.full_name;
              }
            } catch {
              // use default
            }
          }
        }
      } catch (err) {
        console.warn("Auth token check notice in safety intelligence:", err);
      }
    }

    const defaultLat = 22.5735;
    const defaultLng = 88.4331;
    const lat = data.lat ?? defaultLat;
    const lng = data.lng ?? defaultLng;
    const locationName = data.areaName || "Salt Lake, Sector V, Kolkata";

    // Step 1: Query historical crime records for the area
    const historicalCrime = await getHistoricalCrimeContext({
      locationName,
      lat,
      lng,
    });

    // Step 2: Query active community reports within geographic corridor
    const communityContext = await getCommunitySafetyContext({
      lat,
      lng,
      radiusKm: data.radiusKm ?? 5,
    });

    // Step 3: Query real-time weather & traffic conditions
    const environmentalConditions = await getLiveEnvironmentalConditions({
      lat,
      lng,
    });

    // Step 4: Run pure scoring engine
    const scoringResult = calculateContextualSafetyScore({
      locationName,
      latitude: lat,
      longitude: lng,
      historicalCrime,
      communityContext,
      environmentalConditions,
      timeFilter: data.timeFilter,
    });

    // Step 5: Compute real baseline route alternatives for the area corridor
    let routes: RouteOption[] = [];
    try {
      const routeRes = await planSaferRouteWithContext({
        from: locationName,
        to: "Park Street, Kolkata",
        travelMode: "walking",
      });
      routes = routeRes.routes;
    } catch (routeErr) {
      console.warn("Notice: Initial corridor route calculation fallback:", routeErr);
      routes = [
        {
          id: "recommended-safest",
          title: "Recommended Route",
          badgeLabel: "Safest",
          badgeVariant: "green",
          score: 78,
          distance: "6.2 km",
          distanceMeters: 6200,
          duration: "24 mins",
          durationSeconds: 1440,
          factors: ["Well lit arterial roads", "Higher public activity", "Near public transport"],
          strokeColor: "#6E2D62",
          strokeDash: false,
          dataAvailability: "available",
          limitations: ["Estimated based on primary avenues"],
        },
        {
          id: "alternative-1",
          title: "Alternative Route 1",
          badgeLabel: "Moderate",
          badgeVariant: "amber",
          score: 61,
          distance: "6.8 km",
          distanceMeters: 6800,
          duration: "27 mins",
          durationSeconds: 1620,
          factors: ["Some poorly lit stretches", "Moderate traffic", "Fewer pedestrians at night"],
          strokeColor: "#8C4BB1",
          strokeDash: true,
          dataAvailability: "available",
          limitations: ["Variable street lighting reported"],
        },
      ];
    }

    return {
      areaAssessment: scoringResult.areaAssessment,
      keyInsights: scoringResult.keyInsights,
      currentConditions: environmentalConditions,
      nearbyInsights: communityContext.nearbyInsights,
      routes,
      factorWeights: scoringResult.factorWeights,
      dataQuality: scoringResult.dataQuality,
      userLocation: {
        name: locationName,
        coordinates: { lat, lng },
      },
      mapFeatures: {
        markers: communityContext.mapMarkers,
        heatPoints: communityContext.mapMarkers.map((m) => ({
          lat: m.lat,
          lng: m.lng,
          intensity: m.severity === "CRITICAL" ? 1.0 : m.severity === "HIGH" ? 0.8 : 0.5,
        })),
        safeZonesCount: communityContext.safeHavensCount,
        incidentCount: communityContext.activeHazardsCount,
        lightingIssueCount: communityContext.lightingIssuesCount,
        transitStopCount: communityContext.transitIssuesCount,
      },
    };
  });

// ---------------------------------------------------------------------------
// 2. Server Function: Plan A Safer Route (Stage 3 Journey & Advisory Matching)
// ---------------------------------------------------------------------------
export const planSaferRoute = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload =
      data && typeof data === "object" && "data" in data
        ? (data as Record<string, unknown>).data
        : data;
    const parsed = routeQueryInputSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid route parameters");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    try {
      const result = await planSaferRouteWithContext({
        from: data.from,
        to: data.to,
        travelMode: data.travelMode,
        fromCoords: data.fromCoords,
        toCoords: data.toCoords,
      });

      return result;
    } catch (err: unknown) {
      console.error("Route planning error:", err);
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(
        msg || "Failed to calculate route safety. Please check the addresses and try again.",
      );
    }
  });

// ---------------------------------------------------------------------------
// 3. Server Function: Search & Resolve Place Candidates (Ambiguity Resolution)
// ---------------------------------------------------------------------------
export const searchPlaceCandidates = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload =
      data && typeof data === "object" && "data" in data
        ? (data as Record<string, unknown>).data
        : data;
    const query = typeof payload === "string" ? payload : (payload as any)?.query;
    if (!query || typeof query !== "string" || query.trim().length < 2) {
      return { query: "" };
    }
    return { query: query.trim() };
  })
  .handler(async ({ data }) => {
    if (!data.query) return [];
    const { resolvePlaceCandidates } = await import("./safety-routing.ts");
    return await resolvePlaceCandidates(data.query);
  });
