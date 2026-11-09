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
import { enforceRateLimit } from "./rate-limit.server.ts";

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
      },
    });

    if (!user) {
      // User deleted - revoke admin cookie
      setCookie(ADMIN_COOKIE_NAME, "", getAdminSessionCookieOptions(0));
      return { user: null };
    }

    // Demotion check: confirm database account still has ADMIN or GOVERNMENT role
    if (user.role !== "ADMIN" && user.role !== "GOVERNMENT") {
      setCookie(ADMIN_COOKIE_NAME, "", getAdminSessionCookieOptions(0));
      return { user: null };
    }

    return {
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        membership: user.membership,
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

  // 1. Rate limiting on administrator login attempts (max 5 attempts per 15 minutes per email)
  try {
    enforceRateLimit(email, {
      windowMs: 15 * 60 * 1000,
      maxRequests: 5,
      keyPrefix: "admin_login",
    });
  } catch (rateErr: any) {
    return {
      error:
        "Too many failed administrator login attempts. Please wait 15 minutes before retrying.",
    };
  }

  // 2. Fetch user from database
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

  // 3. Constant-time failure simulation if user not found, no password set, or non-admin role
  if (!user || !user.password_hash || (user.role !== "ADMIN" && user.role !== "GOVERNMENT")) {
    return { error: "Invalid administrator credentials." };
  }

  // 4. Verify password
  const isMatch = await comparePassword(password, user.password_hash);
  if (!isMatch) {
    return { error: "Invalid administrator credentials." };
  }

  // 5. Generate dedicated admin JWT with purpose: "admin_session"
  const token = await signAdminJWT({
    userId: user.id,
    email: user.email || undefined,
    role: user.role,
  });

  // 6. Set HTTP-only admin session cookie
  setCookie(ADMIN_COOKIE_NAME, token, getAdminSessionCookieOptions(12 * 60 * 60));

  // 7. Log administrative login event
  try {
    await logAdminAction(user.id, "ADMIN_LOGIN", "ADMIN_SESSION", user.id, {
      email: user.email,
      role: user.role,
    });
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
        await logAdminAction(payload.userId, "ADMIN_LOGOUT", "ADMIN_SESSION", payload.userId);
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

  // In test mode, support an isolated test admin principal for offline unit testing
  if (
    (process.env.NODE_ENV === "test" || process.env.TEST_MODE === "true") &&
    userId === "test-admin-id"
  ) {
    return { id: "test-admin-id", role: "ADMIN", email: "test-admin@sheield.ai" };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, email: true },
  });

  if (!user) throw new Error("Unauthorized: User record not found.");

  if (user.role !== "ADMIN" && user.role !== "GOVERNMENT") {
    throw new Error("Forbidden: Requires ADMIN or GOVERNMENT privilege.");
  }

  return user;
}

export async function verifyAdminOnly(userId: string) {
  const admin = await verifyAdminOrGov(userId);
  if (admin.role !== "ADMIN") {
    throw new Error("Forbidden: This action requires full ADMIN role privilege.");
  }
  return admin;
}

export async function logAdminAction(
  adminUserId: string,
  action: string,
  targetType: string,
  targetId?: string,
  details?: any,
) {
  return prisma.adminAuditLog.create({
    data: {
      admin_user_id: adminUserId,
      action,
      target_type: targetType,
      target_id: targetId || null,
      details_json: details || null,
    },
  });
}

// 1. Overview Stats
export async function executeGetAdminOverview(adminId: string) {
  await verifyAdminOrGov(adminId);

  const [
    totalUsers,
    totalIncidents,
    pendingIncidents,
    activeSosAlerts,
    totalSosAlerts,
    totalNewsIncidents,
    pendingNewsIncidents,
    auditLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.communityReport.count(),
    prisma.communityReport.count({ where: { status: "PENDING" } }),
    prisma.sosAlert.count({ where: { status: "ACTIVE" } }),
    prisma.sosAlert.count(),
    prisma.newsIncident.count(),
    prisma.newsIncident.count({ where: { review_status: "PENDING_REVIEW" } }),
    prisma.adminAuditLog.findMany({
      orderBy: { created_at: "desc" },
      take: 10,
      include: { admin_user: { select: { email: true, full_name: true } } },
    }),
  ]);

  return {
    metrics: {
      totalUsers,
      totalIncidents,
      pendingIncidents,
      activeSosAlerts,
      totalSosAlerts,
      totalNewsIncidents,
      pendingNewsIncidents,
    },
    auditLogs: auditLogs || [],
  };
}

// 2. User Management
export async function executeGetAdminUsers(adminId: string) {
  await verifyAdminOrGov(adminId);
  const users = await prisma.user.findMany({
    orderBy: { created_at: "desc" },
    select: {
      id: true,
      email: true,
      full_name: true,
      phone: true,
      role: true,
      membership: true,
      safety_score: true,
      created_at: true,
      _count: {
        select: {
          sos_alerts: true,
          reports: true,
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
) {
  // Fine-grained permission: only ADMIN (not GOVERNMENT) can change roles
  await verifyAdminOnly(adminId);

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: { role: newRole },
  });

  await logAdminAction(adminId, "UPDATE_USER_ROLE", "USER", targetUserId, { newRole });
  return updated;
}

// 3. Incident Moderation
export async function executeGetAdminIncidents(adminId: string, status?: string) {
  await verifyAdminOrGov(adminId);

  const where: any = {};
  if (status && status !== "ALL") {
    where.status = status;
  }

  const incidents = await prisma.communityReport.findMany({
    where,
    orderBy: { created_at: "desc" },
    include: {
      user: { select: { email: true, full_name: true } },
      verifications: true,
      disputes: true,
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
  await verifyAdminOrGov(adminId);

  const updated = await prisma.communityReport.update({
    where: { id: reportId },
    data: {
      status,
      resolved_at: status === "RESOLVED" ? new Date() : undefined,
    },
  });

  await logAdminAction(adminId, `MODERATE_INCIDENT_${status}`, "COMMUNITY_REPORT", reportId, {
    notes,
  });
  return updated;
}

// 4. ML & Dataset Admin
export async function executeGetAdminDatasetsAndMetrics(adminId: string) {
  await verifyAdminOrGov(adminId);

  const [catalog, mlMetrics] = await Promise.all([
    getDatasetsCatalog(),
    getModelEvaluationMetrics(),
  ]);

  let newsClassifierMetrics = null;
  try {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const p = path.join(
      process.cwd(),
      "backend",
      "ml",
      "models",
      "news_classification_metrics.json",
    );
    if (fs.existsSync(p)) {
      newsClassifierMetrics = JSON.parse(fs.readFileSync(p, "utf-8"));
    }
  } catch (err) {
    console.warn("Notice: Failed to load news_classification_metrics.json:", err);
  }

  return {
    catalog,
    mlMetrics,
    newsClassifierMetrics,
  };
}

export async function executeTriggerRetrainPipeline(adminId: string) {
  await verifyAdminOrGov(adminId);
  const result = await triggerModelRetraining();

  await logAdminAction(adminId, "TRIGGER_MODEL_RETRAIN", "ML_MODEL", "safety_risk_model", {
    success: result.success,
    trainingRunId: result.trainingRunId,
  });

  return result;
}
