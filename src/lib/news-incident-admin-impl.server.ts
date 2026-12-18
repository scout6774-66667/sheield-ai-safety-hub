import { db } from "./db.ts";
import { verifyAdminOrGov, logAdminAction } from "./admin-impl.server.ts";
import type {
  ExtractedIncidentCategory,
  IncidentReviewStatus,
  IncidentGeocodingStatus,
  LocationPrecision,
  ReviewIncidentInput,
  UpdateIncidentInput,
  LinkArticleInput,
  GeocodeIncidentInput,
  ConfirmIncidentLocationInput,
  RejectIncidentLocationInput,
  ReportedIncidentMapItem,
  GeocodedLocationCandidate,
} from "./incident-extraction-types.ts";
import { processBatchArticlesForIncidentExtraction } from "./news-incident-pipeline.server.ts";
import {
  defaultIncidentGeocoder,
  computeLocationInputHash,
  validateIndiaCoordinates,
  INDIA_BOUNDS,
} from "./incident-geocoder.service.ts";
import { invalidateRouteCache } from "./safety-routing.ts";
import {
  isKnownSyntheticOrTestUrl,
  validateArticleEvidenceUrl,
} from "./evidence-validator.server.ts";

// 1. Get News Incidents List with Filters & Summary Counts
export async function executeGetAdminNewsIncidents(
  adminId: string,
  params?: {
    status?: string;
    geocodingStatus?: string;
    category?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  },
) {
  await verifyAdminOrGov(adminId);

  const statusFilter = params?.status && params.status !== "ALL" ? params.status : undefined;
  const geocodingFilter =
    params?.geocodingStatus && params.geocodingStatus !== "ALL"
      ? params.geocodingStatus
      : undefined;
  const categoryFilter =
    params?.category && params.category !== "ALL" ? params.category : undefined;
  const search = params?.search?.trim();

  const where: any = {};
  if (statusFilter) {
    where.review_status = statusFilter;
  }
  if (geocodingFilter) {
    where.geocoding_status = geocodingFilter;
  }
  if (categoryFilter) {
    where.category = categoryFilter;
  }
  if (search) {
    where.OR = [
      { summary: { contains: search, mode: "insensitive" } },
      { location_wording: { contains: search, mode: "insensitive" } },
      { locality: { contains: search, mode: "insensitive" } },
      { city: { contains: search, mode: "insensitive" } },
      { state: { contains: search, mode: "insensitive" } },
      { primary_source_name: { contains: search, mode: "insensitive" } },
    ];
  }

  const [
    totalCount,
    pendingCount,
    approvedCount,
    rejectedCount,
    insufficientCount,
    geocodedConfirmedCount,
    geocodedPendingCount,
    geocodedAmbiguousCount,
    incidents,
  ] = await Promise.all([
    db.newsIncident.count(),
    db.newsIncident.count({ where: { review_status: "PENDING_REVIEW" } }),
    db.newsIncident.count({ where: { review_status: "APPROVED" } }),
    db.newsIncident.count({ where: { review_status: "REJECTED" } }),
    db.newsIncident.count({ where: { review_status: "INSUFFICIENT_INFO" } }),
    db.newsIncident.count({ where: { geocoding_status: "CONFIRMED" } }),
    db.newsIncident.count({
      where: { geocoding_status: { in: ["PENDING", "MATCHED_PENDING_REVIEW"] } },
    }),
    db.newsIncident.count({ where: { geocoding_status: "AMBIGUOUS" } }),
    db.newsIncident.findMany({
      where,
      orderBy: { ingested_at: "desc" },
      take: params?.pageSize || 50,
      skip: ((params?.page || 1) - 1) * (params?.pageSize || 50),
      include: {
        linked_sources: true,
        reviewed_by: {
          select: { id: true, full_name: true, email: true },
        },
        location_confirmed_by: {
          select: { id: true, full_name: true, email: true },
        },
      },
    }),
  ]);

  return {
    metrics: {
      total: totalCount,
      pending: pendingCount,
      approved: approvedCount,
      rejected: rejectedCount,
      insufficient: insufficientCount,
      geocodedConfirmed: geocodedConfirmedCount,
      geocodedPending: geocodedPendingCount,
      geocodedAmbiguous: geocodedAmbiguousCount,
    },
    incidents,
  };
}

// 2. Review Incident (Approve / Reject / Mark Insufficient)
export async function executeReviewNewsIncident(adminId: string, input: ReviewIncidentInput) {
  const admin = await verifyAdminOrGov(adminId);

  let newStatus: IncidentReviewStatus = "PENDING_REVIEW";
  if (input.action === "APPROVE") newStatus = "APPROVED";
  else if (input.action === "REJECT") newStatus = "REJECTED";
  else if (input.action === "MARK_INSUFFICIENT") newStatus = "INSUFFICIENT_INFO";

  const updated = await db.newsIncident.update({
    where: { id: input.incidentId },
    data: {
      review_status: newStatus,
      reviewed_by_id: admin.id,
      reviewed_at: new Date(),
      review_notes: input.notes || null,
      rejection_reason:
        input.action === "REJECT" ? input.rejectionReason || "Admin rejected" : null,
      is_manually_edited: true,
    },
    include: {
      linked_sources: true,
      reviewed_by: {
        select: { id: true, full_name: true, email: true },
      },
      location_confirmed_by: {
        select: { id: true, full_name: true, email: true },
      },
    },
  });

  await logAdminAction(
    admin.id,
    `REVIEW_NEWS_INCIDENT_${input.action}`,
    "NEWS_INCIDENT",
    input.incidentId,
    {
      action: input.action,
      newStatus,
      notes: input.notes,
      rejectionReason: input.rejectionReason,
    },
  );

  invalidateRouteCache();

  return updated;
}

// 3. Update / Correct Incident Record with Stale Location Detection
export async function executeUpdateNewsIncident(adminId: string, input: UpdateIncidentInput) {
  const admin = await verifyAdminOrGov(adminId);

  const existing = await db.newsIncident.findUnique({
    where: { id: input.incidentId },
  });
  if (!existing) {
    throw new Error(`Incident #${input.incidentId} not found.`);
  }

  const data: any = {
    reviewed_by_id: admin.id,
    reviewed_at: new Date(),
    is_manually_edited: true,
  };

  if (input.category) data.category = input.category;
  if (typeof input.summary === "string") data.summary = input.summary.trim();
  if (input.locality !== undefined) data.locality = input.locality?.trim() || null;
  if (input.city !== undefined) data.city = input.city?.trim() || null;
  if (input.district !== undefined) data.district = input.district?.trim() || null;
  if (input.state !== undefined) data.state = input.state?.trim() || null;
  if (input.locationPrecision) data.location_precision = input.locationPrecision;
  if (input.locationWording !== undefined)
    data.location_wording = input.locationWording?.trim() || null;
  if (input.incidentDateStart !== undefined) {
    data.incident_date_start = input.incidentDateStart ? new Date(input.incidentDateStart) : null;
  }
  if (input.incidentDateEnd !== undefined) {
    data.incident_date_end = input.incidentDateEnd ? new Date(input.incidentDateEnd) : null;
  }
  if (input.notes) data.review_notes = input.notes.trim();

  // Check if location fields have changed
  const newHash = computeLocationInputHash({
    locality: data.locality !== undefined ? data.locality : existing.locality,
    city: data.city !== undefined ? data.city : existing.city,
    district: data.district !== undefined ? data.district : existing.district,
    state: data.state !== undefined ? data.state : existing.state,
    location_wording:
      data.location_wording !== undefined ? data.location_wording : existing.location_wording,
  });

  const locationChanged = existing.location_input_hash && existing.location_input_hash !== newHash;

  if (locationChanged) {
    data.location_input_hash = newHash;

    // If incident was previously confirmed or matched, mark STALE and remove from active map publication
    if (
      existing.geocoding_status === "CONFIRMED" ||
      existing.geocoding_status === "MATCHED_PENDING_REVIEW"
    ) {
      data.geocoding_status = "STALE";
      data.location_failure_reason =
        "Location fields were corrected by administrator. Re-geocoding and confirmation required before displaying on public map.";

      await logAdminAction(
        admin.id,
        "LOCATION_INVALIDATED_TO_STALE",
        "NEWS_INCIDENT",
        input.incidentId,
        {
          previousStatus: existing.geocoding_status,
          previousCoords: { lat: existing.latitude, lng: existing.longitude },
          newHash,
        },
      );
    }
  } else if (!existing.location_input_hash) {
    data.location_input_hash = newHash;
  }

  const updated = await db.newsIncident.update({
    where: { id: input.incidentId },
    data,
    include: {
      linked_sources: true,
      reviewed_by: {
        select: { id: true, full_name: true, email: true },
      },
      location_confirmed_by: {
        select: { id: true, full_name: true, email: true },
      },
    },
  });

  await logAdminAction(
    admin.id,
    "UPDATE_NEWS_INCIDENT_CORRECTION",
    "NEWS_INCIDENT",
    input.incidentId,
    {
      fieldsUpdated: Object.keys(data),
      locationInvalidated: locationChanged,
    },
  );

  invalidateRouteCache();

  return updated;
}

// 4. Link an Article to an Incident / Merge
export async function executeLinkArticleToIncident(adminId: string, input: LinkArticleInput) {
  const admin = await verifyAdminOrGov(adminId);

  const linked = await db.newsIncidentArticle.upsert({
    where: {
      incident_id_source_url: {
        incident_id: input.targetIncidentId,
        source_url: input.sourceUrl,
      },
    },
    create: {
      incident_id: input.targetIncidentId,
      source_name: input.sourceName,
      source_url: input.sourceUrl,
      title: input.title,
      published_at: input.publishedAt ? new Date(input.publishedAt) : new Date(),
    },
    update: {
      title: input.title,
      published_at: input.publishedAt ? new Date(input.publishedAt) : undefined,
    },
  });

  await logAdminAction(
    admin.id,
    "LINK_ARTICLE_TO_INCIDENT",
    "NEWS_INCIDENT",
    input.targetIncidentId,
    {
      sourceUrl: input.sourceUrl,
      sourceName: input.sourceName,
      notes: input.notes,
    },
  );

  return linked;
}

// 5. Trigger News Incident Sync from Published Articles
export async function executeTriggerIncidentSync(adminId: string) {
  await verifyAdminOrGov(adminId);

  const unlinkedArticles = await db.safetyNewsArticle.findMany({
    where: { status: "PUBLISHED" },
    take: 30,
    orderBy: { published_at: "desc" },
  });

  const candidates = unlinkedArticles.map((a: any) => ({
    title: a.title,
    summary: a.summary,
    content: a.content,
    sourceName: a.source_name,
    sourceUrl: a.source_url,
    publishedAt: a.published_at,
    category: a.category,
    locationTag: a.location_tag,
  }));

  const result = await processBatchArticlesForIncidentExtraction(candidates);

  await logAdminAction(adminId, "TRIGGER_NEWS_INCIDENT_SYNC", "SYSTEM", "pipeline", {
    processed: result.processed,
    extracted: result.extracted,
    linked: result.linkedToExisting,
    skipped: result.skippedNonIncident,
  });

  return result;
}

// 6. Stage 2: Server-Side Incident Geocoding
export async function executeGeocodeIncident(adminId: string, input: GeocodeIncidentInput) {
  const admin = await verifyAdminOrGov(adminId);

  const incident = await db.newsIncident.findUnique({
    where: { id: input.incidentId },
  });
  if (!incident) {
    throw new Error(`Incident #${input.incidentId} not found.`);
  }

  // Prevent duplicate concurrent jobs unless explicitly forcing refresh
  if (incident.geocoding_status === "PENDING" && !input.forceRefresh) {
    throw new Error("Geocoding is already in progress for this incident.");
  }

  // Mark as PENDING immediately
  await db.newsIncident.update({
    where: { id: input.incidentId },
    data: {
      geocoding_status: "PENDING",
      location_failure_reason: null,
    },
  });

  const locationHash = computeLocationInputHash({
    locality: incident.locality,
    city: incident.city,
    district: incident.district,
    state: incident.state,
    location_wording: incident.location_wording,
  });

  // Call geocoder service
  const geocodeResult = await defaultIncidentGeocoder.geocode({
    locality: incident.locality,
    city: incident.city,
    district: incident.district,
    state: incident.state,
    locationWording: incident.location_wording,
    reviewedPrecision: incident.location_precision,
  });

  // Concurrency check: Ensure the incident location hasn't been edited in the meantime
  const fresh = await db.newsIncident.findUnique({
    where: { id: input.incidentId },
  });
  if (!fresh) {
    throw new Error("Incident was removed during geocoding.");
  }
  const currentHash = computeLocationInputHash({
    locality: fresh.locality,
    city: fresh.city,
    district: fresh.district,
    state: fresh.state,
    location_wording: fresh.location_wording,
  });
  if (currentHash !== locationHash) {
    // Location changed while geocoding was executing; discard stale result
    await db.newsIncident.update({
      where: { id: input.incidentId },
      data: {
        geocoding_status: "STALE",
        location_failure_reason:
          "Location fields were updated while geocoding was in progress. Stale coordinates discarded.",
      },
    });
    throw new Error("Incident location was updated during geocoding. Please re-run geocode.");
  }

  // Update incident with geocoding candidate & status
  const matched = geocodeResult.matchedCandidate;
  const updateData: any = {
    geocoding_status: geocodeResult.status,
    geocoding_provider: geocodeResult.provider,
    geocoding_query: geocodeResult.normalizedQuery,
    geocoding_candidates: geocodeResult.candidates as any,
    geocoded_at: new Date(),
    location_input_hash: locationHash,
    location_failure_reason: geocodeResult.failureReason || null,
  };

  if (matched) {
    updateData.geocoding_place_id = matched.placeId;
    updateData.geocoding_label = matched.displayName;
    updateData.latitude = matched.lat;
    updateData.longitude = matched.lng;
    updateData.geocoding_bbox = matched.bbox || [];
    updateData.geocoding_uncertainty_source = geocodeResult.uncertaintySource || "CENTROID";

    // Only adapt precision if candidate precision is valid and not coarser
    if (matched.precision && matched.precision !== "UNKNOWN") {
      updateData.location_precision = matched.precision;
    }
  }

  const updated = await db.newsIncident.update({
    where: { id: input.incidentId },
    data: updateData,
    include: {
      linked_sources: true,
      reviewed_by: {
        select: { id: true, full_name: true, email: true },
      },
      location_confirmed_by: {
        select: { id: true, full_name: true, email: true },
      },
    },
  });

  await logAdminAction(admin.id, "GEOCODE_INCIDENT_LOCATION", "NEWS_INCIDENT", input.incidentId, {
    status: geocodeResult.status,
    query: geocodeResult.normalizedQuery,
    candidatesCount: geocodeResult.candidates.length,
    failureReason: geocodeResult.failureReason,
  });

  return updated;
}

// 7. Stage 2: Confirm Incident Location (Candidate selection or controlled manual correction)
export async function executeConfirmIncidentLocation(
  adminId: string,
  input: ConfirmIncidentLocationInput,
) {
  const admin = await verifyAdminOrGov(adminId);

  const incident = await db.newsIncident.findUnique({
    where: { id: input.incidentId },
  });
  if (!incident) {
    throw new Error(`Incident #${input.incidentId} not found.`);
  }

  const updateData: any = {
    geocoding_status: "CONFIRMED",
    location_confirmed_at: new Date(),
    location_confirmed_by_id: admin.id,
    location_failure_reason: null,
  };

  if (input.notes) {
    updateData.review_notes = input.notes.trim();
  }

  // Branch A: Confirming a candidate returned by geocoder
  if (input.candidatePlaceId) {
    const candidates = Array.isArray(incident.geocoding_candidates)
      ? (incident.geocoding_candidates as unknown as GeocodedLocationCandidate[])
      : [];
    const candidate = candidates.find((c) => c.placeId === input.candidatePlaceId);

    if (!candidate) {
      throw new Error(`Candidate with placeId '${input.candidatePlaceId}' not found on incident.`);
    }

    const coordCheck = validateIndiaCoordinates(candidate.lat, candidate.lng);
    if (!coordCheck.isValid) {
      throw new Error(coordCheck.error || "Candidate coordinates invalid.");
    }

    updateData.latitude = candidate.lat;
    updateData.longitude = candidate.lng;
    updateData.geocoding_place_id = candidate.placeId;
    updateData.geocoding_label = candidate.displayName;
    updateData.geocoding_bbox = candidate.bbox || [];
    updateData.geocoding_uncertainty_source = candidate.bbox ? "BOUNDING_BOX" : "CENTROID";

    // Preserve supported precision: if article evidence only supported CITY, prevent labeling as exact street
    if (incident.location_precision === "CITY" && candidate.precision === "LOCALITY") {
      updateData.location_precision = "CITY";
    } else {
      updateData.location_precision = candidate.precision || incident.location_precision;
    }
  } else if (input.customCoordinates) {
    // Branch B: Controlled manual coordinate placement
    const { lat, lng, precision, reason, evidence } = input.customCoordinates;

    if (!reason || reason.trim().length < 5) {
      throw new Error(
        "Manual coordinate confirmation requires a detailed reason (minimum 5 characters).",
      );
    }
    if (!evidence || evidence.trim().length < 5) {
      throw new Error("Manual coordinate confirmation requires documented location evidence.");
    }

    const coordCheck = validateIndiaCoordinates(lat, lng);
    if (!coordCheck.isValid) {
      throw new Error(coordCheck.error || "Manual coordinates invalid.");
    }

    // Manual pin placement rule: prevent locality centroid from being falsely labeled as exact scene
    if (precision === "UNKNOWN") {
      throw new Error("Precision must be specified for manual location confirmation.");
    }

    updateData.latitude = lat;
    updateData.longitude = lng;
    updateData.location_precision = precision;
    updateData.geocoding_provider = "MANUAL_ADMIN_CONFIRMATION";
    updateData.geocoding_label = `Manually Confirmed [${lat.toFixed(4)}, ${lng.toFixed(4)}]`;
    updateData.geocoding_uncertainty_source = "MANUAL_EVIDENCE";
    updateData.location_correction_reason = `${reason} (Evidence: ${evidence})`;
    updateData.geocoding_bbox = [];
  } else {
    // Confirm existing matched candidate
    if (typeof incident.latitude !== "number" || typeof incident.longitude !== "number") {
      throw new Error("Cannot confirm location: no valid coordinates present on incident record.");
    }
  }

  const updated = await db.newsIncident.update({
    where: { id: input.incidentId },
    data: updateData,
    include: {
      linked_sources: true,
      reviewed_by: {
        select: { id: true, full_name: true, email: true },
      },
      location_confirmed_by: {
        select: { id: true, full_name: true, email: true },
      },
    },
  });

  await logAdminAction(admin.id, "CONFIRM_INCIDENT_LOCATION", "NEWS_INCIDENT", input.incidentId, {
    confirmedLat: updated.latitude,
    confirmedLng: updated.longitude,
    precision: updated.location_precision,
    isManual: Boolean(input.customCoordinates),
    notes: input.notes,
  });

  invalidateRouteCache();

  return updated;
}

// 8. Stage 2: Reject Geocoding Match / Mark Failed
export async function executeRejectIncidentLocation(
  adminId: string,
  input: RejectIncidentLocationInput,
) {
  const admin = await verifyAdminOrGov(adminId);

  const updated = await db.newsIncident.update({
    where: { id: input.incidentId },
    data: {
      geocoding_status: "FAILED",
      latitude: null,
      longitude: null,
      geocoding_bbox: [],
      location_confirmed_at: null,
      location_confirmed_by_id: null,
      location_failure_reason: input.reason || "Administrator rejected candidate match.",
      review_notes: input.notes || undefined,
    },
    include: {
      linked_sources: true,
      reviewed_by: {
        select: { id: true, full_name: true, email: true },
      },
      location_confirmed_by: {
        select: { id: true, full_name: true, email: true },
      },
    },
  });

  await logAdminAction(
    admin.id,
    "REJECT_INCIDENT_LOCATION_MATCH",
    "NEWS_INCIDENT",
    input.incidentId,
    {
      reason: input.reason,
      notes: input.notes,
    },
  );

  invalidateRouteCache();

  return updated;
}

// 9. Stage 2: Map Data Service - Return Eligible, Confirmed Incidents
export async function executeGetReportedIncidentsForMap(params?: {
  bounds?: [number, number, number, number]; // [minLat, minLng, maxLat, maxLng]
  category?: string;
  maxAgeDays?: number;
  limit?: number;
}): Promise<ReportedIncidentMapItem[]> {
  // Only records approved for publication AND geographically confirmed
  const where: any = {
    review_status: "APPROVED",
    geocoding_status: "CONFIRMED",
    latitude: { not: null },
    longitude: { not: null },
  };

  if (params?.category && params.category !== "ALL") {
    where.category = params.category;
  }

  if (params?.maxAgeDays && params.maxAgeDays > 0) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - params.maxAgeDays);
    where.OR = [
      { incident_date_start: { gte: cutoff } },
      { article_published_at: { gte: cutoff } },
    ];
  }

  // Geographic bounds filter
  if (Array.isArray(params?.bounds) && params.bounds.length === 4) {
    const [minLat, minLng, maxLat, maxLng] = params.bounds;
    if (!isNaN(minLat) && !isNaN(minLng) && !isNaN(maxLat) && !isNaN(maxLng)) {
      where.latitude = { gte: minLat, lte: maxLat };
      where.longitude = { gte: minLng, lte: maxLng };
    }
  }

  const rawIncidents = await db.newsIncident.findMany({
    where,
    orderBy: { article_published_at: "desc" },
    take: Math.min(params?.limit || 100, 300),
    select: {
      id: true,
      category: true,
      summary: true,
      locality: true,
      city: true,
      district: true,
      state: true,
      location_wording: true,
      location_precision: true,
      latitude: true,
      longitude: true,
      geocoding_bbox: true,
      incident_date_start: true,
      incident_date_end: true,
      incident_date_inferred: true,
      article_published_at: true,
      primary_source_name: true,
      primary_source_url: true,
      geocoding_label: true,
    },
  });

  // Map to minimal, privacy-compliant public payload
  return rawIncidents
    .filter((inc: any) => !isKnownSyntheticOrTestUrl(inc.primary_source_url))
    .map((inc: any) => {
      const displayLocation =
        [inc.locality, inc.city, inc.state].filter(Boolean).join(", ") ||
        inc.location_wording ||
        "Location in India";

      let bbox: [number, number, number, number] | undefined = undefined;
      if (Array.isArray(inc.geocoding_bbox) && inc.geocoding_bbox.length === 4) {
        bbox = inc.geocoding_bbox as [number, number, number, number];
      }

      const precisionLabel =
        inc.location_precision === "LOCALITY"
          ? "Reported incident — approximate locality."
          : inc.location_precision === "CITY"
            ? "Reported incident — city-wide advisory (approximate centroid)."
            : "Reported incident — regional notification.";

      return {
        id: inc.id,
        category: inc.category,
        categoryLabel: formatCategoryLabel(inc.category),
        summary: inc.summary,
        displayLocation,
        locality: inc.locality,
        city: inc.city,
        district: inc.district,
        state: inc.state,
        precision: inc.location_precision,
        lat: inc.latitude,
        lng: inc.longitude,
        bbox,
        incidentDateStart: inc.incident_date_start ? inc.incident_date_start.toISOString() : null,
        incidentDateEnd: inc.incident_date_end ? inc.incident_date_end.toISOString() : null,
        incidentDateInferred: inc.incident_date_inferred,
        articlePublishedAt: inc.article_published_at
          ? inc.article_published_at.toISOString()
          : new Date().toISOString(),
        primarySourceName: inc.primary_source_name,
        primarySourceUrl: inc.primary_source_url,
        reviewStatus: "APPROVED",
        geocodingStatus: "CONFIRMED",
        verificationNotice: `${precisionLabel} Reviewed for publication; location confirmed to ${inc.location_precision.toLowerCase()} level. Does not constitute a judicial conviction.`,
      };
    });
}

function formatCategoryLabel(category: string): string {
  switch (category) {
    case "SEXUAL_ASSAULT":
      return "Sexual Assault";
    case "HARASSMENT_STALKING":
      return "Harassment & Stalking";
    case "DOMESTIC_DOWRY":
      return "Domestic & Dowry Violence";
    case "KIDNAPPING_TRAFFICKING":
      return "Kidnapping & Trafficking";
    case "HOMICIDE_VIOLENCE":
      return "Homicide & Physical Violence";
    case "CYBER_HARASSMENT":
      return "Cyberstalking & Online Abuse";
    default:
      return "Safety Incident";
  }
}

// 10. Stage 4: Get ML Shadow Metrics & Model Status
export async function executeGetAdminMLShadowMetrics(adminId: string) {
  await verifyAdminOrGov(adminId);
  const { getExtractionExecutionMode, getShadowModeSummary, getShadowComparisons } =
    await import("./ml-incident-extractor.service.ts");
  const { defaultNewsClassifier } = await import("./ml-news-classifier.service.ts");

  let offlineMetrics = null;
  try {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const metricsPath = path.join(
      process.cwd(),
      "backend",
      "ml",
      "models",
      "news_classification_metrics.json",
    );
    if (fs.existsSync(metricsPath)) {
      offlineMetrics = JSON.parse(fs.readFileSync(metricsPath, "utf-8"));
    }
  } catch {
    // ignore
  }

  const fs = await import("node:fs");
  const path = await import("node:path");
  const hasJoblib = fs.existsSync(
    path.join(process.cwd(), "backend", "ml", "models", "news_relevance_model.joblib"),
  );

  return {
    mode: getExtractionExecutionMode(),
    modelVersion: hasJoblib
      ? offlineMetrics?.modelVersion || "v2.0.0-sklearn-calibrated"
      : defaultNewsClassifier.version,
    isGenuineMl: hasJoblib,
    shadowSummary: getShadowModeSummary(),
    recentShadowComparisons: getShadowComparisons().slice(-20),
    offlineMetrics,
  };
}

// 11. Stage 4: News Annotation Queue for Administrators
export async function executeGetAdminNewsAnnotationQueue(
  adminId: string,
  options?: { filterStatus?: "ALL" | "ANNOTATED" | "PENDING"; limit?: number; offset?: number },
) {
  await verifyAdminOrGov(adminId);
  const { getNewsAnnotationQueue } = await import("./news-annotation.server.ts");
  return getNewsAnnotationQueue(options);
}

// 12. Stage 4: Submit News Article Human Annotation
export async function executeSubmitNewsArticleAnnotation(
  adminId: string,
  input: {
    articleId: string;
    relevance: any;
    categories: any[];
    reviewerNotes?: string;
    incidentEntityId?: string;
  },
) {
  const admin = await verifyAdminOrGov(adminId);
  const { recordHumanAnnotation } = await import("./news-annotation.server.ts");
  const result = await recordHumanAnnotation(adminId, input);
  await logAdminAction(admin.id, "NEWS_ARTICLE_ANNOTATED", "SAFETY_NEWS_ARTICLE", input.articleId, {
    relevance: input.relevance,
    categories: input.categories,
  });
  return result;
}

// 13. Stage 4: Trigger News Classifier Retraining from Reviewed Data
export async function executeTriggerNewsClassifierRetrain(adminId: string) {
  await verifyAdminOrGov(adminId);
  const { exportSafetyNewsDatasetFromDatabase } = await import("./ml-dataset-export.service.ts");
  const { execFile } = await import("node:child_process");
  const { promisify } = await import("node:util");
  const execFileAsync = promisify(execFile);
  const fs = await import("node:fs");
  const path = await import("node:path");

  // Step 1: Export current human-annotated and reviewed dataset
  const { manifest } = await exportSafetyNewsDatasetFromDatabase();

  // Step 2: Resolve Python executable in .venv or system
  const rootDir = process.cwd();
  let pythonBin = "python3";
  const venvPython = path.join(rootDir, ".venv", "bin", "python");
  if (fs.existsSync(venvPython)) {
    pythonBin = venvPython;
  }

  const trainScript = path.join(rootDir, "backend", "ml", "news_classifier", "train_classifier.py");

  // Step 3: Run scikit-learn training script
  const { stdout, stderr } = await execFileAsync(pythonBin, [trainScript], {
    timeout: 60000,
    cwd: rootDir,
  });

  // Step 4: Load freshly computed metrics
  const metricsPath = path.join(
    rootDir,
    "backend",
    "ml",
    "models",
    "news_classification_metrics.json",
  );
  let metrics = null;
  if (fs.existsSync(metricsPath)) {
    metrics = JSON.parse(fs.readFileSync(metricsPath, "utf-8"));
  }

  // Record audit log
  await logAdminAction(adminId, "NEWS_CLASSIFIER_RETRAINED", "ML_MODEL", undefined, {
    datasetManifest: manifest,
    macroF1: metrics?.metrics?.relevanceClassification?.macroF1,
    accuracy: metrics?.metrics?.relevanceClassification?.accuracy,
    modelVersion: metrics?.modelVersion,
  });

  return {
    success: true,
    manifest,
    metrics,
    stdout,
  };
}

/**
 * Validates the primary source URL of an incident against publisher availability,
 * anti-bot / soft-404 patterns, SSRF policies, and claim corroboration.
 * Automatically quarantines confirmed broken or synthetic fixtures.
 */
export async function executeVerifyIncidentEvidence(adminId: string, incidentId: string) {
  const admin = await verifyAdminOrGov(adminId);

  const existing = await db.newsIncident.findUnique({
    where: { id: incidentId },
    include: { linked_sources: true },
  });
  if (!existing) {
    throw new Error(`Incident #${incidentId} not found.`);
  }

  // Validate primary source URL
  const validationResult = await validateArticleEvidenceUrl(existing.primary_source_url, {
    title: existing.summary,
    summary: existing.summary,
    locality: existing.locality,
    city: existing.city,
    category: existing.category,
  });

  let autoQuarantined = false;
  let updatedRecord = existing;

  // Auto-quarantine if broken link, soft 404, or invalid URL
  if (
    validationResult.status === "BROKEN_LINK_404" ||
    validationResult.status === "SOFT_404" ||
    validationResult.status === "INVALID_URL"
  ) {
    const rejectionReason = `QUARANTINED_${validationResult.status}`;
    const notes = `Evidence validation failed (${validationResult.status}): ${validationResult.reason}. Preserved in audit trail; removed from public news and maps.`;

    updatedRecord = await db.newsIncident.update({
      where: { id: incidentId },
      data: {
        review_status: "REJECTED",
        rejection_reason: rejectionReason,
        review_notes: notes,
        is_manually_edited: true,
        reviewed_by_id: admin.id,
        reviewed_at: new Date(),
      },
      include: { linked_sources: true },
    });

    await logAdminAction(admin.id, "AUTO_QUARANTINE_BROKEN_EVIDENCE", "NEWS_INCIDENT", incidentId, {
      url: existing.primary_source_url,
      validationStatus: validationResult.status,
      reason: validationResult.reason,
    });

    invalidateRouteCache();
    autoQuarantined = true;
  } else {
    await logAdminAction(admin.id, "VERIFY_NEWS_INCIDENT_EVIDENCE", "NEWS_INCIDENT", incidentId, {
      url: existing.primary_source_url,
      validationStatus: validationResult.status,
    });
  }

  return {
    success: true,
    autoQuarantined,
    validation: validationResult,
    incident: updatedRecord,
  };
}
