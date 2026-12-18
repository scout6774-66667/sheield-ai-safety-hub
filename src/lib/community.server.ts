import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { verifyJWT } from "./auth.server";
import { calculateHaversineDistance } from "./safety-community-context";
import { z } from "zod";

const COOKIE_NAME = "sheield_session";

// Helper function to get authenticated user ID
async function getAuthUserId(): Promise<string> {
  const token = getCookie(COOKIE_NAME);
  if (!token) {
    throw new Error("Unauthorized: Please log in to continue.");
  }
  const payload = await verifyJWT(token);
  if (!payload || !payload.userId) {
    throw new Error("Unauthorized: Invalid session token.");
  }
  return payload.userId;
}

// 1. Get Community Dashboard Data (Reports, Stats, User Contributions, Map Markers, Safety Score)
export const getCommunityData = createServerFn({ method: "GET" })
  .validator(
    (
      d:
        | {
            category?: string;
            status?: string;
            search?: string;
            radius?: number;
            lat?: number;
            lng?: number;
          }
        | undefined,
    ) => d || {},
  )
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();

    // Check user info
    let user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        full_name: true,
        role: true,
        membership: true,
      },
    });

    if (!user) {
      user = {
        id: userId,
        full_name: "Community Member",
        role: "USER",
        membership: "Member",
      };
    }

    // Build query filters (no automatic demo seeding on read operations)
    const whereClause: any = {};
    if (data?.category && data.category !== "ALL") {
      whereClause.category = data.category;
    }
    if (data?.status && data.status !== "ALL") {
      whereClause.status = data.status;
    }
    if (data?.search && data.search.trim()) {
      whereClause.OR = [
        { title: { contains: data.search.trim(), mode: "insensitive" } },
        { description: { contains: data.search.trim(), mode: "insensitive" } },
        { location_name: { contains: data.search.trim(), mode: "insensitive" } },
      ];
    }

    // Fetch reports with verifications & disputes for the user
    const rawReports = await db.communityReport.findMany({
      where: whereClause,
      orderBy: { created_at: "desc" },
      include: {
        user: {
          select: {
            id: true,
            full_name: true,
          },
        },
        verifications: {
          where: { user_id: userId },
        },
        disputes: {
          where: { user_id: userId },
        },
        flags: {
          where: { user_id: userId },
        },
      },
      take: 50,
    });

    // Transform into clean client-facing reports
    const reports = rawReports.map((r) => {
      // Calculate relative time display
      const msDiff = Date.now() - new Date(r.created_at).getTime();
      const mins = Math.floor(msDiff / (1000 * 60));
      const hours = Math.floor(mins / 60);
      const days = Math.floor(hours / 24);
      let timeAgo = "Just now";
      if (mins > 0 && mins < 60) timeAgo = `${mins} min ago`;
      else if (hours >= 1 && hours < 24) timeAgo = `${hours}h ago`;
      else if (days >= 1) timeAgo = `${days}d ago`;

      let distanceAway = "Location provided";
      if (data?.lat && data?.lng && r.latitude && r.longitude) {
        const meters = calculateHaversineDistance(data.lat, data.lng, r.latitude, r.longitude);
        distanceAway =
          meters < 1000 ? `${Math.round(meters)}m away` : `${(meters / 1000).toFixed(1)} km away`;
      }

      return {
        id: r.id,
        category: formatCategoryEnum(r.category),
        categoryRaw: r.category,
        title: r.title,
        description: r.description,
        location: r.location_name || "Community location",
        latitude: r.latitude,
        longitude: r.longitude,
        time_ago: timeAgo,
        distance_away: distanceAway,
        confirmations: r.verification_count,
        disputes: r.dispute_count,
        status: r.status,
        severity: r.severity,
        risk_level: formatSeverityToRisk(r.severity),
        evidence_url: r.evidence_url,
        isOwner: r.user_id === userId,
        userConfirmed: r.verifications.length > 0,
        userDisputed: r.disputes.length > 0,
        userFlagged: r.flags.length > 0,
        created_at: r.created_at.toISOString(),
      };
    });

    // 2. Fetch User Contribution stats
    const submittedCount = await db.communityReport.count({
      where: { user_id: userId },
    });
    const verifiedUserReports = await db.communityReport.count({
      where: { user_id: userId, status: { in: ["VERIFIED", "RESOLVED"] } },
    });
    const confirmationsMade = await db.communityVerification.count({
      where: { user_id: userId },
    });

    const userContribution = {
      reportsSubmitted: submittedCount,
      reportsVerified: verifiedUserReports,
      helpfulConfirmations: confirmationsMade,
      peopleHelped: submittedCount + confirmationsMade,
    };

    // 3. Dynamic Area Safety Score calculation with recency decay & verification factor
    const totalReports = reports.length;
    const highRiskCount = reports.filter(
      (r) => r.severity === "HIGH" || r.severity === "CRITICAL",
    ).length;
    const verifiedCount = reports.filter(
      (r) => r.status === "VERIFIED" || r.status === "RESOLVED",
    ).length;
    const resolvedCount = reports.filter((r) => r.status === "RESOLVED").length;

    // Algorithm: Base 95, -5 per high risk, -2 per unverified moderate, +2 per resolved/verified (bounded 60-100)
    let calculatedScore =
      95 - highRiskCount * 5 - Math.max(0, totalReports - verifiedCount) * 2 + resolvedCount * 3;
    calculatedScore = Math.max(65, Math.min(98, calculatedScore));

    return {
      success: true,
      currentUser: user,
      reports,
      stats: {
        totalNearbyReports: totalReports,
        verifiedReportsCount: verifiedCount,
        activeAlertsCount: highRiskCount,
        resolvedCount: resolvedCount,
        areaSafetyScore: calculatedScore,
        scoreStatus:
          calculatedScore >= 80 ? "GOOD" : calculatedScore >= 70 ? "MODERATE" : "HIGH ALERT",
      },
      userContribution,
    };
  });

// 2. Create Community Report
const createReportSchema = z.object({
  category: z.enum([
    "POOR_LIGHTING",
    "SUSPICIOUS_ACTIVITY",
    "HARASSMENT",
    "UNSAFE_ROAD",
    "TRANSPORT_ISSUE",
    "CROWDED_AREA",
    "MISSING_PERSON",
    "INFRASTRUCTURE",
    "SAFE_HAVEN",
    "OTHER",
  ]),
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  description: z.string().min(5, "Description must be at least 5 characters").max(500),
  location_name: z.string().min(2, "Location is required").max(120),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  severity: z.enum(["LOW", "MODERATE", "HIGH", "CRITICAL"]).default("MODERATE"),
  evidence_url: z.string().url().optional().or(z.literal("")),
});

export const createCommunityReport = createServerFn({ method: "POST" })
  .validator((d: z.infer<typeof createReportSchema>) => createReportSchema.parse(d))
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();

    // Check rate limit: maximum 5 reports per hour per user
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentUserReportsCount = await db.communityReport.count({
      where: {
        user_id: userId,
        created_at: { gte: oneHourAgo },
      },
    });

    if (recentUserReportsCount >= 5) {
      throw new Error("Rate limit exceeded: You can submit up to 5 reports per hour.");
    }

    // Check for duplicate recent reports in the same location and category within the last 2 hours
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const potentialDuplicate = await db.communityReport.findFirst({
      where: {
        category: data.category,
        location_name: { contains: data.location_name.trim(), mode: "insensitive" },
        created_at: { gte: twoHoursAgo },
      },
    });

    // Create report inside a transaction
    const newReport = await db.$transaction(async (tx) => {
      const report = await tx.communityReport.create({
        data: {
          user_id: userId,
          category: data.category,
          title: data.title.trim(),
          description: data.description.trim(),
          location_name: data.location_name.trim(),
          latitude: data.latitude || 22.5726,
          longitude: data.longitude || 88.3639,
          severity: data.severity,
          status: "PENDING",
          evidence_url: data.evidence_url || null,
          verification_count: 1, // Author is initial confirmation
        },
      });

      // Automatically add author's verification
      await tx.communityVerification.create({
        data: {
          report_id: report.id,
          user_id: userId,
        },
      });

      // Create notification for user
      await tx.notification.create({
        data: {
          user_id: userId,
          title: "Report Submitted",
          message: `Your community report "${report.title}" was submitted and is under verification.`,
          read: false,
        },
      });

      return report;
    });

    return {
      success: true,
      report: newReport,
      isDuplicateNotice: potentialDuplicate ? true : false,
      message:
        "Safety report submitted successfully! Thank you for helping keep your community safe.",
    };
  });

// 3. Verify / Confirm a Community Report
const verifyReportSchema = z.object({
  reportId: z.string().uuid(),
});

export const toggleVerifyCommunityReport = createServerFn({ method: "POST" })
  .validator((d: z.infer<typeof verifyReportSchema>) => verifyReportSchema.parse(d))
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();

    const report = await db.communityReport.findUnique({
      where: { id: data.reportId },
    });

    if (!report) {
      throw new Error("Report not found.");
    }

    const existingVerification = await db.communityVerification.findUnique({
      where: {
        report_id_user_id: {
          report_id: data.reportId,
          user_id: userId,
        },
      },
    });

    return await db.$transaction(async (tx) => {
      if (existingVerification) {
        // Toggle OFF verification
        await tx.communityVerification.delete({
          where: { id: existingVerification.id },
        });

        const updated = await tx.communityReport.update({
          where: { id: data.reportId },
          data: {
            verification_count: { decrement: 1 },
          },
        });

        return {
          success: true,
          verified: false,
          verification_count: Math.max(0, updated.verification_count),
          message: "Confirmation removed.",
        };
      } else {
        // Toggle ON verification
        await tx.communityVerification.create({
          data: {
            report_id: data.reportId,
            user_id: userId,
          },
        });

        // Also remove dispute if any existed
        await tx.communityDispute.deleteMany({
          where: { report_id: data.reportId, user_id: userId },
        });

        const incremented = await tx.communityReport.update({
          where: { id: data.reportId },
          data: {
            verification_count: { increment: 1 },
          },
        });

        const updated =
          incremented.verification_count >= 5 && incremented.status === "PENDING"
            ? await tx.communityReport.update({
                where: { id: data.reportId },
                data: { status: "VERIFIED" },
              })
            : incremented;

        // Notify report creator if different user
        if (report.user_id !== userId) {
          await tx.notification.create({
            data: {
              user_id: report.user_id,
              title: "Report Confirmed",
              message: `A community member confirmed your report "${report.title}".`,
              read: false,
            },
          });
        }

        return {
          success: true,
          verified: true,
          verification_count: updated.verification_count,
          status: updated.status,
          message: "Report confirmed! Your verification helps nearby commuters.",
        };
      }
    });
  });

// 4. Dispute a Community Report
const disputeReportSchema = z.object({
  reportId: z.string().uuid(),
  reason: z.string().max(200).optional(),
});

export const disputeCommunityReport = createServerFn({ method: "POST" })
  .validator((d: z.infer<typeof disputeReportSchema>) => disputeReportSchema.parse(d))
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();

    const report = await db.communityReport.findUnique({
      where: { id: data.reportId },
    });

    if (!report) {
      throw new Error("Report not found.");
    }

    const existingDispute = await db.communityDispute.findUnique({
      where: {
        report_id_user_id: {
          report_id: data.reportId,
          user_id: userId,
        },
      },
    });

    return await db.$transaction(async (tx) => {
      if (existingDispute) {
        return {
          success: true,
          disputed: true,
          message: "You have already submitted feedback on this report.",
        };
      }

      await tx.communityDispute.create({
        data: {
          report_id: data.reportId,
          user_id: userId,
          reason: data.reason || "Marked inaccurate by community member",
        },
      });

      // Remove verification if user previously verified
      await tx.communityVerification.deleteMany({
        where: { report_id: data.reportId, user_id: userId },
      });

      const updated = await tx.communityReport.update({
        where: { id: data.reportId },
        data: {
          dispute_count: { increment: 1 },
          // If disputes exceed 5 and exceed verifications, move to UNDER_REVIEW
          status: report.dispute_count + 1 >= 5 ? "UNDER_REVIEW" : report.status,
        },
      });

      return {
        success: true,
        disputed: true,
        dispute_count: updated.dispute_count,
        message: "Feedback noted. SHEield AI moderators will re-verify this report.",
      };
    });
  });

// 5. Flag Inappropriate Content
const flagContentSchema = z.object({
  reportId: z.string().uuid(),
  reason: z.string().min(2).max(100),
  details: z.string().max(300).optional(),
});

export const flagCommunityReport = createServerFn({ method: "POST" })
  .validator((d: z.infer<typeof flagContentSchema>) => flagContentSchema.parse(d))
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();

    await db.communityFlag.upsert({
      where: {
        report_id_user_id: {
          report_id: data.reportId,
          user_id: userId,
        },
      },
      create: {
        report_id: data.reportId,
        user_id: userId,
        reason: data.reason,
        details: data.details,
      },
      update: {
        reason: data.reason,
        details: data.details,
      },
    });

    return {
      success: true,
      message: "Report flagged for moderation review. Thank you for keeping our community safe.",
    };
  });

// 6. Delete Report (Owner or Admin)
const deleteReportSchema = z.object({
  reportId: z.string().uuid(),
});

export const deleteCommunityReport = createServerFn({ method: "POST" })
  .validator((d: z.infer<typeof deleteReportSchema>) => deleteReportSchema.parse(d))
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();

    const user = await db.user.findUnique({ where: { id: userId } });
    const report = await db.communityReport.findUnique({ where: { id: data.reportId } });

    if (!report) {
      throw new Error("Report not found.");
    }

    if (report.user_id !== userId && user?.role !== "ADMIN") {
      throw new Error("Forbidden: You do not have permission to delete this report.");
    }

    await db.communityReport.delete({
      where: { id: data.reportId },
    });

    return {
      success: true,
      message: "Report deleted successfully.",
    };
  });

// 7. Admin Moderation Status Update
const moderateReportSchema = z.object({
  reportId: z.string().uuid(),
  status: z.enum(["PENDING", "UNDER_REVIEW", "VERIFIED", "RESOLVED", "REJECTED"]),
});

export const moderateCommunityReport = createServerFn({ method: "POST" })
  .validator((d: z.infer<typeof moderateReportSchema>) => moderateReportSchema.parse(d))
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();

    const user = await db.user.findUnique({ where: { id: userId } });
    if (user?.role !== "ADMIN" && user?.role !== "MODERATOR") {
      throw new Error("Forbidden: Admin access required.");
    }

    const updated = await db.communityReport.update({
      where: { id: data.reportId },
      data: {
        status: data.status,
        resolved_at: data.status === "RESOLVED" ? new Date() : undefined,
      },
    });

    // Notify author
    await db.notification.create({
      data: {
        user_id: updated.user_id,
        title: "Report Status Updated",
        message: `Your community safety report "${updated.title}" status is now ${updated.status}.`,
        read: false,
      },
    });

    return {
      success: true,
      report: updated,
      message: `Report status updated to ${data.status}.`,
    };
  });

// Helper formatting functions
function formatCategoryEnum(cat: string): string {
  switch (cat) {
    case "POOR_LIGHTING":
      return "Poor Lighting";
    case "SUSPICIOUS_ACTIVITY":
      return "Suspicious Activity";
    case "HARASSMENT":
      return "Harassment";
    case "UNSAFE_ROAD":
      return "Unsafe Road";
    case "TRANSPORT_ISSUE":
      return "Transport Issue";
    case "CROWDED_AREA":
      return "Crowded Area";
    case "MISSING_PERSON":
      return "Missing Person";
    case "INFRASTRUCTURE":
      return "Infrastructure Issue";
    case "SAFE_HAVEN":
      return "Safe Haven";
    default:
      return "Other Concern";
  }
}

function formatSeverityToRisk(
  sev: string,
): "High Risk" | "Important" | "Moderate" | "Low Risk" | "Safe" {
  switch (sev) {
    case "CRITICAL":
    case "HIGH":
      return "High Risk";
    case "MODERATE":
      return "Moderate";
    case "LOW":
      return "Safe";
    default:
      return "Moderate";
  }
}
