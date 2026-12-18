import { prisma } from "./db.ts";
import { verifyAdminPermission, logAdminAction, recordSecurityEvent } from "./admin-impl.server.ts";
import { isAdminPortalRole } from "./admin-rbac.ts";
import type { EmergencyResponseStatus } from "./admin-types.ts";

// ============================================================================
// 1. USER DETAIL & ACCOUNT GOVERNANCE
// ============================================================================

export async function executeGetUserDetail(adminId: string, targetUserId: string) {
  await verifyAdminPermission(adminId, "users:read");

  const [user, loginHistory, sessionsCount, recentReports, recentSos, recentJourneys] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: targetUserId },
        select: {
          id: true,
          full_name: true,
          email: true,
          phone: true,
          username: true,
          role: true,
          membership: true,
          safety_score: true,
          is_verified: true,
          is_suspended: true,
          suspended_reason: true,
          suspended_at: true,
          last_login_at: true,
          admin_permissions: true,
          auth_provider: true,
          address_city: true,
          address_state: true,
          address_country: true,
          created_at: true,
          updated_at: true,
          _count: {
            select: {
              reports: true,
              community_reports: true,
              sos_alerts: true,
              journeys: true,
              community_posts: true,
            },
          },
        },
      }),
      prisma.loginHistory.findMany({
        where: { user_id: targetUserId },
        orderBy: { login_time: "desc" },
        take: 15,
      }),
      prisma.session.count({
        where: { user_id: targetUserId, expires: { gt: new Date() } },
      }),
      prisma.communityReport.findMany({
        where: { user_id: targetUserId },
        orderBy: { created_at: "desc" },
        take: 5,
        select: { id: true, title: true, category: true, status: true, created_at: true },
      }),
      prisma.sosAlert.findMany({
        where: { user_id: targetUserId },
        orderBy: { created_at: "desc" },
        take: 5,
        select: {
          id: true,
          status: true,
          response_status: true,
          trigger_type: true,
          location_address: true,
          created_at: true,
        },
      }),
      prisma.journey.findMany({
        where: { user_id: targetUserId },
        orderBy: { created_at: "desc" },
        take: 5,
        select: { id: true, from_name: true, to_name: true, status: true, created_at: true },
      }),
    ]);

  if (!user) throw new Error("User not found.");

  return {
    user,
    loginHistory,
    activeSessionsCount: sessionsCount,
    recentReports,
    recentSos,
    recentJourneys,
  };
}

export async function executeManageUserAccount(
  adminId: string,
  input: {
    targetUserId: string;
    action: "VERIFY" | "UNVERIFY" | "SUSPEND" | "ACTIVATE" | "REVOKE_SESSIONS";
    reason?: string;
  },
) {
  const admin = await verifyAdminPermission(adminId, "users:write");

  if (admin.id === input.targetUserId && input.action === "SUSPEND") {
    throw new Error("Administrators cannot suspend their own account.");
  }

  const target = await prisma.user.findUnique({
    where: { id: input.targetUserId },
    select: { id: true, email: true, role: true },
  });
  if (!target) throw new Error("Target user not found.");

  if (input.action === "VERIFY") {
    await prisma.user.update({
      where: { id: input.targetUserId },
      data: { is_verified: true },
    });
  } else if (input.action === "UNVERIFY") {
    await prisma.user.update({
      where: { id: input.targetUserId },
      data: { is_verified: false },
    });
  } else if (input.action === "SUSPEND") {
    await prisma.user.update({
      where: { id: input.targetUserId },
      data: {
        is_suspended: true,
        suspended_reason: input.reason || "Suspended by administrator",
        suspended_at: new Date(),
      },
    });
    await prisma.session.deleteMany({ where: { user_id: input.targetUserId } });
  } else if (input.action === "ACTIVATE") {
    await prisma.user.update({
      where: { id: input.targetUserId },
      data: {
        is_suspended: false,
        suspended_reason: null,
        suspended_at: null,
      },
    });
  } else if (input.action === "REVOKE_SESSIONS") {
    const deleted = await prisma.session.deleteMany({
      where: { user_id: input.targetUserId },
    });
    await recordSecurityEvent({
      eventType: "SESSION_REVOKED",
      severity: "MEDIUM",
      userId: input.targetUserId,
      email: target.email,
      details: { revokedCount: deleted.count, revokedBy: admin.email },
    });
  }

  await logAdminAction(
    adminId,
    `USER_ACCOUNT_${input.action}`,
    "USER",
    input.targetUserId,
    { reason: input.reason || null, targetEmail: target.email },
    admin.role,
  );

  return { success: true };
}

// ============================================================================
// 2. EMERGENCY OPERATIONS CENTER
// ============================================================================

export async function executeGetEmergencyOperations(
  adminId: string,
  filters?: { status?: string; responseStatus?: string; search?: string },
) {
  await verifyAdminPermission(adminId, "emergency:read");

  const where: any = {};
  if (filters?.status && filters.status !== "ALL") {
    where.status = filters.status;
  }
  if (filters?.responseStatus && filters.responseStatus !== "ALL") {
    where.response_status = filters.responseStatus;
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { id: { contains: q, mode: "insensitive" } },
      { location_address: { contains: q, mode: "insensitive" } },
      { user: { full_name: { contains: q, mode: "insensitive" } } },
      { user: { email: { contains: q, mode: "insensitive" } } },
      { user: { phone: { contains: q, mode: "insensitive" } } },
    ];
  }

  const [alerts, activeJourneys, operators, counts] = await Promise.all([
    prisma.sosAlert.findMany({
      where,
      orderBy: { created_at: "desc" },
      take: 100,
      include: {
        user: {
          select: {
            id: true,
            full_name: true,
            email: true,
            phone: true,
            emergency_contact_name: true,
            emergency_contact_number: true,
            is_verified: true,
            address_city: true,
          },
        },
      },
    }),
    prisma.journey.findMany({
      where: { status: "Active" },
      orderBy: { created_at: "desc" },
      take: 30,
      include: {
        user: { select: { id: true, full_name: true, phone: true } },
        events: { orderBy: { created_at: "desc" }, take: 3 },
      },
    }),
    prisma.user.findMany({
      where: {
        role: {
          in: ["SUPER_ADMIN", "ADMIN", "SYSTEM_ADMIN", "EMERGENCY_OPERATOR", "GOVERNMENT_OFFICIAL"],
        },
        is_suspended: false,
      },
      select: { id: true, full_name: true, email: true, role: true },
    }),
    prisma.sosAlert.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
  ]);

  const fcmProviderConfigured = Boolean(
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
    (process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY),
  );

  const { decryptUserSensitiveFields } = await import("./crypto.server");
  const decryptedAlerts = alerts.map((a) => ({
    ...a,
    user: a.user ? decryptUserSensitiveFields(a.user) : a.user,
  }));

  return {
    alerts: decryptedAlerts,
    activeJourneys,
    operators,
    statusCounts: counts.reduce(
      (acc, cur) => ({ ...acc, [cur.status]: cur._count.status }),
      {} as Record<string, number>,
    ),
    smsProviderConfigured: fcmProviderConfigured,
    fcmProviderConfigured,
  };
}

export async function executeUpdateEmergencyAlert(
  adminId: string,
  input: {
    alertId: string;
    responseStatus?: EmergencyResponseStatus;
    sosStatus?: "ACTIVE" | "ESCALATED" | "RESOLVED" | "CANCELLED";
    assignedOperatorId?: string | null;
    note?: string;
    escalationReason?: string;
    resolutionNotes?: string;
    retryNotification?: boolean;
  },
) {
  const admin = await verifyAdminPermission(adminId, "emergency:operate");

  const existing = await prisma.sosAlert.findUnique({
    where: { id: input.alertId },
  });
  if (!existing) throw new Error("Emergency SOS alert not found.");

  const notes = Array.isArray(existing.operator_notes)
    ? [...(existing.operator_notes as any[])]
    : [];
  const escalations = Array.isArray(existing.escalation_history)
    ? [...(existing.escalation_history as any[])]
    : [];

  if (input.note?.trim()) {
    notes.push({
      id: crypto.randomUUID(),
      operatorId: admin.id,
      operatorName: admin.full_name || admin.email,
      action: input.responseStatus || "NOTE_ADDED",
      note: input.note.trim(),
      timestamp: new Date().toISOString(),
    });
  }

  let newTier = existing.escalation_tier;
  if (input.sosStatus === "ESCALATED" || input.escalationReason) {
    newTier = existing.escalation_tier + 1;
    escalations.push({
      tier: newTier,
      reason: input.escalationReason || "Escalated by Emergency Operator",
      actorId: admin.id,
      actorName: admin.full_name || admin.email,
      timestamp: new Date().toISOString(),
    });
  }

  let deliveryStatus = existing.delivery_status;
  if (input.retryNotification) {
    const fcmConfigured = Boolean(
      process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
      (process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY),
    );
    if (!fcmConfigured) {
      notes.push({
        id: crypto.randomUUID(),
        operatorId: admin.id,
        operatorName: admin.full_name || admin.email,
        action: "RETRY_SKIPPED",
        note: "Firebase Admin credentials are not configured in server environment; cannot dispatch FCM push notifications.",
        timestamp: new Date().toISOString(),
      });
      throw new Error(
        "Firebase Cloud Messaging credentials are not configured. Push notifications cannot be dispatched.",
      );
    }
    const devices = await prisma.fcmDeviceRegistration.findMany({
      where: { user_id: existing.user_id, is_active: true },
      select: { id: true, fcm_token: true },
    });
    if (devices.length === 0) {
      deliveryStatus = "FAILED";
      notes.push({
        id: crypto.randomUUID(),
        operatorId: admin.id,
        operatorName: admin.full_name || admin.email,
        action: "RETRY_NO_DEVICES",
        note: "No active FCM devices registered for this alert; push notification cannot be dispatched.",
        timestamp: new Date().toISOString(),
      });
    } else {
      const { getFirebaseAdminMessaging } = await import("./firebase-admin.server");
      const messaging = await getFirebaseAdminMessaging();
      if (!messaging) {
        deliveryStatus = "AWAITING_CONFIGURATION";
      } else {
        const res = await messaging.sendEachForMulticast({
          tokens: devices.map((d: { id: string; fcm_token: string }) => d.fcm_token),
          notification: {
            title: "SHEield AI — Emergency SOS Retry",
            body: `Emergency alert ${existing.id} requires attention.`,
          },
          data: {
            sosAlertId: existing.id,
            type: "SOS_EMERGENCY_RETRY",
          },
        });
        deliveryStatus = res.successCount > 0 ? "FCM_ACCEPTED" : "FAILED";
        notes.push({
          id: crypto.randomUUID(),
          operatorId: admin.id,
          operatorName: admin.full_name || admin.email,
          action: "RETRY_DISPATCHED",
          note: `FCM multicast retry result: ${res.successCount} accepted, ${res.failureCount} failed.`,
          timestamp: new Date().toISOString(),
        });
      }
    }
  }

  const data: any = {
    operator_notes: notes,
    escalation_history: escalations,
    escalation_tier: newTier,
    delivery_status: deliveryStatus,
  };

  if (input.responseStatus) {
    data.response_status = input.responseStatus;
    if (input.responseStatus === "ACKNOWLEDGED" && !existing.acknowledged_at) {
      data.acknowledged_at = new Date();
    }
    if (input.responseStatus === "RESOLVED") {
      data.status = "RESOLVED";
      data.resolved_at = new Date();
      data.resolved_by_id = admin.id;
      data.resolution_notes = input.resolutionNotes || input.note || "Resolved by operator";
    }
  }

  if (input.sosStatus) {
    data.status = input.sosStatus;
    if (input.sosStatus === "RESOLVED" || input.sosStatus === "CANCELLED") {
      data.resolved_at = new Date();
      data.resolved_by_id = admin.id;
      if (input.resolutionNotes) data.resolution_notes = input.resolutionNotes;
      if (input.sosStatus === "RESOLVED") data.response_status = "RESOLVED";
    }
  }

  if (input.assignedOperatorId !== undefined) {
    data.assigned_operator_id = input.assignedOperatorId;
  }

  const updated = await prisma.sosAlert.update({
    where: { id: input.alertId },
    data,
  });

  await logAdminAction(
    adminId,
    "UPDATE_EMERGENCY_ALERT",
    "SOS_ALERT",
    input.alertId,
    {
      responseStatus: updated.response_status,
      status: updated.status,
      assignedOperatorId: updated.assigned_operator_id,
      escalationTier: updated.escalation_tier,
    },
    admin.role,
  );

  return updated;
}

// ============================================================================
// 3. CITIZEN REPORTS ENHANCED MODERATION
// ============================================================================

export async function executeModerateCitizenReport(
  adminId: string,
  input: {
    reportId: string;
    status: "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "RESOLVED" | "REJECTED";
    notes?: string;
    clarificationRequest?: string;
    flagSpam?: boolean;
    category?: string;
  },
) {
  const admin = await verifyAdminPermission(adminId, "reports:moderate");

  const existing = await prisma.communityReport.findUnique({
    where: { id: input.reportId },
  });
  if (!existing) throw new Error("Citizen report not found.");

  const history = Array.isArray(existing.moderation_history)
    ? [...(existing.moderation_history as any[])]
    : [];
  history.push({
    previousStatus: existing.status,
    newStatus: input.status,
    reviewerId: admin.id,
    reviewerName: admin.full_name || admin.email,
    notes: input.notes || null,
    clarificationRequest: input.clarificationRequest || null,
    timestamp: new Date().toISOString(),
  });

  const updated = await prisma.communityReport.update({
    where: { id: input.reportId },
    data: {
      status: input.status,
      assigned_reviewer_id: admin.id,
      moderation_notes: input.notes !== undefined ? input.notes : existing.moderation_notes,
      clarification_request:
        input.clarificationRequest !== undefined
          ? input.clarificationRequest
          : existing.clarification_request,
      is_flagged_spam: input.flagSpam !== undefined ? input.flagSpam : existing.is_flagged_spam,
      category: (input.category as any) || existing.category,
      moderation_history: history,
      resolved_at: input.status === "RESOLVED" ? new Date() : existing.resolved_at,
    },
  });

  await logAdminAction(
    adminId,
    `CITIZEN_REPORT_${input.status}`,
    "COMMUNITY_REPORT",
    input.reportId,
    {
      previousStatus: existing.status,
      notes: input.notes,
      flagSpam: input.flagSpam,
    },
    admin.role,
  );

  return updated;
}

// ============================================================================
// 4. COMMUNITY MANAGEMENT
// ============================================================================

export async function executeGetCommunityAdminData(adminId: string) {
  await verifyAdminPermission(adminId, "community:read");

  const [members, posts, contentReports, groups, blocks, membershipAudits] = await Promise.all([
    prisma.communityMemberProfile.findMany({
      orderBy: { created_at: "desc" },
      take: 100,
      include: {
        user: { select: { id: true, email: true, full_name: true, is_suspended: true } },
      },
    }),
    prisma.communityPost.findMany({
      orderBy: { created_at: "desc" },
      take: 80,
      include: {
        user: { select: { id: true, full_name: true, email: true } },
        group: { select: { id: true, name: true } },
        _count: { select: { comments: true, reactions: true } },
      },
    }),
    prisma.communityContentReport.findMany({
      orderBy: { created_at: "desc" },
      take: 80,
      include: {
        reporter: { select: { id: true, full_name: true, email: true } },
      },
    }),
    prisma.communityGroup.findMany({
      orderBy: { created_at: "desc" },
      include: {
        creator: { select: { full_name: true, email: true } },
        _count: { select: { members: true, posts: true, messages: true } },
      },
    }),
    prisma.communityBlock.findMany({
      orderBy: { created_at: "desc" },
      take: 50,
      include: {
        blocker: { select: { full_name: true, email: true } },
        blocked: { select: { full_name: true, email: true } },
      },
    }),
    prisma.communityMembershipAuditLog.findMany({
      orderBy: { created_at: "desc" },
      take: 40,
      include: {
        reviewer: { select: { full_name: true, email: true } },
        user: { select: { full_name: true, email: true } },
      },
    }),
  ]);

  return {
    members,
    posts,
    contentReports,
    groups,
    blocks,
    membershipAudits,
  };
}

export async function executeModerateCommunityMember(
  adminId: string,
  input: {
    profileId: string;
    status: "APPROVED" | "REJECTED" | "SUSPENDED" | "PENDING";
    isModerator?: boolean;
    notes?: string;
  },
) {
  const admin = await verifyAdminPermission(adminId, "community:moderate");

  const profile = await prisma.communityMemberProfile.findUnique({
    where: { id: input.profileId },
  });
  if (!profile) throw new Error("Community member profile not found.");

  const updated = await prisma.communityMemberProfile.update({
    where: { id: input.profileId },
    data: {
      status: input.status,
      is_moderator: input.isModerator !== undefined ? input.isModerator : profile.is_moderator,
      reviewed_by_id: admin.id,
      reviewed_at: new Date(),
      review_notes: input.notes || profile.review_notes,
    },
  });

  await prisma.communityMembershipAuditLog.create({
    data: {
      profile_id: profile.id,
      user_id: profile.user_id,
      reviewer_id: admin.id,
      previous_status: profile.status,
      new_status: input.status,
      notes: input.notes || null,
    },
  });

  await logAdminAction(
    adminId,
    `COMMUNITY_MEMBER_${input.status}`,
    "COMMUNITY_MEMBER",
    profile.id,
    { userId: profile.user_id, isModerator: updated.is_moderator, notes: input.notes },
    admin.role,
  );

  return updated;
}

export async function executeModerateCommunityPost(
  adminId: string,
  input: {
    postId: string;
    status: "PUBLISHED" | "PENDING_REVIEW" | "REMOVED";
    isPinned?: boolean;
    reason?: string;
  },
) {
  const admin = await verifyAdminPermission(adminId, "community:moderate");

  const updated = await prisma.communityPost.update({
    where: { id: input.postId },
    data: {
      status: input.status,
      ...(input.isPinned !== undefined
        ? {
            is_pinned: input.isPinned,
            pinned_at: input.isPinned ? new Date() : null,
            pinned_by_id: input.isPinned ? admin.id : null,
          }
        : {}),
    },
  });

  await logAdminAction(
    adminId,
    `COMMUNITY_POST_${input.status}`,
    "COMMUNITY_POST",
    input.postId,
    { isPinned: updated.is_pinned, reason: input.reason },
    admin.role,
  );

  return updated;
}

export async function executeResolveContentReport(
  adminId: string,
  input: {
    reportId: string;
    status: "REVIEWED" | "DISMISSED" | "ACTION_TAKEN";
    actionTaken?: string;
  },
) {
  const admin = await verifyAdminPermission(adminId, "community:moderate");

  const report = await prisma.communityContentReport.update({
    where: { id: input.reportId },
    data: {
      status: input.status,
      reviewed_by_id: admin.id,
      action_taken: input.actionTaken || null,
    },
  });

  if (input.status === "ACTION_TAKEN" && report.target_type === "POST") {
    await prisma.communityPost
      .update({
        where: { id: report.target_id },
        data: { status: "REMOVED" },
      })
      .catch(() => null);
  }

  await logAdminAction(
    adminId,
    `CONTENT_REPORT_${input.status}`,
    "COMMUNITY_CONTENT_REPORT",
    input.reportId,
    { targetType: report.target_type, targetId: report.target_id, actionTaken: input.actionTaken },
    admin.role,
  );

  return report;
}

// ============================================================================
// 5. ANALYTICS & GOVERNMENT REPORTS
// ============================================================================

export async function executeGetAnalyticsData(
  adminId: string,
  filters?: { startDate?: string; endDate?: string; city?: string; category?: string },
) {
  await verifyAdminPermission(adminId, "analytics:read");

  const end = filters?.endDate ? new Date(filters.endDate) : new Date();
  const start = filters?.startDate
    ? new Date(filters.startDate)
    : new Date(end.getTime() - 30 * 86400000);

  const dateWhere = { created_at: { gte: start, lte: end } };

  const [
    sosAlerts,
    citizenReports,
    newsIncidents,
    journeys,
    usersCount,
    postsCount,
    facilitiesCount,
    safetySnapshotsCount,
  ] = await Promise.all([
    prisma.sosAlert.findMany({
      where: dateWhere,
      select: {
        id: true,
        status: true,
        response_status: true,
        trigger_type: true,
        location_address: true,
        created_at: true,
        resolved_at: true,
      },
    }),
    prisma.communityReport.findMany({
      where: {
        ...dateWhere,
        ...(filters?.category && filters.category !== "ALL"
          ? { category: filters.category as any }
          : {}),
        ...(filters?.city?.trim()
          ? { location_name: { contains: filters.city.trim(), mode: "insensitive" } }
          : {}),
      },
      select: {
        id: true,
        category: true,
        status: true,
        severity: true,
        location_name: true,
        created_at: true,
        resolved_at: true,
      },
    }),
    prisma.newsIncident.findMany({
      where: {
        ingested_at: { gte: start, lte: end },
        ...(filters?.city?.trim()
          ? {
              OR: [
                { city: { contains: filters.city.trim(), mode: "insensitive" } },
                { state: { contains: filters.city.trim(), mode: "insensitive" } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        category: true,
        review_status: true,
        geocoding_status: true,
        city: true,
        state: true,
        ingested_at: true,
      },
    }),
    prisma.journey.findMany({
      where: dateWhere,
      select: { id: true, status: true, risk_level: true, distance: true, duration: true },
    }),
    prisma.user.count({ where: dateWhere }),
    prisma.communityPost.count({ where: dateWhere }),
    prisma.safetyFacility.count(),
    prisma.safetyAssessmentSnapshot.count({ where: dateWhere }),
  ]);

  // Compute average SOS resolution time in minutes where resolved_at exists
  const resolvedSos = sosAlerts.filter((s) => s.resolved_at);
  const avgSosResolutionMins =
    resolvedSos.length > 0
      ? Math.round(
          resolvedSos.reduce(
            (sum, s) => sum + (s.resolved_at!.getTime() - s.created_at.getTime()) / 60000,
            0,
          ) / resolvedSos.length,
        )
      : null;

  return {
    range: { startDate: start.toISOString(), endDate: end.toISOString() },
    summary: {
      sosCount: sosAlerts.length,
      sosResolvedCount: resolvedSos.length,
      avgSosResolutionMins,
      citizenReportsCount: citizenReports.length,
      citizenReportsVerified: citizenReports.filter(
        (r) => r.status === "VERIFIED" || r.status === "RESOLVED",
      ).length,
      newsIncidentsCount: newsIncidents.length,
      newsIncidentsApproved: newsIncidents.filter((n) => n.review_status === "APPROVED").length,
      journeysCount: journeys.length,
      newUsersCount: usersCount,
      communityPostsCount: postsCount,
      facilitiesCount,
      safetySnapshotsCount,
    },
    sosAlerts,
    citizenReports,
    newsIncidents,
    dataProvenanceNotice:
      "All metrics are computed strictly from live PostgreSQL records within the selected timeframe. Missing external telemetry or unverified submissions are not interpolated.",
  };
}

// ============================================================================
// 6. SYSTEM CONFIGURATION
// ============================================================================

export async function executeGetSystemConfigs(adminId: string) {
  await verifyAdminPermission(adminId, "config:read");

  const configs = await prisma.systemConfig.findMany({
    orderBy: [{ category: "asc" }, { key: "asc" }],
  });

  // Never expose raw secret values; only report boolean configuration presence
  const envIntegrationStatus = {
    database: Boolean(process.env.DATABASE_URL),
    jwtAuth: Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32),
    encryption: Boolean(
      process.env.ENCRYPTION_SECRET && process.env.ENCRYPTION_SECRET.length >= 32,
    ),
    emailProvider: Boolean(process.env.RESEND_API_KEY || process.env.SENDGRID_API_KEY),
    fcmProvider: Boolean(
      process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
      (process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY),
    ),
    smsProvider: false,
    firebaseAdmin: Boolean(
      process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
      (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL),
    ),
    weatherApi: Boolean(process.env.OPENWEATHER_API_KEY),
    newsApis: Boolean(process.env.NEWS_API_KEY || process.env.GNEWS_API_KEY),
    geocoding: process.env.GEOCODING_PROVIDER || "nominatim",
  };

  return {
    configs: configs.map((c) => ({
      ...c,
      value_json: c.is_sensitive ? { masked: true } : c.value_json,
    })),
    envIntegrationStatus,
  };
}

export async function executeUpsertSystemConfig(
  adminId: string,
  input: {
    key: string;
    category: string;
    value: any;
    description?: string;
    isSensitive?: boolean;
  },
) {
  const admin = await verifyAdminPermission(adminId, "config:write");

  const cleanKey = input.key
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]/g, "_");
  if (!cleanKey) throw new Error("Configuration key is required.");

  const saved = await prisma.systemConfig.upsert({
    where: { key: cleanKey },
    update: {
      category: input.category,
      value_json: input.value,
      description: input.description || undefined,
      is_sensitive: Boolean(input.isSensitive),
      updated_by_id: admin.id,
    },
    create: {
      key: cleanKey,
      category: input.category,
      value_json: input.value,
      description: input.description || null,
      is_sensitive: Boolean(input.isSensitive),
      updated_by_id: admin.id,
    },
  });

  await logAdminAction(
    adminId,
    "UPDATE_SYSTEM_CONFIG",
    "SYSTEM_CONFIG",
    cleanKey,
    { category: input.category, sensitive: Boolean(input.isSensitive) },
    admin.role,
  );

  await recordSecurityEvent({
    eventType: "CONFIG_CHANGE",
    severity: "MEDIUM",
    userId: admin.id,
    email: admin.email,
    details: { key: cleanKey, category: input.category },
  });

  return saved;
}

// ============================================================================
// 7. SECURITY CENTER
// ============================================================================

export async function executeGetSecurityCenterData(adminId: string) {
  await verifyAdminPermission(adminId, "security:read");

  const [securityEvents, loginHistories, activeSessions, adminUsers] = await Promise.all([
    prisma.securityEvent.findMany({
      orderBy: { created_at: "desc" },
      take: 100,
    }),
    prisma.loginHistory.findMany({
      orderBy: { login_time: "desc" },
      take: 50,
      include: {
        user: { select: { id: true, full_name: true, email: true, role: true } },
      },
    }),
    prisma.session.findMany({
      where: { expires: { gt: new Date() } },
      orderBy: { created_at: "desc" },
      take: 50,
      select: {
        id: true,
        user_id: true,
        expires: true,
        created_at: true,
      },
    }),
    prisma.user.findMany({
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
      },
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        is_suspended: true,
        last_login_at: true,
      },
    }),
  ]);

  const userMap = new Map(adminUsers.map((u) => [u.id, u]));

  return {
    securityEvents,
    loginHistories,
    activeSessions: activeSessions.map((s) => ({
      ...s,
      user: userMap.get(s.user_id) || null,
    })),
    adminUsers: adminUsers.filter((u) => isAdminPortalRole(u.role)),
  };
}

export async function executeRevokeSession(adminId: string, sessionId: string) {
  const admin = await verifyAdminPermission(adminId, "security:write");

  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) throw new Error("Session not found.");

  await prisma.session.delete({ where: { id: sessionId } });

  await recordSecurityEvent({
    eventType: "SESSION_REVOKED",
    severity: "MEDIUM",
    userId: session.user_id,
    details: { sessionId, revokedBy: admin.email },
  });

  await logAdminAction(
    adminId,
    "REVOKE_SESSION",
    "SESSION",
    sessionId,
    { targetUserId: session.user_id },
    admin.role,
  );

  return { success: true };
}

export async function executeResolveSecurityEvent(adminId: string, eventId: string) {
  const admin = await verifyAdminPermission(adminId, "security:write");

  const updated = await prisma.securityEvent.update({
    where: { id: eventId },
    data: { resolved: true },
  });

  await logAdminAction(
    adminId,
    "RESOLVE_SECURITY_EVENT",
    "SECURITY_EVENT",
    eventId,
    { eventType: updated.event_type },
    admin.role,
  );

  return updated;
}

// ============================================================================
// 8. AUDIT LOGS (PAGINATED & SEARCHABLE)
// ============================================================================

export async function executeGetAuditLogs(
  adminId: string,
  filters?: {
    search?: string;
    action?: string;
    targetType?: string;
    outcome?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
  },
) {
  await verifyAdminPermission(adminId, "audit:read");

  const page = Math.max(1, filters?.page || 1);
  const pageSize = Math.min(100, Math.max(10, filters?.pageSize || 25));
  const skip = (page - 1) * pageSize;

  const where: any = {};
  if (filters?.action && filters.action !== "ALL") {
    where.action = { contains: filters.action, mode: "insensitive" };
  }
  if (filters?.targetType && filters.targetType !== "ALL") {
    where.target_type = filters.targetType;
  }
  if (filters?.outcome && filters.outcome !== "ALL") {
    where.outcome = filters.outcome;
  }
  if (filters?.startDate || filters?.endDate) {
    where.created_at = {};
    if (filters.startDate) where.created_at.gte = new Date(filters.startDate);
    if (filters.endDate) where.created_at.lte = new Date(filters.endDate);
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { action: { contains: q, mode: "insensitive" } },
      { target_type: { contains: q, mode: "insensitive" } },
      { target_id: { contains: q, mode: "insensitive" } },
      { admin_user: { email: { contains: q, mode: "insensitive" } } },
      { admin_user: { full_name: { contains: q, mode: "insensitive" } } },
    ];
  }

  const [logs, total, distinctTargets] = await Promise.all([
    prisma.adminAuditLog.findMany({
      where,
      orderBy: { created_at: "desc" },
      skip,
      take: pageSize,
      include: {
        admin_user: { select: { id: true, email: true, full_name: true, role: true } },
      },
    }),
    prisma.adminAuditLog.count({ where }),
    prisma.adminAuditLog.findMany({
      distinct: ["target_type"],
      select: { target_type: true },
    }),
  ]);

  return {
    logs,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    targetTypes: distinctTargets.map((t) => t.target_type),
  };
}

// ============================================================================
// 9. RBAC-SCOPED GLOBAL SEARCH
// ============================================================================

export async function executeGlobalAdminSearch(adminId: string, query: string) {
  const { verifyAdminPermission } = await import("./admin-impl.server.ts");
  const { hasAdminPermission } = await import("./admin-rbac.ts");
  const admin = await verifyAdminPermission(adminId, "overview:read");

  const q = query.trim();
  if (q.length < 2) return [];

  const results: Array<{
    id: string;
    type: "USER" | "SOS" | "REPORT" | "INCIDENT" | "POST";
    title: string;
    subtitle: string;
    badge: string;
    targetSection: "users" | "emergency" | "citizen-reports" | "news-incidents" | "community";
  }> = [];

  const tasks: Promise<void>[] = [];

  if (hasAdminPermission(admin.role, "users:read", admin.admin_permissions)) {
    tasks.push(
      prisma.user
        .findMany({
          where: {
            OR: [
              { full_name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
            ],
          },
          take: 5,
          select: { id: true, full_name: true, email: true, role: true },
        })
        .then((users) => {
          for (const u of users) {
            results.push({
              id: `u-${u.id}`,
              type: "USER",
              title: u.full_name,
              subtitle: u.email || u.id,
              badge: u.role,
              targetSection: "users",
            });
          }
        }),
    );
  }

  if (hasAdminPermission(admin.role, "emergency:read", admin.admin_permissions)) {
    tasks.push(
      prisma.sosAlert
        .findMany({
          where: {
            OR: [
              { id: { contains: q, mode: "insensitive" } },
              { location_address: { contains: q, mode: "insensitive" } },
              { user: { full_name: { contains: q, mode: "insensitive" } } },
            ],
          },
          take: 5,
          include: { user: { select: { full_name: true } } },
        })
        .then((alerts) => {
          for (const a of alerts) {
            results.push({
              id: `sos-${a.id}`,
              type: "SOS",
              title: `${a.user?.full_name || "User"} (${a.trigger_type})`,
              subtitle: a.location_address || a.id,
              badge: a.status,
              targetSection: "emergency",
            });
          }
        }),
    );
  }

  if (hasAdminPermission(admin.role, "reports:read", admin.admin_permissions)) {
    tasks.push(
      prisma.communityReport
        .findMany({
          where: {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { location_name: { contains: q, mode: "insensitive" } },
            ],
          },
          take: 5,
          select: { id: true, title: true, location_name: true, status: true },
        })
        .then((reps) => {
          for (const r of reps) {
            results.push({
              id: `rep-${r.id}`,
              type: "REPORT",
              title: r.title,
              subtitle: r.location_name || "Map pin",
              badge: r.status,
              targetSection: "citizen-reports",
            });
          }
        }),
    );
  }

  if (hasAdminPermission(admin.role, "incidents:read", admin.admin_permissions)) {
    tasks.push(
      prisma.newsIncident
        .findMany({
          where: {
            OR: [
              { summary: { contains: q, mode: "insensitive" } },
              { city: { contains: q, mode: "insensitive" } },
              { state: { contains: q, mode: "insensitive" } },
            ],
          },
          take: 5,
          select: { id: true, summary: true, city: true, review_status: true },
        })
        .then((incs) => {
          for (const inc of incs) {
            results.push({
              id: `inc-${inc.id}`,
              type: "INCIDENT",
              title: inc.summary.slice(0, 80),
              subtitle: inc.city || "India",
              badge: inc.review_status,
              targetSection: "news-incidents",
            });
          }
        }),
    );
  }

  if (hasAdminPermission(admin.role, "community:read", admin.admin_permissions)) {
    tasks.push(
      prisma.communityPost
        .findMany({
          where: {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { content: { contains: q, mode: "insensitive" } },
            ],
          },
          take: 5,
          select: { id: true, title: true, content: true, status: true },
        })
        .then((posts) => {
          for (const p of posts) {
            results.push({
              id: `post-${p.id}`,
              type: "POST",
              title: p.title || p.content.slice(0, 60),
              subtitle: "Her Community Post",
              badge: p.status,
              targetSection: "community",
            });
          }
        }),
    );
  }

  await Promise.all(tasks);
  return results;
}
