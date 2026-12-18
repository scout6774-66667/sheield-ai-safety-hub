import { getCookie, setCookie } from "@tanstack/react-start/server";
import { prisma } from "./db.ts";
import {
  getModelEvaluationMetrics,
  getDatasetsCatalog,
  triggerModelRetraining,
} from "./ml-service.server.ts";
import {
  ADMIN_COOKIE_NAME,
  getAdminSessionCookieOptions,
  signAdminJWT,
  verifyAdminJWT,
  comparePassword,
} from "./auth.server.ts";
import { enforceSharedRateLimit } from "./rate-limit.server.ts";
import {
  type AdminPermission,
  ALL_ASSIGNABLE_ROLES,
  hasAdminPermission,
  isAdminPortalRole,
} from "./admin-rbac.ts";
import type { DateRangeFilter } from "./admin-types.ts";

export async function recordSecurityEvent(input: {
  eventType: string;
  severity?: "INFO" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  userId?: string | null;
  email?: string | null;
  ipAddress?: string | null;
  details?: any;
}) {
  try {
    await prisma.securityEvent.create({
      data: {
        event_type: input.eventType,
        severity: input.severity || "INFO",
        user_id: input.userId || null,
        email: input.email || null,
        ip_address: input.ipAddress || null,
        details_json: input.details || null,
      },
    });
  } catch (err) {
    console.warn("Notice: Failed to write SecurityEvent:", err);
  }
}

export async function getCurrentAdminUser() {
  const token = getCookie(ADMIN_COOKIE_NAME);
  if (!token) {
    return { user: null };
  }

  const payload = await verifyAdminJWT(token);
  if (!payload || !payload.userId || payload.userId === "demo-admin-id") {
    return { user: null };
  }

  // In test mode, support isolated test admin principal
  if (
    (process.env.NODE_ENV === "test" || process.env.TEST_MODE === "true") &&
    payload.userId === "test-admin-id"
  ) {
    return {
      user: {
        id: "test-admin-id",
        role: "ADMIN",
        email: "test-admin@sheield.ai",
        fullName: "Test Administrator",
        customPermissions: [] as string[],
      },
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        membership: true,
        is_suspended: true,
        admin_permissions: true,
      },
    });

    if (!user || user.is_suspended) {
      setCookie(ADMIN_COOKIE_NAME, "", getAdminSessionCookieOptions(0));
      return { user: null };
    }

    if (!isAdminPortalRole(user.role)) {
      setCookie(ADMIN_COOKIE_NAME, "", getAdminSessionCookieOptions(0));
      return { user: null };
    }

    const customPermissions = Array.isArray(user.admin_permissions)
      ? (user.admin_permissions as string[])
      : [];

    return {
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        membership: user.membership,
        customPermissions,
      },
    };
  } catch (err) {
    console.warn("Database error during admin user session verification:", err);
    return { user: null };
  }
}

export async function executeAdminLogin(input: { email: string; password: string }) {
  const email = input.email?.toLowerCase().trim();
  const password = input.password;

  if (!email || !password) {
    return { error: "Invalid administrator credentials." };
  }

  try {
    await enforceSharedRateLimit(email, {
      windowMs: 15 * 60 * 1000,
      maxRequests: 5,
      keyPrefix: "admin_login",
    });
  } catch {
    await recordSecurityEvent({
      eventType: "RATE_LIMIT",
      severity: "HIGH",
      email,
      details: { context: "admin_login" },
    });
    return {
      error:
        "Too many failed administrator login attempts. Please wait 15 minutes before retrying.",
    };
  }

  let user: any = null;
  try {
    user = await prisma.user.findUnique({
      where: { email },
    });
  } catch (dbErr: any) {
    console.error(
      "Database connection failure during admin authentication:",
      dbErr?.message || dbErr,
    );
    return {
      error: "Database service temporarily unavailable. Please try again shortly.",
    };
  }

  if (!user || !user.password_hash || !isAdminPortalRole(user.role)) {
    await recordSecurityEvent({
      eventType: "LOGIN_FAILED",
      severity: "MEDIUM",
      email,
      userId: user?.id || null,
      details: { reason: "Invalid credentials or insufficient role", target: "admin_portal" },
    });
    return { error: "Invalid administrator credentials." };
  }

  if (user.is_suspended) {
    await recordSecurityEvent({
      eventType: "SUSPICIOUS_ACCESS",
      severity: "HIGH",
      email,
      userId: user.id,
      details: { reason: "Suspended admin attempted login" },
    });
    return { error: "This administrator account has been suspended." };
  }

  const isMatch = await comparePassword(password, user.password_hash);
  if (!isMatch) {
    await recordSecurityEvent({
      eventType: "LOGIN_FAILED",
      severity: "MEDIUM",
      email,
      userId: user.id,
      details: { reason: "Password mismatch", target: "admin_portal" },
    });
    return { error: "Invalid administrator credentials." };
  }

  const token = await signAdminJWT({
    userId: user.id,
    email: user.email || undefined,
    role: user.role,
  });

  setCookie(ADMIN_COOKIE_NAME, token, getAdminSessionCookieOptions(12 * 60 * 60));

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { last_login_at: new Date() },
    });
    await prisma.loginHistory.create({
      data: {
        user_id: user.id,
        device: "Admin Console",
        browser: "Web Session",
        location: "Institutional Portal",
      },
    });
  } catch {
    // Non-critical login metadata update
  }

  try {
    await logAdminAction(
      user.id,
      "ADMIN_LOGIN",
      "ADMIN_SESSION",
      user.id,
      { email: user.email, role: user.role },
      user.role,
    );
  } catch (logErr) {
    console.warn("Notice: Failed to write admin login audit log:", logErr);
  }

  return {
    success: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    },
  };
}

export async function executeAdminLogout() {
  const token = getCookie(ADMIN_COOKIE_NAME);
  if (token) {
    try {
      const payload = await verifyAdminJWT(token);
      if (payload?.userId) {
        await logAdminAction(
          payload.userId,
          "ADMIN_LOGOUT",
          "ADMIN_SESSION",
          payload.userId,
          undefined,
          payload.role,
        );
      }
    } catch {
      // ignore
    }
  }

  setCookie(ADMIN_COOKIE_NAME, "", getAdminSessionCookieOptions(0));
  return { success: true };
}

export async function verifyAdminOrGov(userId: string) {
  if (!userId || userId === "demo-admin-id") {
    throw new Error("Unauthorized: Valid authenticated administrator session required.");
  }

  if (
    (process.env.NODE_ENV === "test" || process.env.TEST_MODE === "true") &&
    userId === "test-admin-id"
  ) {
    return {
      id: "test-admin-id",
      role: "ADMIN",
      email: "test-admin@sheield.ai",
      full_name: "Test Administrator",
      admin_permissions: [] as string[],
    };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      email: true,
      full_name: true,
      is_suspended: true,
      admin_permissions: true,
    },
  });

  if (!user) throw new Error("Unauthorized: User record not found.");
  if (user.is_suspended) throw new Error("Forbidden: Administrator account is suspended.");
  if (!isAdminPortalRole(user.role)) {
    throw new Error("Forbidden: Requires ADMIN or GOVERNMENT privilege.");
  }

  return {
    ...user,
    admin_permissions: Array.isArray(user.admin_permissions)
      ? (user.admin_permissions as string[])
      : [],
  };
}

export async function verifyAdminOnly(userId: string) {
  const admin = await verifyAdminOrGov(userId);
  if (admin.role !== "ADMIN" && admin.role !== "SUPER_ADMIN") {
    throw new Error("Forbidden: This action requires full ADMIN or SUPER_ADMIN privilege.");
  }
  return admin;
}

export async function verifyAdminPermission(userId: string, permission: AdminPermission) {
  const admin = await verifyAdminOrGov(userId);
  if (!hasAdminPermission(admin.role, permission, admin.admin_permissions)) {
    await recordSecurityEvent({
      eventType: "SUSPICIOUS_ACCESS",
      severity: "MEDIUM",
      userId: admin.id,
      email: admin.email,
      details: { missingPermission: permission, role: admin.role },
    });
    throw new Error(`Forbidden: Missing required permission (${permission}).`);
  }
  return admin;
}

export async function logAdminAction(
  adminUserId: string,
  action: string,
  targetType: string,
  targetId?: string,
  details?: any,
  actorRole?: string,
  outcome: "SUCCESS" | "FAILURE" | "DENIED" = "SUCCESS",
) {
  return prisma.adminAuditLog.create({
    data: {
      admin_user_id: adminUserId,
      actor_role: actorRole || null,
      action,
      target_type: targetType,
      target_id: targetId || null,
      outcome,
      details_json: details || null,
    },
  });
}

function resolveDateRange(
  preset: DateRangeFilter = "7d",
  customStart?: string,
  customEnd?: string,
): { start: Date; end: Date; days: number } {
  const end = customEnd ? new Date(customEnd) : new Date();
  if (Number.isNaN(end.getTime())) {
    const now = new Date();
    return { start: new Date(now.getTime() - 7 * 86400000), end: now, days: 7 };
  }
  let start: Date;
  if (preset === "24h") {
    start = new Date(end.getTime() - 24 * 60 * 60 * 1000);
  } else if (preset === "30d") {
    start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (preset === "custom" && customStart) {
    start = new Date(customStart);
    if (Number.isNaN(start.getTime()) || start > end) {
      start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
    }
  } else {
    start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  const days = Math.max(1, Math.min(90, Math.ceil((end.getTime() - start.getTime()) / 86400000)));
  return { start, end, days };
}

function computeDelta(current: number, previous: number) {
  if (previous === 0 && current === 0) {
    return { current, previous, deltaPercent: null };
  }
  if (previous === 0) {
    return { current, previous, deltaPercent: 100 };
  }
  return {
    current,
    previous,
    deltaPercent: Math.round(((current - previous) / previous) * 100),
  };
}

// 1. Overview Stats, Operational Analytics, Live SOS & Service Health
export async function executeGetAdminOverview(
  adminId: string,
  rangeInput?: { preset?: DateRangeFilter; startDate?: string; endDate?: string },
) {
  await verifyAdminPermission(adminId, "overview:read");

  const preset = rangeInput?.preset || "7d";
  const { start, end, days } = resolveDateRange(preset, rangeInput?.startDate, rangeInput?.endDate);
  const windowMs = Math.max(3600000, end.getTime() - start.getTime());
  const prevStart = new Date(start.getTime() - windowMs);
  const prevEnd = new Date(start.getTime());
  const checkedAtIso = new Date().toISOString();

  const [
    totalUsers,
    verifiedUsers,
    suspendedUsers,
    activeSosAlerts,
    totalSosAlerts,
    citizenReportsReceived,
    reportsAwaitingVerification,
    totalNewsIncidents,
    pendingNewsIncidents,
    activeJourneySessions,
    registeredCommunityMembers,
    pendingCommunityApplications,
    activeAdministrators,
    auditLogs,
    rangeUsers,
    rangeSos,
    rangeReports,
    rangeIncidents,
    rangePosts,
    prevUsersCount,
    prevSosCount,
    prevReportsCount,
    prevIncidentsCount,
    rangeMembersCount,
    prevMembersCount,
    newsCategories,
    newsReviewStatuses,
    reportStatuses,
    resolvedReportsForTiming,
    sosStatusGroups,
    sosDeliveryGroups,
    sosTriggerGroups,
    liveSosRows,
    reportedContentPending,
    totalReportedContent,
    moderationActionsInWindow,
    recentUsers,
    recentReports,
    recentSos,
    recentIncidents,
    recentMlRuns,
    recentSecurity,
    syncState,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { is_verified: true } }),
    prisma.user.count({ where: { is_suspended: true } }),
    prisma.sosAlert.count({ where: { status: { in: ["ACTIVE", "ESCALATED"] } } }),
    prisma.sosAlert.count(),
    prisma.communityReport.count(),
    prisma.communityReport.count({ where: { status: { in: ["PENDING", "UNDER_REVIEW"] } } }),
    prisma.newsIncident.count(),
    prisma.newsIncident.count({ where: { review_status: "PENDING_REVIEW" } }),
    prisma.journey.count({ where: { status: "Active" } }),
    prisma.communityMemberProfile.count({ where: { status: "APPROVED" } }),
    prisma.communityMemberProfile.count({ where: { status: "PENDING" } }),
    prisma.user.count({
      where: {
        role: {
          in: [
            "SUPER_ADMIN",
            "ADMIN",
            "SYSTEM_ADMIN",
            "GOVERNMENT",
            "GOVERNMENT_OFFICIAL",
            "INCIDENT_MODERATOR",
            "EMERGENCY_OPERATOR",
            "DATA_ML_ADMIN",
            "COMMUNITY_MODERATOR",
            "AUDITOR",
          ],
        },
        is_suspended: false,
      },
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { created_at: "desc" },
      take: 15,
      include: { admin_user: { select: { email: true, full_name: true, role: true } } },
    }),
    prisma.user.findMany({
      where: { created_at: { gte: start, lte: end } },
      select: { created_at: true },
    }),
    prisma.sosAlert.findMany({
      where: { created_at: { gte: start, lte: end } },
      select: { created_at: true },
    }),
    prisma.communityReport.findMany({
      where: { created_at: { gte: start, lte: end } },
      select: { created_at: true, location_name: true },
    }),
    prisma.newsIncident.findMany({
      where: { ingested_at: { gte: start, lte: end } },
      select: { ingested_at: true },
    }),
    prisma.communityPost.findMany({
      where: { created_at: { gte: start, lte: end } },
      select: { created_at: true },
    }),
    prisma.user.count({ where: { created_at: { gte: prevStart, lt: prevEnd } } }),
    prisma.sosAlert.count({ where: { created_at: { gte: prevStart, lt: prevEnd } } }),
    prisma.communityReport.count({ where: { created_at: { gte: prevStart, lt: prevEnd } } }),
    prisma.newsIncident.count({ where: { ingested_at: { gte: prevStart, lt: prevEnd } } }),
    prisma.communityMemberProfile.count({ where: { created_at: { gte: start, lte: end } } }),
    prisma.communityMemberProfile.count({ where: { created_at: { gte: prevStart, lt: prevEnd } } }),
    prisma.newsIncident.groupBy({
      by: ["category"],
      _count: { category: true },
    }),
    prisma.newsIncident.groupBy({
      by: ["review_status"],
      _count: { review_status: true },
    }),
    prisma.communityReport.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
    prisma.communityReport.findMany({
      where: { resolved_at: { not: null } },
      select: { created_at: true, resolved_at: true },
      take: 100,
    }),
    prisma.sosAlert.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
    prisma.sosAlert.groupBy({
      by: ["delivery_status"],
      _count: { delivery_status: true },
    }),
    prisma.sosAlert.groupBy({
      by: ["trigger_type"],
      _count: { trigger_type: true },
    }),
    prisma.sosAlert.findMany({
      where: { status: { in: ["ACTIVE", "ESCALATED"] } },
      orderBy: { created_at: "desc" },
      take: 10,
      include: {
        user: {
          select: {
            id: true,
            full_name: true,
            email: true,
            phone: true,
            emergency_contact_name: true,
            emergency_contact_number: true,
          },
        },
      },
    }),
    prisma.communityContentReport.count({ where: { status: "PENDING" } }),
    prisma.communityContentReport.count(),
    prisma.communityMembershipAuditLog.count({ where: { created_at: { gte: start, lte: end } } }),
    prisma.user.findMany({
      orderBy: { created_at: "desc" },
      take: 5,
      select: { id: true, full_name: true, email: true, role: true, created_at: true },
    }),
    prisma.communityReport.findMany({
      orderBy: { created_at: "desc" },
      take: 5,
      select: { id: true, title: true, category: true, status: true, created_at: true },
    }),
    prisma.sosAlert.findMany({
      orderBy: { created_at: "desc" },
      take: 5,
      include: { user: { select: { full_name: true } } },
    }),
    prisma.newsIncident.findMany({
      orderBy: { updated_at: "desc" },
      take: 5,
      select: {
        id: true,
        category: true,
        review_status: true,
        city: true,
        primary_source_name: true,
        updated_at: true,
      },
    }),
    prisma.mLTrainingRun.findMany({
      orderBy: { created_at: "desc" },
      take: 4,
    }),
    prisma.securityEvent.findMany({
      orderBy: { created_at: "desc" },
      take: 5,
    }),
    prisma.safetyNewsSyncState.findUnique({ where: { id: "singleton" } }),
  ]);

  // Resolve assigned operator names for live SOS cases
  const operatorIds = Array.from(
    new Set(liveSosRows.map((s) => s.assigned_operator_id).filter(Boolean) as string[]),
  );
  const operatorUsers =
    operatorIds.length > 0
      ? await prisma.user.findMany({
          where: { id: { in: operatorIds } },
          select: { id: true, full_name: true, email: true },
        })
      : [];
  const operatorNameMap = new Map(
    operatorUsers.map((u) => [u.id, u.full_name || u.email || "Operator"]),
  );

  // Average citizen report review time (minutes)
  const avgCitizenReportReviewMins =
    resolvedReportsForTiming.length > 0
      ? Math.round(
          resolvedReportsForTiming.reduce(
            (sum, r) =>
              sum + Math.max(0, r.resolved_at!.getTime() - r.created_at.getTime()) / 60000,
            0,
          ) / resolvedReportsForTiming.length,
        )
      : null;

  // Build daily or hourly buckets for trend chart
  const bucketMap = new Map<
    string,
    {
      date: string;
      label: string;
      users: number;
      sos: number;
      reports: number;
      incidents: number;
      communityPosts: number;
    }
  >();
  if (preset === "24h") {
    for (let i = 23; i >= 0; i -= 2) {
      const d = new Date(end.getTime() - i * 3600000);
      const key = `${d.toISOString().slice(0, 13)}`;
      bucketMap.set(key, {
        date: d.toISOString(),
        label: `${String(d.getHours()).padStart(2, "0")}:00`,
        users: 0,
        sos: 0,
        reports: 0,
        incidents: 0,
        communityPosts: 0,
      });
    }
  } else {
    const step = days > 14 ? 2 : 1;
    for (let i = days - 1; i >= 0; i -= step) {
      const d = new Date(end.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      bucketMap.set(key, {
        date: key,
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        users: 0,
        sos: 0,
        reports: 0,
        incidents: 0,
        communityPosts: 0,
      });
    }
  }

  const getBucketKey = (dt: Date) => {
    const iso = dt.toISOString();
    if (preset === "24h") {
      const hour = dt.getUTCHours();
      const evenHour = hour - (hour % 2);
      return `${iso.slice(0, 11)}${String(evenHour).padStart(2, "0")}`;
    }
    return iso.slice(0, 10);
  };

  for (const u of rangeUsers) {
    const b = bucketMap.get(getBucketKey(u.created_at));
    if (b) b.users += 1;
  }
  for (const s of rangeSos) {
    const b = bucketMap.get(getBucketKey(s.created_at));
    if (b) b.sos += 1;
  }
  for (const r of rangeReports) {
    const b = bucketMap.get(getBucketKey(r.created_at));
    if (b) b.reports += 1;
  }
  for (const inc of rangeIncidents) {
    const b = bucketMap.get(getBucketKey(inc.ingested_at));
    if (b) b.incidents += 1;
  }
  for (const p of rangePosts) {
    const b = bucketMap.get(getBucketKey(p.created_at));
    if (b) b.communityPosts += 1;
  }

  const geoIncidents = await prisma.newsIncident.groupBy({
    by: ["city"],
    _count: { city: true },
    orderBy: { _count: { city: "desc" } },
    take: 8,
  });
  const geoDistribution = geoIncidents
    .filter((g) => Boolean(g.city))
    .map((g) => ({ location: g.city || "Unspecified", count: g._count.city }));

  // Real 8-service health checks
  const fs = await import("node:fs");
  const path = await import("node:path");
  const mlModelPath = path.join(process.cwd(), "backend", "ml", "models", "metrics.json");
  const mlArtifactExists = fs.existsSync(mlModelPath);
  const jwtValid = Boolean(
    process.env.JWT_SECRET &&
    process.env.JWT_SECRET.length >= 32 &&
    !process.env.JWT_SECRET.includes("your_high_entropy_jwt_secret"),
  );
  const firebaseConfigured = Boolean(
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
    (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL),
  );
  const emailConfigured = Boolean(process.env.RESEND_API_KEY || process.env.SENDGRID_API_KEY);
  const fcmConfigured = Boolean(
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
    (process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY),
  );

  let dbHealthy = true;
  let dbLatencyMs = 0;
  let dbError: string | null = null;
  try {
    const t0 = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    dbLatencyMs = Date.now() - t0;
  } catch (err: any) {
    dbHealthy = false;
    dbError = err?.message || "Database connection check failed";
  }

  const lastCompletedMlRun = recentMlRuns.find((r) => r.status === "COMPLETED");
  const serviceHealth = [
    {
      id: "backend-api",
      name: "Backend API (Nitro / Start)",
      availability: "HEALTHY" as const,
      lastCheckedAt: checkedAtIso,
      lastSuccessAt: checkedAtIso,
      detail: "Server RPC runtime active",
      error: null,
    },
    {
      id: "postgresql",
      name: "PostgreSQL Database",
      availability: dbHealthy ? ("HEALTHY" as const) : ("UNAVAILABLE" as const),
      lastCheckedAt: checkedAtIso,
      lastSuccessAt: dbHealthy ? checkedAtIso : null,
      detail: dbHealthy ? `Connected (${dbLatencyMs} ms query)` : "Connection failed",
      error: dbError,
    },
    {
      id: "auth-service",
      name: "Authentication Service",
      availability: jwtValid ? ("HEALTHY" as const) : ("DEGRADED" as const),
      lastCheckedAt: checkedAtIso,
      lastSuccessAt: auditLogs[0]?.created_at?.toISOString() || checkedAtIso,
      detail: jwtValid
        ? "Isolated user & admin JWT active"
        : "Test/dev JWT fallback or missing secret",
      error: jwtValid ? null : "JWT_SECRET not configured for production",
    },
    {
      id: "firebase",
      name: "Firebase Connectivity",
      availability: firebaseConfigured ? ("HEALTHY" as const) : ("UNAVAILABLE" as const),
      lastCheckedAt: checkedAtIso,
      lastSuccessAt: null,
      detail: firebaseConfigured
        ? "Firebase Admin credentials present"
        : "Admin SDK credentials not configured",
      error: firebaseConfigured ? null : "FIREBASE_SERVICE_ACCOUNT_KEY missing",
    },
    {
      id: "email-provider",
      name: "Email Notification Provider",
      availability: emailConfigured ? ("HEALTHY" as const) : ("UNAVAILABLE" as const),
      lastCheckedAt: checkedAtIso,
      lastSuccessAt: null,
      detail: emailConfigured
        ? "Resend / SendGrid API configured"
        : "Outbound email provider not configured",
      error: emailConfigured ? null : "RESEND_API_KEY / SENDGRID_API_KEY missing",
    },
    {
      id: "fcm-provider",
      name: "Emergency Push Alerts (FCM)",
      availability: fcmConfigured ? ("HEALTHY" as const) : ("UNAVAILABLE" as const),
      lastCheckedAt: checkedAtIso,
      lastSuccessAt: null,
      detail: fcmConfigured
        ? "Firebase Cloud Messaging (Admin SDK) configured"
        : "Firebase Admin credentials not configured for FCM push dispatch",
      error: fcmConfigured
        ? null
        : "FIREBASE_SERVICE_ACCOUNT_KEY or FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY missing",
    },
    {
      id: "ml-inference",
      name: "ML Inference Service",
      availability: mlArtifactExists ? ("HEALTHY" as const) : ("DEGRADED" as const),
      lastCheckedAt: checkedAtIso,
      lastSuccessAt: lastCompletedMlRun?.created_at?.toISOString() || null,
      detail: mlArtifactExists
        ? "Ensemble artifact loaded (XGBoost disabled by governance)"
        : "Model metrics artifact missing; rule-based fallback active",
      error: mlArtifactExists ? null : "metrics.json not found",
    },
    {
      id: "background-worker",
      name: "Background Processing Service",
      availability:
        syncState?.last_status === "ERROR"
          ? ("DEGRADED" as const)
          : syncState
            ? ("HEALTHY" as const)
            : ("UNAVAILABLE" as const),
      lastCheckedAt: checkedAtIso,
      lastSuccessAt: syncState?.last_synced_at?.toISOString() || null,
      detail: syncState
        ? `News ingest status: ${syncState.last_status} (${syncState.articles_ingested} ingested)`
        : "No news sync state recorded yet",
      error: syncState?.last_error || null,
    },
  ];

  // Unified live activity feed with details for inspection
  const recentActivity = [
    ...auditLogs.slice(0, 8).map((a) => ({
      id: `audit-${a.id}`,
      kind: "AUDIT" as const,
      title: a.action.replaceAll("_", " "),
      subtitle: `${a.admin_user?.email || "Administrator"} • ${a.target_type}`,
      actor: a.admin_user?.email || a.admin_user_id,
      targetResource: `${a.target_type}${a.target_id ? ` (${a.target_id})` : ""}`,
      timestamp: a.created_at.toISOString(),
      dataOrigin: "LIVE_DB" as const,
      details: a.details_json,
    })),
    ...recentSos.map((s) => ({
      id: `sos-${s.id}`,
      kind: "SOS" as const,
      title: `SOS ${s.trigger_type} (${s.status})`,
      subtitle: `${s.user?.full_name || "User"} • ${s.location_address || "Location pending"}`,
      actor: s.user?.full_name || "Citizen",
      targetResource: `SOS_ALERT (${s.id})`,
      timestamp: s.created_at.toISOString(),
      severity: s.status === "ACTIVE" ? "CRITICAL" : "INFO",
      dataOrigin: "LIVE_DB" as const,
      details: { responseStatus: s.response_status, deliveryStatus: s.delivery_status },
    })),
    ...recentReports.map((r) => ({
      id: `rep-${r.id}`,
      kind: "REPORT" as const,
      title: r.title,
      subtitle: `Citizen Report • ${r.category} (${r.status})`,
      actor: "Citizen Reporter",
      targetResource: `COMMUNITY_REPORT (${r.id})`,
      timestamp: r.created_at.toISOString(),
      dataOrigin: "LIVE_DB" as const,
      details: { category: r.category, status: r.status },
    })),
    ...recentIncidents.map((inc) => ({
      id: `inc-${inc.id}`,
      kind: "INCIDENT" as const,
      title: `Incident (${inc.category}) — ${inc.review_status}`,
      subtitle: `${inc.city || "India"} • ${inc.primary_source_name}`,
      actor: inc.primary_source_name,
      targetResource: `NEWS_INCIDENT (${inc.id})`,
      timestamp: inc.updated_at.toISOString(),
      dataOrigin: "LIVE_DB" as const,
      details: { reviewStatus: inc.review_status, city: inc.city },
    })),
    ...recentMlRuns.map((run) => ({
      id: `ml-${run.id}`,
      kind: "ML" as const,
      title: `ML Pipeline: ${run.model_name} (${run.status})`,
      subtitle: `${run.model_version} • ${run.algorithm}`,
      actor: run.trained_by_id || "System",
      targetResource: `ML_TRAINING_RUN (${run.id})`,
      timestamp: run.created_at.toISOString(),
      dataOrigin: "LIVE_DB" as const,
      details: run.evaluation_metrics_json,
    })),
    ...recentUsers.map((u) => ({
      id: `usr-${u.id}`,
      kind: "USER" as const,
      title: `Registered: ${u.full_name}`,
      subtitle: `${u.email || "No email"} • Role: ${u.role}`,
      actor: u.email || u.full_name,
      targetResource: `USER (${u.id})`,
      timestamp: u.created_at.toISOString(),
      dataOrigin: "LIVE_DB" as const,
      details: { role: u.role },
    })),
    ...recentSecurity.map((sec) => ({
      id: `sec-${sec.id}`,
      kind: "SECURITY" as const,
      title: sec.event_type.replaceAll("_", " "),
      subtitle: sec.email || sec.ip_address || "Security monitor",
      actor: sec.email || "System Security",
      targetResource: `SECURITY_EVENT (${sec.id})`,
      timestamp: sec.created_at.toISOString(),
      severity: sec.severity,
      dataOrigin: "LIVE_DB" as const,
      details: sec.details_json,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 25);

  const sosStatusMap = sosStatusGroups.reduce(
    (acc, g) => ({ ...acc, [g.status]: g._count.status }),
    {} as Record<string, number>,
  );

  return {
    metrics: {
      totalUsers,
      verifiedUsers,
      suspendedUsers,
      activeSosAlerts,
      totalSosAlerts,
      citizenReportsReceived,
      reportsAwaitingVerification,
      totalNewsIncidents,
      pendingNewsIncidents,
      activeJourneySessions,
      registeredCommunityMembers,
      pendingCommunityApplications,
      activeAdministrators,
      systemStatus: dbHealthy ? ("OPERATIONAL" as const) : ("DEGRADED" as const),
      databaseConnected: dbHealthy,
      trendsComparison: {
        users: computeDelta(rangeUsers.length, prevUsersCount),
        sos: computeDelta(rangeSos.length, prevSosCount),
        citizenReports: computeDelta(rangeReports.length, prevReportsCount),
        newsIncidents: computeDelta(rangeIncidents.length, prevIncidentsCount),
        communityMembers: computeDelta(rangeMembersCount, prevMembersCount),
      },
    },
    trends: Array.from(bucketMap.values()),
    incidentCategories: newsCategories.map((c) => ({
      category: c.category,
      count: c._count.category,
    })),
    incidentVerificationBreakdown: newsReviewStatuses.map((s) => ({
      status: s.review_status,
      count: s._count.review_status,
    })),
    reportStatusBreakdown: reportStatuses.map((r) => ({
      status: r.status,
      count: r._count.status,
    })),
    avgCitizenReportReviewMins,
    sosDeliveryBreakdown: sosDeliveryGroups.map((d) => ({
      status: d.delivery_status,
      count: d._count.delivery_status,
    })),
    sosTriggerBreakdown: sosTriggerGroups.map((t) => ({
      triggerType: t.trigger_type,
      count: t._count.trigger_type,
    })),
    sosActiveVsResolved: {
      active: sosStatusMap.ACTIVE || 0,
      escalated: sosStatusMap.ESCALATED || 0,
      resolved: sosStatusMap.RESOLVED || 0,
      cancelled: sosStatusMap.CANCELLED || 0,
    },
    communityAnalytics: {
      registrationsInWindow: rangeMembersCount,
      newPostsInWindow: rangePosts.length,
      reportedContentPending,
      totalReportedContent,
      moderationActionsInWindow,
    },
    geoDistribution,
    liveEmergencyCases: liveSosRows.map((s) => ({
      id: s.id,
      status: s.status,
      responseStatus: s.response_status || "CREATED",
      triggerType: s.trigger_type,
      latitude: s.latitude,
      longitude: s.longitude,
      locationAddress: s.location_address,
      deliveryStatus: s.delivery_status,
      escalationTier: s.escalation_tier,
      createdAt: s.created_at.toISOString(),
      user: {
        id: s.user.id,
        fullName: s.user.full_name,
        email: s.user.email,
        phone: s.user.phone,
        emergencyContactName: s.user.emergency_contact_name,
        emergencyContactNumber: s.user.emergency_contact_number,
      },
      assignedOperatorName: s.assigned_operator_id
        ? operatorNameMap.get(s.assigned_operator_id) || "Assigned Operator"
        : null,
      operatorNotes: Array.isArray(s.operator_notes) ? s.operator_notes : [],
      escalationHistory: Array.isArray(s.escalation_history) ? s.escalation_history : [],
      contactsNotified: Array.isArray(s.contacts_notified) ? s.contacts_notified : [],
    })),
    serviceHealth,
    recentActivity,
    auditLogs: auditLogs || [],
    dateRange: {
      preset,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    },
  };
}

// 2. User Management (with search, filters, verification, suspension, RBAC)
export async function executeGetAdminUsers(
  adminId: string,
  filters?: { search?: string; role?: string; status?: string },
) {
  await verifyAdminPermission(adminId, "users:read");

  const where: any = {};
  if (filters?.role && filters.role !== "ALL") {
    where.role = filters.role;
  }
  if (filters?.status === "VERIFIED") {
    where.is_verified = true;
  } else if (filters?.status === "UNVERIFIED") {
    where.is_verified = false;
  } else if (filters?.status === "SUSPENDED") {
    where.is_suspended = true;
  } else if (filters?.status === "ACTIVE") {
    where.is_suspended = false;
  }

  if (filters?.search?.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { full_name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
      { address_city: { contains: q, mode: "insensitive" } },
    ];
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { created_at: "desc" },
    select: {
      id: true,
      email: true,
      full_name: true,
      phone: true,
      role: true,
      membership: true,
      safety_score: true,
      is_verified: true,
      is_suspended: true,
      suspended_reason: true,
      suspended_at: true,
      last_login_at: true,
      admin_permissions: true,
      address_city: true,
      address_state: true,
      auth_provider: true,
      created_at: true,
      _count: {
        select: {
          sos_alerts: true,
          reports: true,
          community_reports: true,
          journeys: true,
        },
      },
    },
  });

  return users || [];
}

export async function executeUpdateUserRole(
  adminId: string,
  targetUserId: string,
  newRole: string,
  customPermissions?: string[],
) {
  const admin = await verifyAdminPermission(adminId, "users:roles");

  if (admin.id === targetUserId) {
    await recordSecurityEvent({
      eventType: "ROLE_CHANGE",
      severity: "HIGH",
      userId: admin.id,
      email: admin.email,
      details: {
        blocked: true,
        reason: "Attempted self-role modification",
        attemptedRole: newRole,
      },
    });
    throw new Error("Security Policy: Administrators cannot modify their own role or privileges.");
  }

  const validRoles = ALL_ASSIGNABLE_ROLES.map((r) => r.value) as string[];
  if (!validRoles.includes(newRole)) {
    throw new Error(`Invalid role: ${newRole}`);
  }

  const targetBefore = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { role: true, email: true },
  });
  if (!targetBefore) throw new Error("Target user not found.");

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: {
      role: newRole,
      ...(customPermissions !== undefined ? { admin_permissions: customPermissions } : {}),
    },
  });

  await logAdminAction(
    adminId,
    "UPDATE_USER_ROLE",
    "USER",
    targetUserId,
    {
      previousRole: targetBefore.role,
      newRole,
      customPermissions,
      targetEmail: targetBefore.email,
    },
    admin.role,
  );

  await recordSecurityEvent({
    eventType: "ROLE_CHANGE",
    severity: isAdminPortalRole(newRole) ? "HIGH" : "MEDIUM",
    userId: targetUserId,
    email: targetBefore.email,
    details: { changedBy: admin.email, previousRole: targetBefore.role, newRole },
  });

  return updated;
}

// 3. Incident Moderation
export async function executeGetAdminIncidents(adminId: string, status?: string) {
  await verifyAdminPermission(adminId, "reports:read");

  const where: any = {};
  if (status && status !== "ALL") {
    where.status = status;
  }

  const incidents = await prisma.communityReport.findMany({
    where,
    orderBy: { created_at: "desc" },
    include: {
      user: { select: { id: true, email: true, full_name: true, is_verified: true } },
      verifications: true,
      disputes: true,
      flags: true,
    },
  });

  return incidents || [];
}

export async function executeModerateIncident(
  adminId: string,
  reportId: string,
  status: "VERIFIED" | "RESOLVED" | "REJECTED" | "UNDER_REVIEW",
  notes?: string,
) {
  const admin = await verifyAdminPermission(adminId, "reports:moderate");

  const existing = await prisma.communityReport.findUnique({
    where: { id: reportId },
    select: { moderation_history: true, status: true },
  });
  if (!existing) throw new Error("Citizen report not found.");

  const history = Array.isArray(existing.moderation_history)
    ? [...(existing.moderation_history as any[])]
    : [];
  history.push({
    previousStatus: existing.status,
    newStatus: status,
    reviewerId: admin.id,
    reviewerName: admin.full_name || admin.email,
    notes: notes || null,
    timestamp: new Date().toISOString(),
  });

  const updated = await prisma.communityReport.update({
    where: { id: reportId },
    data: {
      status,
      moderation_notes: notes || undefined,
      moderation_history: history,
      assigned_reviewer_id: admin.id,
      resolved_at: status === "RESOLVED" ? new Date() : undefined,
    },
  });

  await logAdminAction(
    adminId,
    `MODERATE_INCIDENT_${status}`,
    "COMMUNITY_REPORT",
    reportId,
    { notes, previousStatus: existing.status },
    admin.role,
  );
  return updated;
}

// 4. ML & Dataset Admin
export async function executeGetAdminDatasetsAndMetrics(adminId: string) {
  await verifyAdminPermission(adminId, "ml:read");

  const [catalog, mlMetrics, trainingRuns, predictionLogs, datasetRecords] = await Promise.all([
    getDatasetsCatalog(),
    getModelEvaluationMetrics(),
    prisma.mLTrainingRun.findMany({ orderBy: { created_at: "desc" }, take: 20 }),
    prisma.mLPredictionLog.findMany({
      orderBy: { created_at: "desc" },
      take: 30,
      include: { user: { select: { email: true, full_name: true } } },
    }),
    prisma.datasetMetadata.findMany({ orderBy: { created_at: "desc" } }),
  ]);

  let newsClassifierMetrics = null;
  let xgboostAudit = null;
  try {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const newsPath = path.join(
      process.cwd(),
      "backend",
      "ml",
      "models",
      "news_classification_metrics.json",
    );
    if (fs.existsSync(newsPath)) {
      newsClassifierMetrics = JSON.parse(fs.readFileSync(newsPath, "utf-8"));
    }
    const xgbPath = path.join(
      process.cwd(),
      "backend",
      "ml",
      "models",
      "xgboost_audit_report.json",
    );
    if (fs.existsSync(xgbPath)) {
      xgboostAudit = JSON.parse(fs.readFileSync(xgbPath, "utf-8"));
    }
  } catch (err) {
    console.warn("Notice: Failed to load ML metadata files:", err);
  }

  return {
    catalog,
    mlMetrics,
    newsClassifierMetrics,
    xgboostAudit,
    trainingRuns,
    predictionLogs,
    datasetRecords,
  };
}

export async function executeTriggerRetrainPipeline(adminId: string) {
  const admin = await verifyAdminPermission(adminId, "ml:operate");
  const result = await triggerModelRetraining();

  await logAdminAction(
    adminId,
    "TRIGGER_MODEL_RETRAIN",
    "ML_MODEL",
    "safety_risk_model",
    {
      success: result.success,
      trainingRunId: result.trainingRunId,
    },
    admin.role,
  );

  return result;
}
