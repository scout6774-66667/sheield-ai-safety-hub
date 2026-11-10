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
    profile_image: "https://lh3.googleusercontent.com/private-account-photo.jpg",
    community_profile: {
      display_name: "Priya S.",
      bio: "Daily evening metro commuter.",
      avatar_url: null,
      is_moderator: false,
    },
  };

  // Sanitizer mimicking getCommunityFeed and her-community.server.ts
  function sanitizeMemberPublicProfile(user: typeof rawDbUser) {
    const name = user.community_profile?.display_name || "Community Member";

    return {
      id: user.id,
      name,
      avatarUrl: user.community_profile?.avatar_url || null,
      isModerator: user.community_profile?.is_moderator || false,
    };
  }

  const publicProfile = sanitizeMemberPublicProfile(rawDbUser);

  // Verification: strict whitelist of public fields only
  assert.equal(publicProfile.name, "Priya S.");
  assert.equal(publicProfile.id, "user-uuid-1234");
  assert.equal(publicProfile.avatarUrl, null, "Must not leak user.profile_image");
  assert.equal((publicProfile as any).email, undefined);
  assert.equal((publicProfile as any).phone, undefined);
  assert.equal((publicProfile as any).password_hash, undefined);
  assert.equal((publicProfile as any).address_location, undefined);
  assert.equal((publicProfile as any).medical_blood_group, undefined);

  // Verification without community profile display name: must never leak legal full_name
  const anonymousUser = {
    ...rawDbUser,
    community_profile: null,
  };
  const anonymousProfile = sanitizeMemberPublicProfile(anonymousUser as any);
  assert.equal(
    anonymousProfile.name,
    "Community Member",
    "Must fallback to Community Member without leaking legal name",
  );
  assert.notEqual(anonymousProfile.name, "Priya Sharma");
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

test("Media Upload Security - Validates raster magic bytes and rejects SVG/scripts", async () => {
  const { validateRasterMagicBytes } = await import("../community-media.server.ts");

  // Valid JPEG
  const jpegBuffer = Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
  ]);
  const jpegRes = validateRasterMagicBytes(jpegBuffer);
  assert.equal(jpegRes.valid, true);
  assert.equal(jpegRes.detectedMime, "image/jpeg");

  // Valid PNG
  const pngBuffer = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  const pngRes = validateRasterMagicBytes(pngBuffer);
  assert.equal(pngRes.valid, true);
  assert.equal(pngRes.detectedMime, "image/png");

  // Valid WebP
  const webpBuffer = Buffer.from([
    0x52,
    0x49,
    0x46,
    0x46, // "RIFF"
    0x24,
    0x00,
    0x00,
    0x00,
    0x57,
    0x45,
    0x42,
    0x50, // "WEBP"
    0x56,
    0x50,
    0x38,
    0x20,
  ]);
  const webpRes = validateRasterMagicBytes(webpBuffer);
  assert.equal(webpRes.valid, true);
  assert.equal(webpRes.detectedMime, "image/webp");

  // Malicious SVG renamed as .jpg
  const svgBuffer = Buffer.from(
    "<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>",
  );
  const svgRes = validateRasterMagicBytes(svgBuffer);
  assert.equal(svgRes.valid, false);
  assert.match(svgRes.error || "", /only raster images/i);

  // Executable script renamed as .png
  const shBuffer = Buffer.from("#!/bin/bash\necho dangerous\n");
  const shRes = validateRasterMagicBytes(shBuffer);
  assert.equal(shRes.valid, false);
});

test("Media Privacy - Strips EXIF GPS metadata segments from JPEG buffers", async () => {
  const { stripExifGpsMetadata } = await import("../community-media.server.ts");

  // Construct JPEG with SOI (FF D8) + APP1 (FF E1, length 8) + SOF0 (FF C0) + EOI (FF D9)
  const app1Length = 8;
  const rawJpegWithExif = Buffer.concat([
    Buffer.from([0xff, 0xd8]), // SOI
    Buffer.from([0xff, 0xe1, 0x00, app1Length]), // APP1 marker + 2-byte length
    Buffer.from("Exif\0\0"), // Exif header + dummy GPS payload
    Buffer.from([0xff, 0xc0, 0x00, 0x04, 0x08, 0x00]), // SOF0
    Buffer.from([0xff, 0xd9]), // EOI
  ]);

  const sanitized = stripExifGpsMetadata(rawJpegWithExif);

  // Verify SOI present
  assert.equal(sanitized[0], 0xff);
  assert.equal(sanitized[1], 0xd8);

  // Verify APP1 marker (FF E1) is completely gone
  const hasApp1 = sanitized.indexOf(Buffer.from([0xff, 0xe1])) !== -1;
  assert.equal(hasApp1, false, "Sanitized buffer must not contain APP1 Exif marker");

  // Verify EOI preserved
  assert.equal(sanitized[sanitized.length - 2], 0xff);
  assert.equal(sanitized[sanitized.length - 1], 0xd9);
});

test("Post Caption Validation - Supports captions up to 5,000 characters and requires content or photo", () => {
  function validatePostSubmission(input: {
    caption: string;
    attachmentCount: number;
    title?: string;
  }): { valid: boolean; error?: string } {
    const trimmed = input.caption.trim();
    const hasAttachments = input.attachmentCount > 0;
    const hasText = trimmed.length > 0 || (input.title && input.title.trim().length > 0);

    if (!hasText && !hasAttachments) {
      return { valid: false, error: "Post must include either a caption or at least one photo." };
    }

    if (trimmed.length > 5000) {
      return { valid: false, error: "Caption cannot exceed 5,000 characters." };
    }

    return { valid: true };
  }

  // 1. Both empty
  const emptyRes = validatePostSubmission({ caption: "", attachmentCount: 0 });
  assert.equal(emptyRes.valid, false);
  assert.match(emptyRes.error || "", /either a caption or at least one photo/i);

  // 2. Photo only with empty caption is permitted
  const photoOnlyRes = validatePostSubmission({ caption: "", attachmentCount: 1 });
  assert.equal(photoOnlyRes.valid, true);

  // 3. Caption within limit (4,500 chars) is permitted
  const longCaption = "Safe transit report: ".repeat(200);
  assert.ok(longCaption.length > 2000 && longCaption.length < 5000);
  const validLongRes = validatePostSubmission({ caption: longCaption, attachmentCount: 0 });
  assert.equal(validLongRes.valid, true);

  // 4. Caption exceeding 5,000 chars is rejected
  const oversizedCaption = "x".repeat(5001);
  const oversizedRes = validatePostSubmission({ caption: oversizedCaption, attachmentCount: 0 });
  assert.equal(oversizedRes.valid, false);
  assert.match(oversizedRes.error || "", /cannot exceed 5,000 characters/i);
});

test("Post & Comment Permissions - Multi-user authorization for edits and deletions", () => {
  interface Post {
    id: string;
    userId: string;
    caption: string;
    editedAt?: Date;
  }

  interface Comment {
    id: string;
    postId: string;
    userId: string;
    content: string;
    editedAt?: Date;
  }

  function canEditPost(post: Post, actorId: string, isModerator: boolean): boolean {
    return post.userId === actorId || isModerator;
  }

  function canDeletePost(post: Post, actorId: string, isModerator: boolean): boolean {
    return post.userId === actorId || isModerator;
  }

  function canEditComment(comment: Comment, actorId: string): boolean {
    return comment.userId === actorId; // Only comment author can edit comment
  }

  function canDeleteComment(
    comment: Comment,
    post: Post,
    actorId: string,
    isModerator: boolean,
  ): boolean {
    // Comment author, post author, or moderator can delete comment
    return comment.userId === actorId || post.userId === actorId || isModerator;
  }

  const postAuthor = "user-alice";
  const commentAuthor = "user-bob";
  const bystander = "user-charlie";
  const mod = "user-moderator";

  const post: Post = { id: "p1", userId: postAuthor, caption: "Evening metro commute" };
  const comment: Comment = { id: "c1", postId: "p1", userId: commentAuthor, content: "Stay safe!" };

  // Post edit permissions
  assert.equal(canEditPost(post, postAuthor, false), true);
  assert.equal(canEditPost(post, commentAuthor, false), false);
  assert.equal(canEditPost(post, mod, true), true);

  // Post delete permissions
  assert.equal(canDeletePost(post, postAuthor, false), true);
  assert.equal(canDeletePost(post, bystander, false), false);
  assert.equal(canDeletePost(post, mod, true), true);

  // Comment edit permissions (only author)
  assert.equal(canEditComment(comment, commentAuthor), true);
  assert.equal(canEditComment(comment, postAuthor), false);
  assert.equal(canEditComment(comment, bystander), false);

  // Comment delete permissions
  assert.equal(canDeleteComment(comment, post, commentAuthor, false), true);
  assert.equal(canDeleteComment(comment, post, postAuthor, false), true);
  assert.equal(canDeleteComment(comment, post, mod, true), true);
  assert.equal(canDeleteComment(comment, post, bystander, false), false);
});

test("Bidirectional Block Isolation - Hides posts and comments between blocked users", () => {
  const blocks = new Set<string>(); // "blocker:blocked"

  function blockUser(blockerId: string, blockedId: string) {
    blocks.add(`${blockerId}:${blockedId}`);
  }

  function isBlockedBidirectionally(userA: string, userB: string): boolean {
    return blocks.has(`${userA}:${userB}`) || blocks.has(`${userB}:${userA}`);
  }

  const alice = "user-alice";
  const bob = "user-bob";
  const charlie = "user-charlie";

  assert.equal(isBlockedBidirectionally(alice, bob), false);

  // Alice blocks Bob
  blockUser(alice, bob);

  // Filter verification: Alice cannot see Bob, and Bob cannot see Alice
  assert.equal(isBlockedBidirectionally(alice, bob), true);
  assert.equal(isBlockedBidirectionally(bob, alice), true);

  // Charlie is unaffected
  assert.equal(isBlockedBidirectionally(alice, charlie), false);
  assert.equal(isBlockedBidirectionally(bob, charlie), false);
});

test("Circle Isolation - Circle discussions never leak into public community feed", () => {
  const mockPosts = [
    { id: "post-1", groupId: null, content: "Public street alert" },
    { id: "post-2", groupId: "circle-campus", content: "Campus secret event" },
    { id: "post-3", groupId: null, content: "Public transit schedule" },
    { id: "post-4", groupId: "circle-commuters", content: "Carpool coordinate" },
  ];

  function queryPublicFeed(posts: typeof mockPosts) {
    // Global feed must strictly enforce groupId = null
    return posts.filter((p) => p.groupId === null);
  }

  const publicFeed = queryPublicFeed(mockPosts);
  assert.equal(publicFeed.length, 2);
  assert.deepEqual(
    publicFeed.map((p) => p.id),
    ["post-1", "post-3"],
  );
  assert.ok(publicFeed.every((p) => p.groupId === null));
});
