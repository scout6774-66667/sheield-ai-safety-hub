import { createServerFn } from "@tanstack/react-start";
import type {
  ReviewIncidentInput,
  UpdateIncidentInput,
  LinkArticleInput,
  GeocodeIncidentInput,
  ConfirmIncidentLocationInput,
  RejectIncidentLocationInput,
  ReportedIncidentMapItem,
} from "./incident-extraction-types.ts";

export const getAdminNewsIncidents = createServerFn({ method: "POST" })
  .validator(
    (d: {
      status?: string;
      geocodingStatus?: string;
      category?: string;
      search?: string;
      page?: number;
      pageSize?: number;
    }) => d,
  )
  .handler(async ({ data }) => {
    const { getCurrentUser } = await import("./auth.server.ts");
    const { executeGetAdminNewsIncidents } = await import("./news-incident-admin-impl.server.ts");
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeGetAdminNewsIncidents(auth.user.id, data);
  });

export const reviewNewsIncident = createServerFn({ method: "POST" })
  .validator((d: ReviewIncidentInput) => d)
  .handler(async ({ data }) => {
    const { getCurrentUser } = await import("./auth.server.ts");
    const { executeReviewNewsIncident } = await import("./news-incident-admin-impl.server.ts");
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeReviewNewsIncident(auth.user.id, data);
  });

export const updateNewsIncident = createServerFn({ method: "POST" })
  .validator((d: UpdateIncidentInput) => d)
  .handler(async ({ data }) => {
    const { getCurrentUser } = await import("./auth.server.ts");
    const { executeUpdateNewsIncident } = await import("./news-incident-admin-impl.server.ts");
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeUpdateNewsIncident(auth.user.id, data);
  });

export const linkArticleToIncident = createServerFn({ method: "POST" })
  .validator((d: LinkArticleInput) => d)
  .handler(async ({ data }) => {
    const { getCurrentUser } = await import("./auth.server.ts");
    const { executeLinkArticleToIncident } = await import("./news-incident-admin-impl.server.ts");
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeLinkArticleToIncident(auth.user.id, data);
  });

export const triggerIncidentSync = createServerFn({ method: "POST" }).handler(async () => {
  const { getCurrentUser } = await import("./auth.server.ts");
  const { executeTriggerIncidentSync } = await import("./news-incident-admin-impl.server.ts");
  const auth = await getCurrentUser();
  if (!auth.user) throw new Error("Unauthorized");
  return executeTriggerIncidentSync(auth.user.id);
});

// Stage 2: Geocode Incident Location
export const geocodeNewsIncident = createServerFn({ method: "POST" })
  .validator((d: GeocodeIncidentInput) => d)
  .handler(async ({ data }) => {
    const { getCurrentUser } = await import("./auth.server.ts");
    const { executeGeocodeIncident } = await import("./news-incident-admin-impl.server.ts");
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeGeocodeIncident(auth.user.id, data);
  });

// Stage 2: Confirm Location (Candidate or manual)
export const confirmNewsIncidentLocation = createServerFn({ method: "POST" })
  .validator((d: ConfirmIncidentLocationInput) => d)
  .handler(async ({ data }) => {
    const { getCurrentUser } = await import("./auth.server.ts");
    const { executeConfirmIncidentLocation } = await import("./news-incident-admin-impl.server.ts");
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeConfirmIncidentLocation(auth.user.id, data);
  });

// Stage 2: Reject Location Match
export const rejectNewsIncidentLocation = createServerFn({ method: "POST" })
  .validator((d: RejectIncidentLocationInput) => d)
  .handler(async ({ data }) => {
    const { getCurrentUser } = await import("./auth.server.ts");
    const { executeRejectIncidentLocation } = await import("./news-incident-admin-impl.server.ts");
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeRejectIncidentLocation(auth.user.id, data);
  });

// Stage 2: Public Map Endpoint for Confirmed Safety News Incidents
export const getReportedIncidentsForMap = createServerFn({ method: "POST" })
  .validator(
    (d: {
      bounds?: [number, number, number, number];
      category?: string;
      maxAgeDays?: number;
      limit?: number;
    }) => d,
  )
  .handler(async ({ data }): Promise<ReportedIncidentMapItem[]> => {
    const { executeGetReportedIncidentsForMap } =
      await import("./news-incident-admin-impl.server.ts");
    return executeGetReportedIncidentsForMap(data);
  });

// Stage 4: Get ML Shadow Metrics & Pipeline Status
export const getAdminMLShadowMetrics = createServerFn({ method: "POST" }).handler(async () => {
  const { getCurrentUser } = await import("./auth.server.ts");
  const { executeGetAdminMLShadowMetrics } = await import("./news-incident-admin-impl.server.ts");
  const auth = await getCurrentUser();
  if (!auth.user) throw new Error("Unauthorized");
  return executeGetAdminMLShadowMetrics(auth.user.id);
});
