import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { verifyJWT } from "./auth.server.ts";
import { z } from "zod";
import crypto from "node:crypto";

const COOKIE_NAME = "sheield_session";
export const MAX_PHOTO_COUNT_PER_POST = 5;
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"] as const;
export const SIGNED_URL_EXPIRY_SECONDS = 900; // 15 minutes documented window

export interface MediaStorageStatus {
  isConfigured: boolean;
  bucketName: string;
  missingVariables: string[];
  maxFilesPerPost: number;
  maxFileSizeMb: number;
  allowedFormats: string[];
  explanation: string;
}

/**
 * Checks whether server-side cloud object storage credentials exist.
 */
export function getMediaStorageStatus(): MediaStorageStatus {
  const bucketName =
    process.env.FIREBASE_STORAGE_BUCKET ||
    process.env.VITE_FIREBASE_STORAGE_BUCKET ||
    "shield-ai-ddb05.firebasestorage.app";

  const missing: string[] = [];
  const hasServiceAccountKey = Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  const hasClientEmail = Boolean(process.env.FIREBASE_CLIENT_EMAIL);
  const hasPrivateKey = Boolean(process.env.FIREBASE_PRIVATE_KEY);

  if (!hasServiceAccountKey && (!hasClientEmail || !hasPrivateKey)) {
    if (!hasServiceAccountKey) {
      missing.push(
        "FIREBASE_SERVICE_ACCOUNT_KEY or (FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY)",
      );
    }
  }

  const isConfigured = missing.length === 0;

  return {
    isConfigured,
    bucketName,
    missingVariables: missing,
    maxFilesPerPost: MAX_PHOTO_COUNT_PER_POST,
    maxFileSizeMb: 10,
    allowedFormats: ["JPEG", "PNG", "WebP"],
    explanation: isConfigured
      ? "Durable cloud object storage is active for secure community media."
      : "Cloud object storage is not configured. Missing server-side credentials: " +
        missing.join(", ") +
        ". Direct photo uploads are disabled until credentials are provided.",
  };
}

/**
 * Validates raster image magic bytes to prevent masquerading files (e.g. SVG or scripts renamed to .jpg).
 */
export function validateRasterMagicBytes(buffer: Buffer): {
  valid: boolean;
  detectedMime?: "image/jpeg" | "image/png" | "image/webp";
  error?: string;
} {
  if (!buffer || buffer.length < 12) {
    return { valid: false, error: "Image file is empty or corrupted." };
  }

  // JPEG magic: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, detectedMime: "image/jpeg" };
  }

  // PNG magic: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { valid: true, detectedMime: "image/png" };
  }

  // WebP magic: 'RIFF' at 0..3 and 'WEBP' at 8..11
  const riff = buffer.toString("ascii", 0, 4);
  const webp = buffer.toString("ascii", 8, 12);
  if (riff === "RIFF" && webp === "WEBP") {
    return { valid: true, detectedMime: "image/webp" };
  }

  return {
    valid: false,
    error:
      "Unsupported file format. Only raster images (JPEG, PNG, WebP) are permitted. SVG and executable formats are rejected for safety.",
  };
}

/**
 * Strips EXIF / GPS metadata from JPEG buffers to protect members' physical privacy.
 */
export function stripExifGpsMetadata(buffer: Buffer): Buffer {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    // Not a JPEG; PNG and WebP don't store standard EXIF in APP1 segments
    return buffer;
  }

  // Parse JPEG segments and strip APP1 (0xFFE1) which carries Exif/GPS data
  const segments: Buffer[] = [];
  let offset = 2; // skip SOI (FF D8)
  segments.push(Buffer.from([0xff, 0xd8]));

  while (offset < buffer.length - 1) {
    if (buffer[offset] !== 0xff) {
      // Reached entropy-coded scan data (SOS)
      segments.push(buffer.subarray(offset));
      break;
    }

    const marker = buffer[offset + 1];
    // Standalone markers without length: RST0-RST7, SOI, EOI, TEM
    if (
      marker === 0xd8 ||
      marker === 0xd9 ||
      (marker >= 0xd0 && marker <= 0xd7) ||
      marker === 0x01
    ) {
      segments.push(buffer.subarray(offset, offset + 2));
      offset += 2;
      continue;
    }

    if (offset + 4 > buffer.length) {
      segments.push(buffer.subarray(offset));
      break;
    }

    const length = buffer.readUInt16BE(offset + 2);
    const segmentEnd = offset + 2 + length;

    // 0xE1 is APP1 (Exif metadata containing GPS coordinates)
    // 0xE2 is APP2 (often FlashPix or ICC, keep unless Exif)
    if (marker === 0xe1) {
      // Drop Exif segment entirely to strip GPS/camera metadata
    } else {
      segments.push(buffer.subarray(offset, segmentEnd));
    }

    if (marker === 0xda) {
      // SOS (Start of Scan) - remainder is scan data
      segments.push(buffer.subarray(segmentEnd));
      break;
    }

    offset = segmentEnd;
  }

  return Buffer.concat(segments);
}

// ---------------------------------------------------------------------------
// Server Functions
// ---------------------------------------------------------------------------

/**
 * Retrieves storage capability status for the frontend composer.
 */
export const getCommunityMediaConfig = createServerFn({ method: "GET" }).handler(async () => {
  return getMediaStorageStatus();
});

/**
 * Uploads a validated image attachment into durable storage and creates a pending record.
 */
export const uploadCommunityPostMedia = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      fileName: z.string().trim().min(1).max(120),
      fileSize: z.number().int().positive().max(MAX_IMAGE_SIZE_BYTES, "Image exceeds 10 MB limit"),
      mimeType: z.enum(ALLOWED_IMAGE_MIMES),
      altText: z.string().trim().max(300).optional(),
      base64Data: z.string().min(20, "File data missing"),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid upload parameters");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db.ts");

    // Authenticate user from session
    const token = getCookie(COOKIE_NAME);
    if (!token) throw new Error("Unauthorized: Please log in to upload media.");
    const payload = await verifyJWT(token);
    if (!payload?.userId) throw new Error("Unauthorized: Invalid session.");
    const userId = payload.userId;

    // Check membership authorization: only APPROVED members can upload media
    const userProfile = await db.communityMemberProfile.findUnique({
      where: { user_id: userId },
    });
    if (!userProfile || userProfile.status !== "APPROVED") {
      throw new Error(
        userProfile?.status === "PENDING"
          ? "Membership application pending moderator review. Photo uploads are disabled."
          : "Her Community approved membership required for photo uploads.",
      );
    }

    // Check storage configuration
    const storageStatus = getMediaStorageStatus();
    if (!storageStatus.isConfigured) {
      throw new Error(storageStatus.explanation);
    }

    // Decode and validate file content
    const rawBuffer = Buffer.from(data.base64Data, "base64");
    if (rawBuffer.length > MAX_IMAGE_SIZE_BYTES) {
      throw new Error("Uploaded image exceeds the 10 MB limit.");
    }

    const rasterCheck = validateRasterMagicBytes(rawBuffer);
    if (!rasterCheck.valid || !rasterCheck.detectedMime) {
      throw new Error(rasterCheck.error || "Invalid raster image.");
    }

    // Strip EXIF / GPS metadata
    const sanitizedBuffer = stripExifGpsMetadata(rawBuffer);

    // Generate safe storage key
    const fileExt =
      rasterCheck.detectedMime === "image/png"
        ? "png"
        : rasterCheck.detectedMime === "image/webp"
          ? "webp"
          : "jpg";
    const mediaId = crypto.randomUUID();
    const storageKey = `community/media/${userId}/${mediaId}.${fileExt}`;

    // Upload to Firebase Storage Bucket
    try {
      const { getStorage } = await import("firebase-admin/storage");
      const { getFirebaseAdminAuth } = await import("./firebase-admin.server.ts");
      await getFirebaseAdminAuth();

      const bucket = getStorage().bucket(storageStatus.bucketName);
      const file = bucket.file(storageKey);

      await file.save(sanitizedBuffer, {
        contentType: rasterCheck.detectedMime,
        metadata: {
          cacheControl: "private, max-age=3600",
          uploadedBy: userId,
          originalName: data.fileName,
        },
      });
    } catch (uploadErr: any) {
      console.error("Storage upload failed:", uploadErr);
      throw new Error("Could not store image in cloud object storage: " + uploadErr.message);
    }

    // Create pending media record in database (expires in 2 hours if not attached to a post)
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
    const pending = await db.communityPendingMedia.create({
      data: {
        user_id: userId,
        storage_key: storageKey,
        file_name: data.fileName,
        mime_type: rasterCheck.detectedMime,
        file_size: sanitizedBuffer.length,
        alt_text: data.altText?.trim() || null,
        status: "PENDING",
        expires_at: expiresAt,
      },
    });

    return {
      success: true,
      pendingMediaId: pending.id,
      storageKey,
      fileName: data.fileName,
      fileSize: sanitizedBuffer.length,
      mimeType: rasterCheck.detectedMime,
      altText: data.altText || "",
    };
  });

/**
 * Removes a pending media attachment before publishing.
 */
export const removeCommunityPendingMedia = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({ pendingMediaId: z.string().uuid() });
    return schema.parse(payload);
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db.ts");
    const token = getCookie(COOKIE_NAME);
    if (!token) throw new Error("Unauthorized");
    const payload = await verifyJWT(token);
    if (!payload?.userId) throw new Error("Unauthorized");

    const record = await db.communityPendingMedia.findUnique({
      where: { id: data.pendingMediaId },
    });

    if (!record || record.user_id !== payload.userId) {
      return { success: false, message: "Record not found" };
    }

    // Delete from cloud storage if configured
    try {
      const storageStatus = getMediaStorageStatus();
      if (storageStatus.isConfigured) {
        const { getStorage } = await import("firebase-admin/storage");
        const bucket = getStorage().bucket(storageStatus.bucketName);
        await bucket.file(record.storage_key).delete({ ignoreNotFound: true });
      }
    } catch {
      // Graceful cleanup error handling
    }

    await db.communityPendingMedia.delete({ where: { id: data.pendingMediaId } });
    return { success: true };
  });

/**
 * Generates an authorized, short-lived signed URL (15-minute window) for an approved attachment.
 */
export async function getAuthorizedMediaSignedUrl(
  storageKey: string,
  viewerUserId: string,
  postId?: string,
): Promise<string | null> {
  const { db } = await import("./db.ts");

  // 1. Verify viewer is approved community member
  const viewerProfile = await db.communityMemberProfile.findUnique({
    where: { user_id: viewerUserId },
  });
  if (!viewerProfile || viewerProfile.status !== "APPROVED") {
    return null; // Deny access to unapproved or pending users
  }

  // 2. If attached to a post, verify post is published and viewer has access
  if (postId) {
    const post = await db.communityPost.findUnique({
      where: { id: postId },
      select: {
        id: true,
        status: true,
        user_id: true,
        group_id: true,
      },
    });

    if (!post || post.status !== "PUBLISHED") {
      return null;
    }

    // Verify viewer is not blocked by author
    const isBlocked = await db.communityBlock.findFirst({
      where: {
        OR: [
          { blocker_id: post.user_id, blocked_id: viewerUserId },
          { blocker_id: viewerUserId, blocked_id: post.user_id },
        ],
      },
    });
    if (isBlocked) return null;

    // Verify circle membership if post is private to a circle
    if (post.group_id) {
      const isMember = await db.communityGroupMember.findUnique({
        where: { group_id_user_id: { group_id: post.group_id, user_id: viewerUserId } },
      });
      if (!isMember) return null;
    }
  }

  // 3. Generate signed URL from cloud storage bucket
  const storageStatus = getMediaStorageStatus();
  if (!storageStatus.isConfigured) {
    return null;
  }

  try {
    const { getStorage } = await import("firebase-admin/storage");
    const bucket = getStorage().bucket(storageStatus.bucketName);
    const file = bucket.file(storageKey);

    const [url] = await file.getSignedUrl({
      action: "read",
      expires: Date.now() + SIGNED_URL_EXPIRY_SECONDS * 1000,
    });

    return url;
  } catch (err) {
    console.warn("Could not generate signed media URL:", err);
    return null;
  }
}
