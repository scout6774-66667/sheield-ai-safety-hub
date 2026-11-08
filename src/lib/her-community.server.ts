import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { verifyJWT } from "./auth.server";
import { z } from "zod";

const COOKIE_NAME = "sheield_session";

// In-memory rate limiter for chat and post operations (sliding window per user)
const chatRateLimitMap = new Map<string, number[]>();
function checkRateLimit(userId: string, limit = 10, windowMs = 60000): boolean {
  const now = Date.now();
  const timestamps = (chatRateLimitMap.get(userId) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= limit) {
    return false;
  }
  timestamps.push(now);
  chatRateLimitMap.set(userId, timestamps);
  return true;
}

// 1. Get current authenticated user ID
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

// 2. Fetch authenticated user with community profile
async function getAuthUserWithCommunity(db: any, userId: string) {
  if (userId === "demo-admin-id") {
    return {
      user: {
        id: "demo-admin-id",
        full_name: "Ananya Sharma (Admin)",
        role: "ADMIN",
        address_city: "Kolkata",
        profile_image: null,
        community_profile: {
          id: "cp-demo",
          handle: "ananya_safety",
          display_name: "Ananya S.",
          bio: "Safety advocate & administrator at SHEield AI",
          reputation_score: 98,
          is_verified: true,
          badges: ["ADMIN", "FOUNDER", "SAFETY_HERO"],
          status: "APPROVED",
        },
      },
      profile: {
        id: "cp-demo",
        handle: "ananya_safety",
        display_name: "Ananya S.",
        bio: "Safety advocate & administrator at SHEield AI",
        reputation_score: 98,
        is_verified: true,
        badges: ["ADMIN", "FOUNDER", "SAFETY_HERO"],
        status: "APPROVED",
      },
      displayName: "Ananya S.",
      isModerator: true,
      city: "Kolkata",
      status: "APPROVED",
    };
  }

  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      full_name: true,
      role: true,
      address_city: true,
      profile_image: true,
      community_profile: true,
    },
  });

  if (!user) {
    throw new Error("User account not found.");
  }

  // Derive initial display name (e.g. "Priya S." or chosen display name)
  let displayName = user.community_profile?.display_name;
  if (!displayName) {
    const parts = user.full_name.trim().split(/\s+/);
    if (parts.length > 1) {
      displayName = `${parts[0]} ${parts[parts.length - 1][0]}.`;
    } else {
      displayName = parts[0] || "Member";
    }
  }

  const isModerator =
    user.role === "ADMIN" ||
    user.role === "MODERATOR" ||
    user.community_profile?.is_moderator === true;
  const status = user.community_profile?.status || "NOT_APPLIED";

  return {
    user,
    profile: user.community_profile,
    displayName,
    isModerator,
    status,
  };
}

// 3. Authorization helper: Requires APPROVED member status (moderators also bypass)
async function requireApprovedMember(db: any, userId: string) {
  const auth = await getAuthUserWithCommunity(db, userId);
  if (auth.isModerator) {
    return auth;
  }
  if (auth.status !== "APPROVED") {
    throw new Error(
      auth.status === "PENDING"
        ? "Your application to Her Community is currently under review."
        : auth.status === "SUSPENDED"
          ? "Your community access has been suspended."
          : auth.status === "REJECTED"
            ? "Your membership application was not approved."
            : "Access restricted: Her Community membership is required.",
    );
  }
  return auth;
}

// 4. Authorization helper: Requires Moderator/Admin role
async function requireModerator(db: any, userId: string) {
  const auth = await getAuthUserWithCommunity(db, userId);
  if (!auth.isModerator) {
    throw new Error("Forbidden: Moderator privileges required.");
  }
  return auth;
}

// 5. Get dedicated membership status for client authorization gates
export const getHerCommunityMembershipStatus = createServerFn({ method: "GET" }).handler(
  async () => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    const auth = await getAuthUserWithCommunity(db, userId);

    return {
      success: true,
      userId: auth.user.id,
      displayName: auth.displayName,
      membershipStatus: auth.status,
      isModerator: auth.isModerator,
      statement: auth.profile?.statement || null,
      reviewNotes: auth.profile?.review_notes || null,
      reviewedAt: auth.profile?.reviewed_at ? auth.profile.reviewed_at.toISOString() : null,
      createdAt: auth.profile?.created_at ? auth.profile.created_at.toISOString() : null,
      guidelinesAccepted: auth.profile?.guidelines_accepted || false,
    };
  },
);

// 6. Get membership status, notification count, and current location for Her Community header
export const getHerCommunityHeaderData = createServerFn({ method: "GET" }).handler(async () => {
  const { db } = await import("./db");
  const userId = await getAuthUserId();
  const auth = await getAuthUserWithCommunity(db, userId);

  // Unread notifications count
  const unreadCount = await db.notification.count({
    where: { user_id: userId, read: false },
  });

  // Pending applications count (if moderator)
  let pendingApplicationsCount = 0;
  if (auth.isModerator) {
    pendingApplicationsCount = await db.communityMemberProfile.count({
      where: { status: "PENDING" },
    });
  }

  return {
    userId: auth.user.id,
    displayName: auth.displayName,
    profileImage: auth.user.profile_image || auth.profile?.avatar_url || null,
    locationCity: auth.user.address_city || "Kolkata",
    unreadNotifications: unreadCount,
    membershipStatus: auth.status,
    isModerator: auth.isModerator,
    pendingApplicationsCount,
    statement: auth.profile?.statement || null,
    reviewNotes: auth.profile?.review_notes || null,
    reviewedAt: auth.profile?.reviewed_at ? auth.profile.reviewed_at.toISOString() : null,
    createdAt: auth.profile?.created_at ? auth.profile.created_at.toISOString() : null,
    guidelinesAccepted: auth.profile?.guidelines_accepted || false,
    bio: auth.profile?.bio || null,
  };
});

// 7. Apply for Her Community Membership
export const applyForHerCommunity = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      displayName: z.string().trim().min(2, "Display name must be at least 2 characters").max(40),
      statement: z
        .string()
        .trim()
        .min(
          20,
          "Please share a brief statement of why you wish to join Her Community (min 20 characters)",
        )
        .max(1000),
      guidelinesAccepted: z.literal(true, {
        errorMap: () => ({ message: "You must review and agree to community safety guidelines." }),
      }),
      eligibilityDeclared: z.literal(true, {
        errorMap: () => ({
          message: "You must confirm the community eligibility declaration.",
        }),
      }),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid application data");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();

    const existing = await db.communityMemberProfile.findUnique({
      where: { user_id: userId },
    });

    if (existing && existing.status === "APPROVED") {
      return { success: true, status: "APPROVED", message: "You are already an approved member." };
    }

    if (existing && existing.status === "PENDING") {
      return {
        success: true,
        status: "PENDING",
        message: "Your application is already submitted and under moderator review.",
      };
    }

    if (existing && existing.status === "SUSPENDED") {
      throw new Error(
        "Your account has been suspended from Her Community. Contact safety support.",
      );
    }

    const updated = await db.communityMemberProfile.upsert({
      where: { user_id: userId },
      create: {
        user_id: userId,
        display_name: data.displayName,
        statement: data.statement,
        guidelines_accepted: data.guidelinesAccepted,
        status: "PENDING",
      },
      update: {
        display_name: data.displayName,
        statement: data.statement,
        guidelines_accepted: data.guidelinesAccepted,
        status: "PENDING",
        review_notes: null,
      },
    });

    return {
      success: true,
      status: updated.status,
      displayName: updated.display_name,
      message: "Application submitted for moderator review.",
    };
  });

// 8. Moderator review of application (with audit log recording)
export const reviewCommunityApplication = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      targetUserId: z.string().uuid(),
      decision: z.enum(["APPROVED", "REJECTED", "SUSPENDED"]),
      notes: z.string().max(500).optional(),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid review data");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireModerator(db, userId);

    if (data.targetUserId === userId) {
      throw new Error("Moderators cannot modify their own membership record.");
    }

    const currentProfile = await db.communityMemberProfile.findUnique({
      where: { user_id: data.targetUserId },
    });
    if (!currentProfile) {
      throw new Error("Target user profile not found.");
    }

    const previousStatus = currentProfile.status;

    const updated = await db.communityMemberProfile.update({
      where: { user_id: data.targetUserId },
      data: {
        status: data.decision,
        reviewed_by_id: userId,
        reviewed_at: new Date(),
        review_notes: data.notes?.trim() || null,
      },
    });

    // Write persistent audit log record
    await db.communityMembershipAuditLog.create({
      data: {
        profile_id: updated.id,
        user_id: data.targetUserId,
        reviewer_id: userId,
        previous_status: previousStatus,
        new_status: data.decision,
        notes: data.notes?.trim() || null,
      },
    });

    // Notify user
    await db.notification.create({
      data: {
        user_id: data.targetUserId,
        title: `Her Community: Application ${data.decision.toLowerCase()}`,
        message:
          data.decision === "APPROVED"
            ? "Welcome to Her Community! You now have verified access to circles, discussions, and chat rooms."
            : data.decision === "SUSPENDED"
              ? `Your Her Community access has been suspended: ${data.notes || "Guidelines violation"}`
              : `Your Her Community application status has been updated: ${data.notes || "Not approved at this time"}`,
      },
    });

    return { success: true, updatedStatus: updated.status };
  });

// 9. List applications for moderators
export const listCommunityApplications = createServerFn({ method: "GET" })
  .validator((d: { status?: string } | undefined) => d || {})
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireModerator(db, userId);

    const statusFilter = (data?.status as any) || "PENDING";
    const applications = await db.communityMemberProfile.findMany({
      where: statusFilter === "ALL" ? {} : { status: statusFilter },
      orderBy: { created_at: "desc" },
      select: {
        id: true,
        user_id: true,
        display_name: true,
        status: true,
        statement: true,
        created_at: true,
        reviewed_at: true,
        review_notes: true,
        user: {
          select: {
            full_name: true,
            address_city: true,
            created_at: true,
          },
        },
      },
    });

    return { success: true, applications };
  });

// 10. List moderation audit logs
export const listCommunityMembershipAuditLogs = createServerFn({ method: "GET" }).handler(
  async () => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireModerator(db, userId);

    const logs = await db.communityMembershipAuditLog.findMany({
      orderBy: { created_at: "desc" },
      take: 50,
      include: {
        reviewer: { select: { id: true, full_name: true, email: true } },
        user: { select: { id: true, full_name: true, address_city: true } },
      },
    });

    return {
      success: true,
      logs: logs.map((l: any) => ({
        id: l.id,
        userId: l.user_id,
        userName: l.user?.full_name || "Unknown",
        userCity: l.user?.address_city || "Not specified",
        reviewerId: l.reviewer_id,
        reviewerName: l.reviewer?.full_name || "Moderator",
        previousStatus: l.previous_status,
        newStatus: l.new_status,
        notes: l.notes,
        createdAt: l.created_at.toISOString(),
      })),
    };
  },
);

// 9. Update privacy settings / community display name
export const updateCommunityPrivacy = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      displayName: z.string().trim().min(2).max(40),
      bio: z.string().max(200).optional(),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid input");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();

    const profile = await db.communityMemberProfile.upsert({
      where: { user_id: userId },
      create: {
        user_id: userId,
        display_name: data.displayName,
        bio: data.bio || null,
        status: "NOT_APPLIED",
      },
      update: {
        display_name: data.displayName,
        bio: data.bio || null,
      },
    });

    return { success: true, displayName: profile.display_name };
  });

// 10. List Circles / Groups
export const getCommunityCircles = createServerFn({ method: "GET" }).handler(async () => {
  const { db } = await import("./db");
  const userId = await getAuthUserId();
  await requireApprovedMember(db, userId);

  const groups = await db.communityGroup.findMany({
    orderBy: { created_at: "asc" },
    include: {
      _count: {
        select: {
          members: true,
          messages: { where: { status: "ACTIVE" } },
        },
      },
      members: {
        where: { user_id: userId },
        select: { id: true, role: true },
      },
      read_states: {
        where: { user_id: userId },
        select: { last_read_at: true },
      },
    },
  });

  // Calculate unread count per group for this user
  const circlesWithUnread = await Promise.all(
    groups.map(async (g) => {
      const isMember = g.members.length > 0;
      let unreadCount = 0;
      if (isMember) {
        const lastRead = g.read_states[0]?.last_read_at || new Date(0);
        unreadCount = await db.communityChatMessage.count({
          where: {
            group_id: g.id,
            status: "ACTIVE",
            created_at: { gt: lastRead },
            sender_id: { not: userId },
          },
        });
      }

      return {
        id: g.id,
        name: g.name,
        slug: g.slug,
        description: g.description,
        imageUrl: g.image_url,
        memberCount: g._count.members,
        isMember,
        unreadCount,
      };
    }),
  );

  return { success: true, circles: circlesWithUnread };
});

// 11. Create a Circle / Group
export const createCommunityCircle = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      name: z.string().trim().min(3, "Group name must be at least 3 characters").max(50),
      description: z.string().trim().min(10, "Please describe the circle's purpose").max(250),
      imageUrl: z.string().url().optional().or(z.literal("")),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid group data");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireApprovedMember(db, userId);

    const slug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const existing = await db.communityGroup.findUnique({
      where: { slug },
    });
    if (existing) {
      throw new Error("A group with a similar name already exists.");
    }

    const group = await db.communityGroup.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        image_url: data.imageUrl || null,
        created_by_id: userId,
        members: {
          create: {
            user_id: userId,
            role: "ADMIN",
          },
        },
      },
    });

    return { success: true, group: { id: group.id, name: group.name, slug: group.slug } };
  });

// 12. Join / Leave Circle
export const toggleCircleMembership = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({ groupId: z.string().uuid() });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Invalid group ID");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireApprovedMember(db, userId);

    const existingMember = await db.communityGroupMember.findUnique({
      where: { group_id_user_id: { group_id: data.groupId, user_id: userId } },
    });

    if (existingMember) {
      await db.communityGroupMember.delete({
        where: { id: existingMember.id },
      });
      return { success: true, isMember: false };
    } else {
      await db.communityGroupMember.create({
        data: {
          group_id: data.groupId,
          user_id: userId,
          role: "MEMBER",
        },
      });
      return { success: true, isMember: true };
    }
  });

// 13. Live Chat Preview for Left Column
export const getLiveChatPreview = createServerFn({ method: "GET" }).handler(async () => {
  const { db } = await import("./db");
  const userId = await getAuthUserId();
  await requireApprovedMember(db, userId);

  // Find user's joined groups
  const userMemberships = await db.communityGroupMember.findMany({
    where: { user_id: userId },
    select: { group_id: true },
  });

  if (userMemberships.length === 0) {
    return { success: true, group: null, messages: [] };
  }

  const groupIds = userMemberships.map((m) => m.group_id);

  // Find latest message across these groups
  const latestMessage = await db.communityChatMessage.findFirst({
    where: {
      group_id: { in: groupIds },
      status: "ACTIVE",
    },
    orderBy: { created_at: "desc" },
    select: { group_id: true },
  });

  const targetGroupId = latestMessage ? latestMessage.group_id : groupIds[0];

  const group = await db.communityGroup.findUnique({
    where: { id: targetGroupId },
    select: { id: true, name: true, slug: true },
  });

  if (!group) {
    return { success: true, group: null, messages: [] };
  }

  // Get blocked users
  const blocks = await db.communityBlock.findMany({
    where: { blocker_id: userId },
    select: { blocked_id: true },
  });
  const blockedIds = blocks.map((b) => b.blocked_id);

  // Get last 3 messages from this group
  const recentMessages = await db.communityChatMessage.findMany({
    where: {
      group_id: targetGroupId,
      status: "ACTIVE",
      sender_id: { notIn: blockedIds },
    },
    orderBy: { created_at: "desc" },
    take: 3,
    include: {
      sender: {
        select: {
          id: true,
          profile_image: true,
          community_profile: { select: { display_name: true, avatar_url: true } },
          full_name: true,
        },
      },
    },
  });

  const formattedMessages = recentMessages.reverse().map((m) => {
    let name = m.sender.community_profile?.display_name;
    if (!name) {
      const parts = m.sender.full_name.trim().split(/\s+/);
      name = parts[0] ? `${parts[0]} ${parts[parts.length - 1]?.[0] || ""}.` : "Member";
    }
    return {
      id: m.id,
      content: m.content,
      senderId: m.sender.id,
      senderName: name,
      senderAvatar: m.sender.community_profile?.avatar_url || m.sender.profile_image || null,
      isCurrentUser: m.sender.id === userId,
      createdAt: m.created_at.toISOString(),
    };
  });

  return {
    success: true,
    group,
    messages: formattedMessages,
  };
});

// 14. Group Chat Messages (for Chat Rooms tab)
export const getGroupChatMessages = createServerFn({ method: "GET" })
  .validator((d: { groupId: string; cursor?: string; limit?: number }) => d)
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireApprovedMember(db, userId);

    // Verify user is member of this group
    const isMember = await db.communityGroupMember.findUnique({
      where: { group_id_user_id: { group_id: data.groupId, user_id: userId } },
    });
    if (!isMember) {
      throw new Error("You must join this circle before viewing or sending messages.");
    }

    const limit = Math.min(50, data.limit || 30);

    // Blocked users
    const blocks = await db.communityBlock.findMany({
      where: { blocker_id: userId },
      select: { blocked_id: true },
    });
    const blockedIds = blocks.map((b) => b.blocked_id);

    const where: any = {
      group_id: data.groupId,
      status: "ACTIVE",
      sender_id: { notIn: blockedIds },
    };

    if (data.cursor) {
      where.created_at = { lt: new Date(data.cursor) };
    }

    const messages = await db.communityChatMessage.findMany({
      where,
      orderBy: { created_at: "desc" },
      take: limit + 1,
      include: {
        sender: {
          select: {
            id: true,
            profile_image: true,
            community_profile: {
              select: { display_name: true, avatar_url: true, is_moderator: true },
            },
            full_name: true,
          },
        },
      },
    });

    const hasMore = messages.length > limit;
    const items = hasMore ? messages.slice(0, limit) : messages;

    const formatted = items.reverse().map((m) => {
      let name = m.sender.community_profile?.display_name;
      if (!name) {
        const parts = m.sender.full_name.trim().split(/\s+/);
        name = parts[0] ? `${parts[0]} ${parts[parts.length - 1]?.[0] || ""}.` : "Member";
      }
      return {
        id: m.id,
        content: m.content,
        senderId: m.sender.id,
        senderName: name,
        senderAvatar: m.sender.community_profile?.avatar_url || m.sender.profile_image || null,
        isModerator: m.sender.community_profile?.is_moderator || false,
        isCurrentUser: m.sender.id === userId,
        createdAt: m.created_at.toISOString(),
      };
    });

    // Update read state
    await db.communityChatReadState.upsert({
      where: { group_id_user_id: { group_id: data.groupId, user_id: userId } },
      create: { group_id: data.groupId, user_id: userId, last_read_at: new Date() },
      update: { last_read_at: new Date() },
    });

    return {
      success: true,
      messages: formatted,
      nextCursor: hasMore ? items[0]?.created_at.toISOString() : null,
    };
  });

// 15. Send Chat Message
export const sendGroupChatMessage = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      groupId: z.string().uuid(),
      content: z.string().trim().min(1, "Message cannot be empty").max(2000, "Message is too long"),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid message");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireApprovedMember(db, userId);

    // Verify membership
    const isMember = await db.communityGroupMember.findUnique({
      where: { group_id_user_id: { group_id: data.groupId, user_id: userId } },
    });
    if (!isMember) {
      throw new Error("You must join this circle before posting messages.");
    }

    // Rate limit
    if (!checkRateLimit(userId, 15, 60000)) {
      throw new Error("Rate limit reached. Please wait a moment before sending more messages.");
    }

    const message = await db.communityChatMessage.create({
      data: {
        group_id: data.groupId,
        sender_id: userId,
        content: data.content,
      },
      include: {
        sender: {
          select: {
            id: true,
            profile_image: true,
            community_profile: { select: { display_name: true, avatar_url: true } },
            full_name: true,
          },
        },
      },
    });

    let name = message.sender.community_profile?.display_name;
    if (!name) {
      const parts = message.sender.full_name.trim().split(/\s+/);
      name = parts[0] ? `${parts[0]} ${parts[parts.length - 1]?.[0] || ""}.` : "Member";
    }

    return {
      success: true,
      message: {
        id: message.id,
        content: message.content,
        senderId: message.sender.id,
        senderName: name,
        senderAvatar:
          message.sender.community_profile?.avatar_url || message.sender.profile_image || null,
        isCurrentUser: true,
        createdAt: message.created_at.toISOString(),
      },
    };
  });

// 16. List Community Feed Posts
export const getCommunityFeed = createServerFn({ method: "GET" })
  .validator(
    (
      d:
        | {
            filter?: "ALL" | "FOLLOWING" | "NEARBY";
            tab?: "FEED" | "SAVED" | "MY_POSTS";
            groupId?: string;
            userLat?: number;
            userLng?: number;
            cursor?: string;
            limit?: number;
          }
        | undefined,
    ) => d || {},
  )
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireApprovedMember(db, userId);

    const filter = data?.filter || "ALL";
    const tab = data?.tab || "FEED";
    const limit = Math.min(30, data?.limit || 15);

    // Blocked users
    const blocks = await db.communityBlock.findMany({
      where: { blocker_id: userId },
      select: { blocked_id: true },
    });
    const blockedIds = blocks.map((b) => b.blocked_id);

    // Following list
    const following = await db.communityFollow.findMany({
      where: { follower_id: userId },
      select: { following_id: true },
    });
    const followingIds = following.map((f) => f.following_id);

    const where: any = {
      status: "PUBLISHED",
      user_id: { notIn: blockedIds },
    };

    if (data?.groupId) {
      where.group_id = data.groupId;
    }

    if (tab === "SAVED") {
      where.bookmarks = { some: { user_id: userId } };
    } else if (tab === "MY_POSTS") {
      where.user_id = userId;
    } else if (filter === "FOLLOWING") {
      where.user_id = { in: followingIds.length > 0 ? followingIds : ["none"] };
    }

    if (data?.cursor) {
      where.created_at = { lt: new Date(data.cursor) };
    }

    // 1. Fetch pinned posts if filter is ALL and first page
    let pinnedPosts: any[] = [];
    if (filter === "ALL" && tab === "FEED" && !data?.cursor && !data?.groupId) {
      pinnedPosts = await db.communityPost.findMany({
        where: {
          is_pinned: true,
          status: "PUBLISHED",
          user_id: { notIn: blockedIds },
        },
        orderBy: { pinned_at: "desc" },
        include: {
          user: {
            select: {
              id: true,
              profile_image: true,
              community_profile: {
                select: { display_name: true, avatar_url: true, is_moderator: true },
              },
              full_name: true,
            },
          },
          reactions: { where: { user_id: userId } },
          bookmarks: { where: { user_id: userId } },
        },
      });
    }

    // 2. Fetch normal posts
    const posts = await db.communityPost.findMany({
      where: {
        ...where,
        // Exclude pinned posts from normal flow so they don't duplicate
        is_pinned: false,
      },
      orderBy: { created_at: "desc" },
      take: limit + 1,
      include: {
        user: {
          select: {
            id: true,
            profile_image: true,
            community_profile: {
              select: { display_name: true, avatar_url: true, is_moderator: true },
            },
            full_name: true,
          },
        },
        group: { select: { id: true, name: true, slug: true } },
        reactions: { where: { user_id: userId } },
        bookmarks: { where: { user_id: userId } },
      },
    });

    const hasMore = posts.length > limit;
    const items = hasMore ? posts.slice(0, limit) : posts;

    const formatPost = (p: any) => {
      let authorName = p.user.community_profile?.display_name;
      if (!authorName) {
        const parts = p.user.full_name.trim().split(/\s+/);
        authorName = parts[0] ? `${parts[0]} ${parts[parts.length - 1]?.[0] || ""}.` : "Member";
      }

      const isFollowing = followingIds.includes(p.user.id);

      return {
        id: p.id,
        author: {
          id: p.user.id,
          name: authorName,
          avatarUrl: p.user.community_profile?.avatar_url || p.user.profile_image || null,
          isModerator: p.user.community_profile?.is_moderator || false,
        },
        title: p.title,
        content: p.content,
        postType: p.post_type,
        category: p.category,
        locationName: p.location_name,
        latitude: p.latitude,
        longitude: p.longitude,
        incidentTime: p.incident_time ? p.incident_time.toISOString() : null,
        evidenceUrl: p.evidence_url,
        newsUrl: p.news_url,
        newsTitle: p.news_title,
        newsSource: p.news_source,
        verificationStatus: p.verification_status,
        isPinned: p.is_pinned,
        supportCount: p.support_count,
        commentCount: p.comment_count,
        hasSupported: p.reactions.length > 0,
        hasSaved: p.bookmarks.length > 0,
        isOwner: p.user.id === userId,
        isFollowingAuthor: isFollowing,
        group: p.group ? { id: p.group.id, name: p.group.name, slug: p.group.slug } : null,
        createdAt: p.created_at.toISOString(),
      };
    };

    return {
      success: true,
      pinnedPosts: pinnedPosts.map(formatPost),
      posts: items.map(formatPost),
      nextCursor: hasMore ? items[items.length - 1]?.created_at.toISOString() : null,
    };
  });

// 17. Create Community Post
export const createCommunityPost = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      postType: z.enum(["DISCUSSION", "SAFETY_REPORT", "NEWS_SHARE"]),
      content: z.string().trim().min(1, "Post content is required").max(3000),
      title: z.string().trim().max(150).optional(),
      category: z.string().trim().max(50).optional(),
      groupId: z.string().uuid().optional().nullable(),
      locationName: z.string().trim().max(100).optional().nullable(),
      latitude: z.number().optional().nullable(),
      longitude: z.number().optional().nullable(),
      incidentTime: z.string().optional().nullable(),
      evidenceUrl: z.string().url().optional().nullable(),
      newsUrl: z.string().url().optional().nullable(),
      newsTitle: z.string().trim().max(200).optional().nullable(),
      newsSource: z.string().trim().max(100).optional().nullable(),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid post data");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    const auth = await requireApprovedMember(db, userId);

    // If content is very short but title is present, use title to supplement content
    const effectiveContent =
      data.content.trim().length >= 3
        ? data.content.trim()
        : data.title?.trim() && data.title.trim().length >= 3
          ? `${data.title.trim()}${data.content.trim() ? " — " + data.content.trim() : ""}`
          : data.content.trim();

    if (!effectiveContent || effectiveContent.length < 3) {
      throw new Error("Post content or title must be at least 3 characters.");
    }

    // Validate specific types
    if (data.postType === "SAFETY_REPORT") {
      if (!data.title || data.title.length < 5) {
        throw new Error("Safety report title must be at least 5 characters.");
      }
      if (!data.locationName) {
        throw new Error("Approximate location is required for a safety report.");
      }
    } else if (data.postType === "NEWS_SHARE") {
      if (!data.newsUrl) {
        throw new Error("Source URL is required to share news.");
      }
      const { validateSafeUrl } = await import("./ssrf");
      const safe = await validateSafeUrl(data.newsUrl);
      if (!safe.valid) {
        throw new Error(safe.error || "Invalid or restricted news URL.");
      }
    }

    // If posting to a circle, verify membership
    if (data.groupId) {
      const isMember = await db.communityGroupMember.findUnique({
        where: { group_id_user_id: { group_id: data.groupId, user_id: userId } },
      });
      if (!isMember) {
        throw new Error("You must join this circle before posting in it.");
      }
    }

    // Rate limit
    if (!checkRateLimit(userId, 10, 60000)) {
      throw new Error("Please wait a minute before publishing more posts.");
    }

    // If safety report, also create or link a CommunityReport so it shows up in safety maps
    let linkedReportId: string | null = null;
    if (data.postType === "SAFETY_REPORT") {
      try {
        const commReport = await db.communityReport.create({
          data: {
            user_id: userId,
            category: "OTHER",
            title: data.title || "Community Safety Report",
            description: effectiveContent,
            location_name: data.locationName || null,
            latitude: data.latitude || null,
            longitude: data.longitude || null,
            status: "PENDING",
            severity: "MODERATE",
            evidence_url: data.evidenceUrl || null,
          },
        });
        linkedReportId = commReport.id;
      } catch (err) {
        console.warn("Could not create linked community report record:", err);
      }
    }

    const post = await db.communityPost.create({
      data: {
        user_id: userId,
        group_id: data.groupId || null,
        community_report_id: linkedReportId,
        post_type: data.postType,
        title: data.title || null,
        content: effectiveContent,
        category:
          data.category || (data.postType === "SAFETY_REPORT" ? "Safety report" : "Local update"),
        location_name: data.locationName || null,
        latitude: data.latitude || null,
        longitude: data.longitude || null,
        incident_time: data.incidentTime ? new Date(data.incidentTime) : null,
        evidence_url: data.evidenceUrl || null,
        news_url: data.newsUrl || null,
        news_title: data.newsTitle || null,
        news_source: data.newsSource || null,
        verification_status: data.postType === "SAFETY_REPORT" ? "UNVERIFIED" : "VERIFIED",
        status: "PUBLISHED",
      },
    });

    return {
      success: true,
      postId: post?.id || "post-" + Date.now(),
      message: "Post published to Her Community.",
    };
  });

// 18. Toggle Support (Reactions)
export const togglePostSupport = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({ postId: z.string().uuid() });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Invalid post ID");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireApprovedMember(db, userId);

    const existing = await db.communityPostReaction.findUnique({
      where: {
        post_id_user_id_reaction_type: {
          post_id: data.postId,
          user_id: userId,
          reaction_type: "SUPPORT",
        },
      },
    });

    if (existing) {
      await db.$transaction([
        db.communityPostReaction.delete({ where: { id: existing.id } }),
        db.communityPost.update({
          where: { id: data.postId },
          data: { support_count: { decrement: 1 } },
        }),
      ]);
      return { success: true, supported: false };
    } else {
      await db.$transaction([
        db.communityPostReaction.create({
          data: { post_id: data.postId, user_id: userId, reaction_type: "SUPPORT" },
        }),
        db.communityPost.update({
          where: { id: data.postId },
          data: { support_count: { increment: 1 } },
        }),
      ]);
      return { success: true, supported: true };
    }
  });

// 19. Toggle Bookmark
export const togglePostBookmark = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({ postId: z.string().uuid() });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Invalid post ID");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireApprovedMember(db, userId);

    const existing = await db.communityPostBookmark.findUnique({
      where: { post_id_user_id: { post_id: data.postId, user_id: userId } },
    });

    if (existing) {
      await db.communityPostBookmark.delete({ where: { id: existing.id } });
      return { success: true, saved: false };
    } else {
      await db.communityPostBookmark.create({
        data: { post_id: data.postId, user_id: userId },
      });
      return { success: true, saved: true };
    }
  });

// 20. Post Comments
export const getPostComments = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireApprovedMember(db, userId);

    // Blocked users
    const blocks = await db.communityBlock.findMany({
      where: { blocker_id: userId },
      select: { blocked_id: true },
    });
    const blockedIds = blocks.map((b) => b.blocked_id);

    const comments = await db.communityPostComment.findMany({
      where: {
        post_id: data.postId,
        status: "ACTIVE",
        user_id: { notIn: blockedIds },
      },
      orderBy: { created_at: "asc" },
      include: {
        user: {
          select: {
            id: true,
            profile_image: true,
            community_profile: { select: { display_name: true, avatar_url: true } },
            full_name: true,
          },
        },
      },
    });

    const formatted = comments.map((c) => {
      let authorName = c.user.community_profile?.display_name;
      if (!authorName) {
        const parts = c.user.full_name.trim().split(/\s+/);
        authorName = parts[0] ? `${parts[0]} ${parts[parts.length - 1]?.[0] || ""}.` : "Member";
      }

      return {
        id: c.id,
        content: c.content,
        author: {
          id: c.user.id,
          name: authorName,
          avatarUrl: c.user.community_profile?.avatar_url || c.user.profile_image || null,
        },
        isOwner: c.user.id === userId,
        createdAt: c.created_at.toISOString(),
      };
    });

    return { success: true, comments: formatted };
  });

// 21. Add Post Comment
export const createPostComment = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      postId: z.string().uuid(),
      content: z.string().trim().min(1, "Comment cannot be empty").max(1000),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid comment data");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    await requireApprovedMember(db, userId);

    const comment = await db.$transaction(async (tx) => {
      const c = await tx.communityPostComment.create({
        data: {
          post_id: data.postId,
          user_id: userId,
          content: data.content,
        },
        include: {
          user: {
            select: {
              id: true,
              profile_image: true,
              community_profile: { select: { display_name: true, avatar_url: true } },
              full_name: true,
            },
          },
        },
      });

      await tx.communityPost.update({
        where: { id: data.postId },
        data: { comment_count: { increment: 1 } },
      });

      return c;
    });

    let authorName = comment.user.community_profile?.display_name;
    if (!authorName) {
      const parts = comment.user.full_name.trim().split(/\s+/);
      authorName = parts[0] ? `${parts[0]} ${parts[parts.length - 1]?.[0] || ""}.` : "Member";
    }

    return {
      success: true,
      comment: {
        id: comment.id,
        content: comment.content,
        author: {
          id: comment.user.id,
          name: authorName,
          avatarUrl:
            comment.user.community_profile?.avatar_url || comment.user.profile_image || null,
        },
        isOwner: true,
        createdAt: comment.created_at.toISOString(),
      },
    };
  });

// 22. Follow / Unfollow Member
export const toggleFollowMember = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({ targetUserId: z.string().uuid() });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Invalid user ID");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    if (userId === data.targetUserId) {
      throw new Error("You cannot follow yourself.");
    }
    await requireApprovedMember(db, userId);

    const existing = await db.communityFollow.findUnique({
      where: {
        follower_id_following_id: { follower_id: userId, following_id: data.targetUserId },
      },
    });

    if (existing) {
      await db.communityFollow.delete({ where: { id: existing.id } });
      return { success: true, isFollowing: false };
    } else {
      await db.communityFollow.create({
        data: { follower_id: userId, following_id: data.targetUserId },
      });
      return { success: true, isFollowing: true };
    }
  });

// 23. Block / Unblock Member
export const toggleBlockMember = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      targetUserId: z.string().uuid(),
      reason: z.string().max(200).optional(),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Invalid block request");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    if (userId === data.targetUserId) {
      throw new Error("You cannot block yourself.");
    }

    const existing = await db.communityBlock.findUnique({
      where: {
        blocker_id_blocked_id: { blocker_id: userId, blocked_id: data.targetUserId },
      },
    });

    if (existing) {
      await db.communityBlock.delete({ where: { id: existing.id } });
      return { success: true, isBlocked: false, message: "Member unblocked." };
    } else {
      await db.communityBlock.create({
        data: {
          blocker_id: userId,
          blocked_id: data.targetUserId,
          reason: data.reason || null,
        },
      });
      return { success: true, isBlocked: true, message: "Member blocked." };
    }
  });

// 24. Report Content / Member
export const submitContentReport = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      targetType: z.enum(["POST", "COMMENT", "MESSAGE", "USER"]),
      targetId: z.string(),
      reason: z.string().trim().min(3, "Please provide a reason for the report").max(100),
      details: z.string().trim().max(500).optional(),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid report data");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();

    await db.communityContentReport.create({
      data: {
        reporter_id: userId,
        target_type: data.targetType,
        target_id: data.targetId,
        reason: data.reason,
        details: data.details || null,
        status: "PENDING",
      },
    });

    return {
      success: true,
      message:
        "Report submitted to community moderators. Thank you for keeping Her Community safe.",
    };
  });

// 25. Moderator actions on posts (pin, delete)
export const moderatePostAction = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      postId: z.string().uuid(),
      action: z.enum(["PIN", "UNPIN", "DELETE"]),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid moderation request");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getAuthUserId();
    const post = await db.communityPost.findUnique({ where: { id: data.postId } });
    if (!post) {
      throw new Error("Post not found.");
    }

    // Owner can delete their own post
    if (data.action === "DELETE" && post.user_id === userId) {
      await db.communityPost.delete({ where: { id: data.postId } });
      return { success: true, action: "DELETED" };
    }

    // Otherwise requires moderator
    await requireModerator(db, userId);

    if (data.action === "PIN") {
      await db.communityPost.update({
        where: { id: data.postId },
        data: { is_pinned: true, pinned_at: new Date(), pinned_by_id: userId },
      });
      return { success: true, action: "PINNED" };
    } else if (data.action === "UNPIN") {
      await db.communityPost.update({
        where: { id: data.postId },
        data: { is_pinned: false, pinned_at: null, pinned_by_id: null },
      });
      return { success: true, action: "UNPINNED" };
    } else if (data.action === "DELETE") {
      await db.communityPost.update({
        where: { id: data.postId },
        data: { status: "REMOVED" },
      });
      return { success: true, action: "REMOVED" };
    }

    return { success: false, action: "NONE" };
  });
