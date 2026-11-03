import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { verifyJWT } from "./auth.server";
import { validateSafeUrl, fetchSafeMetadata } from "./ssrf";
import { z } from "zod";

const COOKIE_NAME = "sheield_session";

async function getOptionalAuthUserId(): Promise<string | null> {
  const token = getCookie(COOKIE_NAME);
  if (!token) return null;
  const payload = await verifyJWT(token);
  return payload?.userId || null;
}

async function requireAuthUserId(): Promise<string> {
  const userId = await getOptionalAuthUserId();
  if (!userId) {
    throw new Error("Unauthorized: Please log in.");
  }
  return userId;
}

// 1. Get Safety News Preview (for Community right column preview)
export const getSafetyNewsPreview = createServerFn({ method: "GET" }).handler(async () => {
  const { db } = await import("./db");
  const userId = await getOptionalAuthUserId();

  const articles = await db.safetyNewsArticle.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { published_at: "desc" },
    take: 3,
    include: {
      bookmarks: userId ? { where: { user_id: userId } } : false,
    },
  });

  return {
    success: true,
    articles: articles.map((a) => ({
      id: a.id,
      title: a.title,
      summary: a.summary,
      sourceName: a.source_name,
      sourceUrl: a.source_url,
      thumbnailUrl: a.thumbnail_url,
      locationTag: a.location_tag,
      category: a.category,
      contentWarning: a.content_warning,
      publishedAt: a.published_at.toISOString(),
      isBookmarked: Boolean(a.bookmarks && a.bookmarks.length > 0),
    })),
  };
});

// 2. Full Safety News Feed (with search, category, location, pagination, bookmarks)
export const getSafetyNewsFeed = createServerFn({ method: "GET" })
  .validator(
    (
      d:
        | {
            search?: string;
            category?: string;
            location?: string;
            bookmarkedOnly?: boolean;
            page?: number;
            limit?: number;
          }
        | undefined,
    ) => d || {},
  )
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await getOptionalAuthUserId();

    const page = Math.max(1, data?.page || 1);
    const limit = Math.min(20, data?.limit || 10);
    const skip = (page - 1) * limit;

    const where: any = { status: "PUBLISHED" };

    if (data?.category && data.category !== "ALL") {
      where.category = data.category;
    }

    if (data?.location && data.location !== "ALL") {
      where.location_tag = { contains: data.location, mode: "insensitive" };
    }

    if (data?.search && data.search.trim()) {
      const q = data.search.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { summary: { contains: q, mode: "insensitive" } },
        { source_name: { contains: q, mode: "insensitive" } },
      ];
    }

    if (data?.bookmarkedOnly && userId) {
      where.bookmarks = { some: { user_id: userId } };
    }

    const [total, articles] = await Promise.all([
      db.safetyNewsArticle.count({ where }),
      db.safetyNewsArticle.findMany({
        where,
        orderBy: { published_at: "desc" },
        skip,
        take: limit,
        include: {
          bookmarks: userId ? { where: { user_id: userId } } : false,
        },
      }),
    ]);

    return {
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      articles: articles.map((a) => ({
        id: a.id,
        title: a.title,
        summary: a.summary,
        sourceName: a.source_name,
        sourceUrl: a.source_url,
        thumbnailUrl: a.thumbnail_url,
        locationTag: a.location_tag,
        category: a.category,
        contentWarning: a.content_warning,
        sourceType: a.source_type,
        publishedAt: a.published_at.toISOString(),
        isBookmarked: Boolean(a.bookmarks && a.bookmarks.length > 0),
      })),
    };
  });

// 3. Toggle Bookmark on News Article
export const toggleNewsBookmark = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({ articleId: z.string().uuid() });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Invalid article ID");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await requireAuthUserId();

    const existing = await db.safetyNewsBookmark.findUnique({
      where: {
        article_id_user_id: {
          article_id: data.articleId,
          user_id: userId,
        },
      },
    });

    if (existing) {
      await db.safetyNewsBookmark.delete({ where: { id: existing.id } });
      return { success: true, isBookmarked: false };
    } else {
      await db.safetyNewsBookmark.create({
        data: { article_id: data.articleId, user_id: userId },
      });
      return { success: true, isBookmarked: true };
    }
  });

// 4. Safe URL Metadata Fetcher (SSRF-protected)
export const fetchUrlMetadata = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({ url: z.string().url() });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error("Invalid URL format");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const metadata = await fetchSafeMetadata(data.url);
    if (!metadata) {
      return { success: false, error: "Could not fetch safe metadata from the specified URL." };
    }
    return { success: true, metadata };
  });

// 5. Moderator workflow: Create Sourced Safety News Article
export const createSafetyNewsArticle = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      title: z.string().trim().min(5, "Title must be at least 5 characters").max(200),
      summary: z.string().trim().min(10, "Summary must be at least 10 characters").max(1000),
      sourceName: z.string().trim().min(2).max(100),
      sourceUrl: z.string().url(),
      thumbnailUrl: z.string().url().optional().nullable().or(z.literal("")),
      locationTag: z.string().trim().default("National"),
      category: z.enum(["BRIEFING", "LEGAL_RIGHTS", "TRANSIT", "ADVISORY", "POLICY", "COMMUNITY"]),
      contentWarning: z.string().trim().max(200).optional().nullable(),
      sourceType: z.string().trim().default("VERIFIED_PRESS"),
    });
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid article data");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const userId = await requireAuthUserId();

    // Check user is admin/moderator
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { role: true, community_profile: { select: { is_moderator: true } } },
    });
    if (
      user?.role !== "ADMIN" &&
      user?.role !== "MODERATOR" &&
      !user?.community_profile?.is_moderator
    ) {
      throw new Error("Only authorized moderators can publish Safety News.");
    }

    // SSRF verification
    const safeCheck = await validateSafeUrl(data.sourceUrl);
    if (!safeCheck.valid) {
      throw new Error(safeCheck.error || "Invalid or restricted source URL.");
    }

    // Deduplication check
    const existing = await db.safetyNewsArticle.findFirst({
      where: { source_url: data.sourceUrl },
    });
    if (existing) {
      throw new Error("An article with this source URL already exists in Safety News.");
    }

    const article = await db.safetyNewsArticle.create({
      data: {
        title: data.title,
        summary: data.summary,
        source_name: data.sourceName,
        source_url: data.sourceUrl,
        thumbnail_url: data.thumbnailUrl || null,
        location_tag: data.locationTag,
        category: data.category,
        content_warning: data.contentWarning || null,
        source_type: data.sourceType,
        status: "PUBLISHED",
      },
    });

    return { success: true, articleId: article.id };
  });
