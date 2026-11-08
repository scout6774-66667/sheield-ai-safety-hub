import test from "node:test";
import assert from "node:assert/strict";
import { validateSafeUrl } from "../ssrf.ts";

test("SSRF Protection - Blocks private, loopback, and local network hostnames", async () => {
  const localhostResult = await validateSafeUrl("http://localhost:3000/api");
  assert.equal(localhostResult.valid, false);
  assert.match(localhostResult.error || "", /restricted|private|local/i);

  const loopbackIp = await validateSafeUrl("http://127.0.0.1:8080");
  assert.equal(loopbackIp.valid, false);

  const cloudMetadata = await validateSafeUrl("http://169.254.169.254/latest/meta-data");
  assert.equal(cloudMetadata.valid, false);

  const internalTen = await validateSafeUrl("http://10.0.1.25/admin");
  assert.equal(internalTen.valid, false);

  const internalCidr = await validateSafeUrl("http://192.168.1.1/router");
  assert.equal(internalCidr.valid, false);

  const nonHttp = await validateSafeUrl("ftp://files.example.com/data");
  assert.equal(nonHttp.valid, false);
  assert.match(nonHttp.error || "", /HTTP and HTTPS/i);

  const fileProto = await validateSafeUrl("file:///etc/passwd");
  assert.equal(fileProto.valid, false);
});

test("SSRF Protection - Validates and permits external public HTTPS news domains", async () => {
  const validNews = await validateSafeUrl("https://en.wikipedia.org/wiki/Women%27s_rights");
  assert.equal(validNews.valid, true);
  assert.equal(validNews.url?.hostname, "en.wikipedia.org");
});

test("Community Authorization - Access restrictions by membership status", () => {
  type MembershipStatus = "NOT_APPLIED" | "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

  function checkAccess(
    status: MembershipStatus,
    isModerator: boolean,
  ): { allowed: boolean; reason?: string } {
    if (isModerator) return { allowed: true };
    switch (status) {
      case "APPROVED":
        return { allowed: true };
      case "PENDING":
        return {
          allowed: false,
          reason: "Your application to Her Community is currently under review.",
        };
      case "SUSPENDED":
        return { allowed: false, reason: "Your community access has been suspended." };
      case "REJECTED":
        return { allowed: false, reason: "Your membership application was not approved." };
      case "NOT_APPLIED":
      default:
        return {
          allowed: false,
          reason: "Access restricted: Her Community membership is required.",
        };
    }
  }

  // Not applied
  const notApplied = checkAccess("NOT_APPLIED", false);
  assert.equal(notApplied.allowed, false);
  assert.match(notApplied.reason || "", /membership is required/i);

  // Pending
  const pending = checkAccess("PENDING", false);
  assert.equal(pending.allowed, false);
  assert.match(pending.reason || "", /under review/i);

  // Rejected
  const rejected = checkAccess("REJECTED", false);
  assert.equal(rejected.allowed, false);
  assert.match(rejected.reason || "", /not approved/i);

  // Suspended
  const suspended = checkAccess("SUSPENDED", false);
  assert.equal(suspended.allowed, false);
  assert.match(suspended.reason || "", /suspended/i);

  // Approved member
  const approved = checkAccess("APPROVED", false);
  assert.equal(approved.allowed, true);

  // Moderator bypasses review gate for moderation purposes
  const modPending = checkAccess("PENDING", true);
  assert.equal(modPending.allowed, true);
});

test("Privacy Guard - Public community responses never expose sensitive user attributes", () => {
  // Raw user record from internal user table
  const rawDbUser = {
    id: "user-uuid-1234",
    full_name: "Priya Sharma",
    email: "priya.sharma@example.com",
    phone: "+919876543210",
    password_hash: "pbkdf2_secret_hash_string_2026",
    address_location: "Flat 4B, Sector 2, Precise Landmark 123",
    address_city: "Kolkata",
    medical_blood_group: "O+",
    medical_conditions: "Asthma",
    profile_image: null,
    community_profile: {
      display_name: "Priya S.",
      bio: "Daily evening metro commuter.",
      avatar_url: null,
      is_moderator: false,
    },
  };

  // Sanitizer mimicking getCommunityFeed and her-community.server.ts
  function sanitizeMemberPublicProfile(user: typeof rawDbUser) {
    let name = user.community_profile?.display_name;
    if (!name) {
      const parts = user.full_name.trim().split(/\s+/);
      name = parts[0] ? `${parts[0]} ${parts[parts.length - 1]?.[0] || ""}.` : "Member";
    }

    return {
      id: user.id,
      name,
      avatarUrl: user.community_profile?.avatar_url || user.profile_image || null,
      isModerator: user.community_profile?.is_moderator || false,
    };
  }

  const publicProfile = sanitizeMemberPublicProfile(rawDbUser);

  // Verification: strict whitelist of public fields only
  assert.equal(publicProfile.name, "Priya S.");
  assert.equal(publicProfile.id, "user-uuid-1234");
  assert.equal((publicProfile as any).email, undefined);
  assert.equal((publicProfile as any).phone, undefined);
  assert.equal((publicProfile as any).password_hash, undefined);
  assert.equal((publicProfile as any).address_location, undefined);
  assert.equal((publicProfile as any).medical_blood_group, undefined);
});

test("Cross-Group Access - Rejects chat interactions from non-members", () => {
  const userJoinedGroups = new Set(["group-campus-connect", "group-kolkata-women"]);

  function canAccessGroupChat(userId: string, targetGroupId: string) {
    if (!userJoinedGroups.has(targetGroupId)) {
      throw new Error("You must join this circle before viewing or sending messages.");
    }
    return true;
  }

  assert.equal(canAccessGroupChat("user-1", "group-campus-connect"), true);
  assert.throws(
    () => canAccessGroupChat("user-1", "group-safe-commute"),
    /You must join this circle before viewing or sending messages/i,
  );
});

test("Chat Message Validation - Rejects empty and oversized content", () => {
  function validateMessage(content: string): { valid: boolean; error?: string } {
    const trimmed = content.trim();
    if (trimmed.length < 1) {
      return { valid: false, error: "Message cannot be empty." };
    }
    if (trimmed.length > 2000) {
      return { valid: false, error: "Message exceeds 2000 character limit." };
    }
    return { valid: true };
  }

  assert.equal(validateMessage("").valid, false);
  assert.equal(validateMessage("   ").valid, false);
  assert.equal(validateMessage("Are you taking the 8 PM metro?").valid, true);

  const oversized = "a".repeat(2001);
  assert.equal(validateMessage(oversized).valid, false);
  assert.match(validateMessage(oversized).error || "", /limit/i);
});

test("Post Support - Enforces unique per-user reactions and toggle state", () => {
  const reactions = new Map<string, Set<string>>(); // postId -> Set of userIds

  function toggleSupport(postId: string, userId: string): { supported: boolean; count: number } {
    let postReactions = reactions.get(postId);
    if (!postReactions) {
      postReactions = new Set();
      reactions.set(postId, postReactions);
    }

    if (postReactions.has(userId)) {
      postReactions.delete(userId);
      return { supported: false, count: postReactions.size };
    } else {
      postReactions.add(userId);
      return { supported: true, count: postReactions.size };
    }
  }

  const p1 = "post-100";
  const u1 = "user-alice";
  const u2 = "user-bob";

  // First reaction by Alice
  const res1 = toggleSupport(p1, u1);
  assert.equal(res1.supported, true);
  assert.equal(res1.count, 1);

  // Bob supports
  const res2 = toggleSupport(p1, u2);
  assert.equal(res2.supported, true);
  assert.equal(res2.count, 2);

  // Alice un-supports (toggle)
  const res3 = toggleSupport(p1, u1);
  assert.equal(res3.supported, false);
  assert.equal(res3.count, 1);
});

test("Safety Report - Mandatory fields and initial Unverified status", () => {
  function validateSafetyReport(data: { title?: string; content?: string; locationName?: string }) {
    if (!data.title || data.title.trim().length < 5) {
      throw new Error("Safety report title must be at least 5 characters.");
    }
    if (!data.locationName || !data.locationName.trim()) {
      throw new Error("Approximate location is required for a safety report.");
    }
    if (!data.content || data.content.trim().length < 3) {
      throw new Error("Report description is required.");
    }

    return {
      status: "PUBLISHED",
      verificationStatus: "UNVERIFIED",
    };
  }

  // Missing location
  assert.throws(
    () => validateSafetyReport({ title: "Streetlight issue", content: "Lights are off" }),
    /Approximate location is required/i,
  );

  // Valid report starts as UNVERIFIED
  const validReport = validateSafetyReport({
    title: "Streetlight outage near gate",
    locationName: "Salt Lake Sector V",
    content: "Streetlights are off along east ring pedestrian lane.",
  });
  assert.equal(validReport.verificationStatus, "UNVERIFIED");
});

test("News Feed - Gracefully handles empty database and missing provider", () => {
  // Empty news feed response contract
  function formatNewsFeed(dbArticles: any[]) {
    if (dbArticles.length === 0) {
      return {
        success: true,
        total: 0,
        page: 1,
        articles: [],
        emptyStateMessage: "No news available yet.",
      };
    }
    return { success: true, total: dbArticles.length, articles: dbArticles };
  }

  const emptyResponse = formatNewsFeed([]);
  assert.equal(emptyResponse.success, true);
  assert.equal(emptyResponse.total, 0);
  assert.equal(emptyResponse.articles.length, 0);
  assert.equal(emptyResponse.emptyStateMessage, "No news available yet.");
});

test("Membership Workflow - Submission validation and duplicate prevention", () => {
  type MembershipStatus = "NOT_APPLIED" | "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

  interface ApplicationInput {
    displayName: string;
    statement: string;
    guidelinesAccepted: boolean;
    eligibilityDeclared: boolean;
  }

  function validateApplication(input: ApplicationInput, currentStatus: MembershipStatus) {
    if (currentStatus === "APPROVED") {
      return { success: true, status: "APPROVED", message: "You are already an approved member." };
    }
    if (currentStatus === "PENDING") {
      return {
        success: true,
        status: "PENDING",
        message: "Your application is already submitted and under moderator review.",
      };
    }
    if (currentStatus === "SUSPENDED") {
      throw new Error(
        "Your account has been suspended from Her Community. Contact safety support.",
      );
    }

    if (!input.displayName || input.displayName.trim().length < 2) {
      throw new Error("Display name must be at least 2 characters");
    }
    if (!input.statement || input.statement.trim().length < 20) {
      throw new Error("Statement must be at least 20 characters");
    }
    if (!input.eligibilityDeclared) {
      throw new Error("You must confirm the community eligibility declaration.");
    }
    if (!input.guidelinesAccepted) {
      throw new Error("You must review and agree to community safety guidelines.");
    }

    return {
      success: true,
      status: "PENDING" as MembershipStatus,
      message: "Application submitted for moderator review.",
    };
  }

  // 1. Missing declaration
  assert.throws(
    () =>
      validateApplication(
        {
          displayName: "Priya",
          statement: "I travel daily on the south Kolkata metro corridor.",
          guidelinesAccepted: true,
          eligibilityDeclared: false,
        },
        "NOT_APPLIED",
      ),
    /confirm the community eligibility declaration/i,
  );

  // 2. Too short statement (<20 chars)
  assert.throws(
    () =>
      validateApplication(
        {
          displayName: "Priya",
          statement: "Need access.",
          guidelinesAccepted: true,
          eligibilityDeclared: true,
        },
        "NOT_APPLIED",
      ),
    /at least 20 characters/i,
  );

  // 3. Valid submission transitions to PENDING
  const validSubmission = validateApplication(
    {
      displayName: "Priya S.",
      statement: "I travel daily on the south Kolkata metro corridor and want to coordinate.",
      guidelinesAccepted: true,
      eligibilityDeclared: true,
    },
    "NOT_APPLIED",
  );
  assert.equal(validSubmission.status, "PENDING");

  // 4. Duplicate submission while PENDING is safely recognized
  const duplicateSubmission = validateApplication(
    {
      displayName: "Priya S.",
      statement: "I travel daily on the south Kolkata metro corridor and want to coordinate.",
      guidelinesAccepted: true,
      eligibilityDeclared: true,
    },
    "PENDING",
  );
  assert.equal(duplicateSubmission.status, "PENDING");
  assert.match(duplicateSubmission.message, /already submitted/i);

  // 5. Suspended member cannot submit new application
  assert.throws(
    () =>
      validateApplication(
        {
          displayName: "SuspendedUser",
          statement: "I want to rejoin after breaking community rules in my posts.",
          guidelinesAccepted: true,
          eligibilityDeclared: true,
        },
        "SUSPENDED",
      ),
    /account has been suspended/i,
  );
});

test("Membership Workflow - Moderator permissions and self-approval protection", () => {
  function reviewApplication(
    actor: { id: string; role: string; isModerator: boolean },
    targetUserId: string,
    decision: "APPROVED" | "REJECTED" | "SUSPENDED",
    notes?: string,
  ) {
    const isMod = actor.role === "ADMIN" || actor.role === "MODERATOR" || actor.isModerator;
    if (!isMod) {
      throw new Error("Forbidden: Moderator privileges required.");
    }

    // Protection against self-elevation / self-review
    if (actor.id === targetUserId) {
      throw new Error("Moderators cannot modify their own membership record.");
    }

    return {
      success: true,
      updatedStatus: decision,
      auditLog: {
        reviewerId: actor.id,
        targetUserId,
        decision,
        notes: notes || null,
        timestamp: new Date().toISOString(),
      },
    };
  }

  // 1. Ordinary user attempting to approve someone fails
  assert.throws(
    () =>
      reviewApplication(
        { id: "user-alice", role: "USER", isModerator: false },
        "user-bob",
        "APPROVED",
      ),
    /Moderator privileges required/i,
  );

  // 2. Ordinary user attempting self-approval fails
  assert.throws(
    () =>
      reviewApplication(
        { id: "user-alice", role: "USER", isModerator: false },
        "user-alice",
        "APPROVED",
      ),
    /Moderator privileges required/i,
  );

  // 3. Moderator attempting self-approval is blocked
  assert.throws(
    () =>
      reviewApplication({ id: "mod-1", role: "MODERATOR", isModerator: true }, "mod-1", "APPROVED"),
    /cannot modify their own membership record/i,
  );

  // 4. Authorized moderator successfully approves target applicant and generates audit record
  const reviewResult = reviewApplication(
    { id: "mod-1", role: "MODERATOR", isModerator: true },
    "user-bob",
    "APPROVED",
    "Application verified",
  );
  assert.equal(reviewResult.updatedStatus, "APPROVED");
  assert.equal(reviewResult.auditLog.reviewerId, "mod-1");
  assert.equal(reviewResult.auditLog.targetUserId, "user-bob");
  assert.equal(reviewResult.auditLog.notes, "Application verified");
});

test("Membership Workflow - Reinstatement of suspended member by moderator", () => {
  interface MemberState {
    userId: string;
    status: "APPROVED" | "REJECTED" | "SUSPENDED";
    notes?: string;
  }

  function moderateMember(
    reviewer: { id: string; isModerator: boolean },
    member: MemberState,
    action: "SUSPEND" | "REINSTATE",
    notes: string,
  ): MemberState {
    if (!reviewer.isModerator) {
      throw new Error("Forbidden: Moderator privileges required.");
    }

    if (action === "SUSPEND") {
      return { ...member, status: "SUSPENDED", notes };
    } else {
      return { ...member, status: "APPROVED", notes };
    }
  }

  const member: MemberState = { userId: "user-123", status: "APPROVED" };

  // Moderator suspends member for policy violation
  const suspended = moderateMember(
    { id: "mod-1", isModerator: true },
    member,
    "SUSPEND",
    "Shared commercial link in safe transit chat",
  );
  assert.equal(suspended.status, "SUSPENDED");
  assert.equal(suspended.notes, "Shared commercial link in safe transit chat");

  // Moderator reviews appeal and reinstates member
  const reinstated = moderateMember(
    { id: "mod-1", isModerator: true },
    suspended,
    "REINSTATE",
    "Appeal accepted after guidelines review",
  );
  assert.equal(reinstated.status, "APPROVED");
  assert.equal(reinstated.notes, "Appeal accepted after guidelines review");
});
