import { createServerFn } from "@tanstack/react-start";
import type { EmergencyResponseStatus } from "./admin-types.ts";

async function requireAuthAdmin() {
  const { getCurrentAdminUser } = await import("./admin-impl.server.ts");
  const auth = await getCurrentAdminUser();
  if (!auth.user) throw new Error("Unauthorized: Valid administrator session required.");
  return auth.user;
}

export const getAdminUserDetail = createServerFn({ method: "POST" })
  .validator((d: { userId: string }) => d)
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeGetUserDetail } = await import("./admin-operations-impl.server.ts");
    return executeGetUserDetail(admin.id, data.userId);
  });

export const manageAdminUserAccount = createServerFn({ method: "POST" })
  .validator(
    (d: {
      targetUserId: string;
      action: "VERIFY" | "UNVERIFY" | "SUSPEND" | "ACTIVATE" | "REVOKE_SESSIONS";
      reason?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeManageUserAccount } = await import("./admin-operations-impl.server.ts");
    return executeManageUserAccount(admin.id, data);
  });

export const getEmergencyOperations = createServerFn({ method: "POST" })
  .validator((d?: { status?: string; responseStatus?: string; search?: string }) => d || {})
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeGetEmergencyOperations } = await import("./admin-operations-impl.server.ts");
    return executeGetEmergencyOperations(admin.id, data);
  });

export const updateEmergencyAlert = createServerFn({ method: "POST" })
  .validator(
    (d: {
      alertId: string;
      responseStatus?: EmergencyResponseStatus;
      sosStatus?: "ACTIVE" | "ESCALATED" | "RESOLVED" | "CANCELLED";
      assignedOperatorId?: string | null;
      note?: string;
      escalationReason?: string;
      resolutionNotes?: string;
      retryNotification?: boolean;
    }) => d,
  )
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeUpdateEmergencyAlert } = await import("./admin-operations-impl.server.ts");
    return executeUpdateEmergencyAlert(admin.id, data);
  });

export const moderateCitizenReport = createServerFn({ method: "POST" })
  .validator(
    (d: {
      reportId: string;
      status: "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "RESOLVED" | "REJECTED";
      notes?: string;
      clarificationRequest?: string;
      flagSpam?: boolean;
      category?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeModerateCitizenReport } = await import("./admin-operations-impl.server.ts");
    return executeModerateCitizenReport(admin.id, data);
  });

export const getCommunityAdminData = createServerFn({ method: "GET" }).handler(async () => {
  const admin = await requireAuthAdmin();
  const { executeGetCommunityAdminData } = await import("./admin-operations-impl.server.ts");
  return executeGetCommunityAdminData(admin.id);
});

export const moderateCommunityMember = createServerFn({ method: "POST" })
  .validator(
    (d: {
      profileId: string;
      status: "APPROVED" | "REJECTED" | "SUSPENDED" | "PENDING";
      isModerator?: boolean;
      notes?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeModerateCommunityMember } = await import("./admin-operations-impl.server.ts");
    return executeModerateCommunityMember(admin.id, data);
  });

export const moderateCommunityPost = createServerFn({ method: "POST" })
  .validator(
    (d: {
      postId: string;
      status: "PUBLISHED" | "PENDING_REVIEW" | "REMOVED";
      isPinned?: boolean;
      reason?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeModerateCommunityPost } = await import("./admin-operations-impl.server.ts");
    return executeModerateCommunityPost(admin.id, data);
  });

export const resolveContentReport = createServerFn({ method: "POST" })
  .validator(
    (d: {
      reportId: string;
      status: "REVIEWED" | "DISMISSED" | "ACTION_TAKEN";
      actionTaken?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeResolveContentReport } = await import("./admin-operations-impl.server.ts");
    return executeResolveContentReport(admin.id, data);
  });

export const getAnalyticsData = createServerFn({ method: "POST" })
  .validator(
    (d?: { startDate?: string; endDate?: string; city?: string; category?: string }) => d || {},
  )
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeGetAnalyticsData } = await import("./admin-operations-impl.server.ts");
    return executeGetAnalyticsData(admin.id, data);
  });

export const getSystemConfigs = createServerFn({ method: "GET" }).handler(async () => {
  const admin = await requireAuthAdmin();
  const { executeGetSystemConfigs } = await import("./admin-operations-impl.server.ts");
  return executeGetSystemConfigs(admin.id);
});

export const upsertSystemConfig = createServerFn({ method: "POST" })
  .validator(
    (d: {
      key: string;
      category: string;
      value: any;
      description?: string;
      isSensitive?: boolean;
    }) => d,
  )
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeUpsertSystemConfig } = await import("./admin-operations-impl.server.ts");
    return executeUpsertSystemConfig(admin.id, data);
  });

export const getSecurityCenterData = createServerFn({ method: "GET" }).handler(async () => {
  const admin = await requireAuthAdmin();
  const { executeGetSecurityCenterData } = await import("./admin-operations-impl.server.ts");
  return executeGetSecurityCenterData(admin.id);
});

export const revokeAdminTargetSession = createServerFn({ method: "POST" })
  .validator((d: { sessionId: string }) => d)
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeRevokeSession } = await import("./admin-operations-impl.server.ts");
    return executeRevokeSession(admin.id, data.sessionId);
  });

export const resolveSecurityEvent = createServerFn({ method: "POST" })
  .validator((d: { eventId: string }) => d)
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeResolveSecurityEvent } = await import("./admin-operations-impl.server.ts");
    return executeResolveSecurityEvent(admin.id, data.eventId);
  });

export const getAdminAuditLogs = createServerFn({ method: "POST" })
  .validator(
    (d?: {
      search?: string;
      action?: string;
      targetType?: string;
      outcome?: string;
      startDate?: string;
      endDate?: string;
      page?: number;
      pageSize?: number;
    }) => d || {},
  )
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeGetAuditLogs } = await import("./admin-operations-impl.server.ts");
    return executeGetAuditLogs(admin.id, data);
  });

export const globalAdminSearch = createServerFn({ method: "POST" })
  .validator((d: { query: string }) => d)
  .handler(async ({ data }) => {
    const admin = await requireAuthAdmin();
    const { executeGlobalAdminSearch } = await import("./admin-operations-impl.server.ts");
    return executeGlobalAdminSearch(admin.id, data.query);
  });
