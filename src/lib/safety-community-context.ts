import type { NearbyInsight, SafetyMapMarker } from "./safety-intelligence-types.ts";

export interface EvaluatedCommunityReport {
  id: string;
  title: string;
  category: string;
  status: "VERIFIED" | "UNDER_REVIEW" | "PENDING" | "RESOLVED" | "REJECTED";
  severity: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  locationName: string | null;
  latitude: number | null;
  longitude: number | null;
  distanceMeters: number | null;
  ageHours: number;
  timeDecayWeight: number; // 0.0 to 1.0
  severityWeight: number; // 0.25 to 1.0
  reliabilityWeight: number; // 0.0 to 1.0
  compositeHazardScore: number; // Weighted risk contribution
  isSafeHaven: boolean;
  isResolved: boolean;
  isActiveHazard: boolean;
  verificationCount: number;
  disputeCount: number;
  createdAt: string;
}

export interface CommunitySafetyContextResult {
  availability: "available" | "partial" | "unavailable";
  totalReportsInArea: number;
  activeHazardsCount: number;
  verifiedHazardsCount: number;
  unverifiedHazardsCount: number;
  resolvedCount: number;
  safeHavensCount: number;
  lightingIssuesCount: number;
  transitIssuesCount: number;
  communitySafetyIndex: number; // 0-100 (higher = safer)
  evaluatedReports: EvaluatedCommunityReport[];
  nearbyInsights: NearbyInsight[];
  mapMarkers: SafetyMapMarker[];
  explanation: string;
  limitations: string[];
}

/**
 * Calculates Great-Circle Distance (Haversine formula) in meters between two lat/lng coordinates.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371000; // Radius of Earth in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Formats time elapsed into human readable string.
 */
export function formatTimeAgo(createdAt: Date): string {
  const diffMs = Date.now() - createdAt.getTime();
  const diffMins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
  if (diffMins < 60) return `${diffMins} mins ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
}

/**
 * Formats distance in meters to a human readable label.
 */
export function formatDistance(meters: number | null): string {
  if (meters === null || isNaN(meters)) return "Within sector";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

/**
 * Queries community reports and processes them into calibrated safety intelligence features.
 */
export async function getCommunitySafetyContext(params: {
  lat?: number;
  lng?: number;
  radiusKm?: number;
  timeWindowHours?: number;
}): Promise<CommunitySafetyContextResult> {
  const { db } = await import("./db.ts");

  const centerLat = params.lat ?? 22.5735;
  const centerLng = params.lng ?? 88.4331;
  const radiusMeters = (params.radiusKm ?? 5) * 1000;
  const cutoffTime = new Date(Date.now() - (params.timeWindowHours ?? 168) * 60 * 60 * 1000); // 7 days default

  // Query database for non-rejected community reports
  const rawReports = await db.communityReport.findMany({
    where: {
      status: { not: "REJECTED" },
      created_at: { gte: cutoffTime },
    },
    select: {
      id: true,
      category: true,
      title: true,
      description: true,
      location_name: true,
      latitude: true,
      longitude: true,
      status: true,
      severity: true,
      verification_count: true,
      dispute_count: true,
      created_at: true,
      resolved_at: true,
    },
    orderBy: { created_at: "desc" },
    take: 50,
  });

  const evaluatedReports: EvaluatedCommunityReport[] = [];
  let totalHazardSum = 0;
  let totalResolvedBonus = 0;
  let activeHazardsCount = 0;
  let verifiedHazardsCount = 0;
  let unverifiedHazardsCount = 0;
  let safeHavensCount = 0;
  let lightingIssuesCount = 0;
  let transitIssuesCount = 0;
  let resolvedCount = 0;

  const legacyDemoTitles = new Set([
    "Street Lighting Outage",
    "Suspicious Loitering Group",
    "Pedestrian Sidewalk Blocked",
    "Auto-Rickshaw Stand Disruption",
    "24/7 Women Police Safety Booth",
  ]);

  for (const report of rawReports) {
    if (legacyDemoTitles.has(report.title)) {
      continue;
    }
    let distanceMeters: number | null = null;

    if (report.latitude !== null && report.longitude !== null) {
      distanceMeters = calculateHaversineDistance(
        centerLat,
        centerLng,
        report.latitude,
        report.longitude,
      );

      // If outside target radius, omit from local area calculation
      if (distanceMeters > radiusMeters) {
        continue;
      }
    }

    const ageHours = (Date.now() - report.created_at.getTime()) / (1000 * 60 * 60);

    // Time decay: fresh incidents (< 6h) have full weight; older incidents progressively decay
    const timeDecayWeight = ageHours < 6 ? 1.0 : ageHours < 24 ? 0.85 : ageHours < 72 ? 0.6 : 0.3;

    // Severity mapping
    const severityWeight =
      report.severity === "CRITICAL"
        ? 1.0
        : report.severity === "HIGH"
          ? 0.75
          : report.severity === "MODERATE"
            ? 0.5
            : 0.25;

    // Verification & Dispute Reliability
    // More disputes reduce reliability. More verifications increase reliability.
    const disputePenalty =
      report.dispute_count > 0 ? Math.max(0.2, 1 - report.dispute_count * 0.25) : 1.0;
    const isVerified = report.status === "VERIFIED";
    const isPending = report.status === "PENDING" || report.status === "UNDER_REVIEW";
    const verificationBonus = isVerified ? 1.0 : 0.65;
    const reliabilityWeight = verificationBonus * disputePenalty;

    const isSafeHaven = report.category === "SAFE_HAVEN";
    const isResolved = report.status === "RESOLVED" || report.resolved_at !== null;
    const isActiveHazard = !isSafeHaven && !isResolved;

    if (report.category === "POOR_LIGHTING") lightingIssuesCount++;
    if (report.category === "TRANSPORT_ISSUE") transitIssuesCount++;

    let compositeHazardScore = 0;

    if (isActiveHazard) {
      activeHazardsCount++;
      if (isVerified) verifiedHazardsCount++;
      else unverifiedHazardsCount++;

      // Composite hazard contribution
      compositeHazardScore = severityWeight * timeDecayWeight * reliabilityWeight * 15;
      totalHazardSum += compositeHazardScore;
    } else if (isSafeHaven) {
      safeHavensCount++;
      totalResolvedBonus += 5 * reliabilityWeight;
    } else if (isResolved) {
      resolvedCount++;
      totalResolvedBonus += 3 * reliabilityWeight;
    }

    evaluatedReports.push({
      id: report.id,
      title: report.title,
      category: report.category,
      status: report.status as EvaluatedCommunityReport["status"],
      severity: report.severity as EvaluatedCommunityReport["severity"],
      locationName: report.location_name,
      latitude: report.latitude,
      longitude: report.longitude,
      distanceMeters,
      ageHours,
      timeDecayWeight,
      severityWeight,
      reliabilityWeight,
      compositeHazardScore,
      isSafeHaven,
      isResolved,
      isActiveHazard,
      verificationCount: report.verification_count,
      disputeCount: report.dispute_count,
      createdAt: report.created_at.toISOString(),
    });
  }

  // Calculate Community Safety Index (0-100)
  // Baseline is 88. Active hazards reduce score; resolved hazards & verified safe havens stabilize score.
  let calculatedIndex = 88 - totalHazardSum + totalResolvedBonus;
  calculatedIndex = Math.max(35, Math.min(96, Math.round(calculatedIndex)));

  // Format top reports into NearbyInsight items
  const nearbyInsights: NearbyInsight[] = evaluatedReports.slice(0, 6).map((r) => {
    let category: NearbyInsight["category"] = "incident";
    let badgeVariant: NearbyInsight["badgeVariant"] = "red";
    let severity: NearbyInsight["severity"] = "High Risk";

    if (r.isSafeHaven) {
      category = "safe_zone";
      badgeVariant = "green";
      severity = "Always Active";
    } else if (r.category === "POOR_LIGHTING") {
      category = "lighting";
      badgeVariant = "amber";
      severity = "Moderate";
    } else if (r.category === "TRANSPORT_ISSUE") {
      category = "transport";
      badgeVariant = "purple";
      severity = "Good Activity";
    } else if (r.severity === "MODERATE" || r.severity === "LOW") {
      badgeVariant = "amber";
      severity = "Moderate";
    }

    return {
      id: r.id,
      title: r.title,
      location: r.locationName || "Local Corridor",
      distance: formatDistance(r.distanceMeters),
      timeAgo: formatTimeAgo(new Date(r.createdAt)),
      category,
      severity,
      badgeVariant,
      verificationStatus: r.status as NearbyInsight["verificationStatus"],
      verificationCount: r.verificationCount,
      disputeCount: r.disputeCount,
      coordinates:
        r.latitude !== null && r.longitude !== null ? { lat: r.latitude, lng: r.longitude } : null,
      createdAt: r.createdAt,
      isResolved: r.isResolved,
    };
  });

  // Format valid coordinate reports into map markers
  const mapMarkers: SafetyMapMarker[] = evaluatedReports
    .filter((r) => r.latitude !== null && r.longitude !== null)
    .map((r) => {
      let type: SafetyMapMarker["type"] = "incident";
      if (r.isSafeHaven) type = "safe_zone";
      else if (r.category === "POOR_LIGHTING") type = "lighting";
      else if (r.category === "TRANSPORT_ISSUE") type = "transport";

      return {
        id: r.id,
        type,
        title: r.title,
        description: `${r.locationName || "Local area"} • ${r.verificationCount} verifications`,
        lat: r.latitude!,
        lng: r.longitude!,
        severity: r.isSafeHaven ? "SAFE" : (r.severity as SafetyMapMarker["severity"]),
        verified: r.status === "VERIFIED" || r.status === "RESOLVED",
        timeAgo: formatTimeAgo(new Date(r.createdAt)),
      };
    });

  const availability = evaluatedReports.length === 0 ? "partial" : "available";

  return {
    availability,
    totalReportsInArea: evaluatedReports.length,
    activeHazardsCount,
    verifiedHazardsCount,
    unverifiedHazardsCount,
    resolvedCount,
    safeHavensCount,
    lightingIssuesCount,
    transitIssuesCount,
    communitySafetyIndex: calculatedIndex,
    evaluatedReports,
    nearbyInsights,
    mapMarkers,
    explanation:
      evaluatedReports.length === 0
        ? "No recent community reports filed within this corridor radius."
        : `${activeHazardsCount} active community alerts evaluated (${verifiedHazardsCount} verified, ${unverifiedHazardsCount} pending review). Community index: ${calculatedIndex}/100.`,
    limitations: [
      "Community reports are crowdsourced and rely on active commuter submissions.",
      "Lack of reports in an area does not guarantee complete absence of hazards.",
    ],
  };
}
