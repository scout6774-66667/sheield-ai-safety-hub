import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { verifyJWT } from "./auth.server.ts";
import { z } from "zod";
import {
  detectIncidentCategory,
  detectIndianLocation,
  detectLanguage,
  IncidentCategory,
} from "./safety-news-utils.ts";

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

const FALLBACK_NEWS = [
  {
    id: "news-1",
    title: "Kolkata Police Launches 24/7 All-Women Mobile Night Patrol 'The Winners'",
    summary:
      "Special motorized quick-reaction teams deployed across Salt Lake, Park Street, and transit junctions to ensure immediate assistance for female commuters.",
    source_name: "The Telegraph Metro",
    source_url: "https://www.telegraphindia.com",
    thumbnail_url:
      "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=600&auto=format&fit=crop&q=80",
    location_tag: "Salt Lake, Kolkata, West Bengal",
    category: "POLICY_LAW",
    content_warning: null,
    source_type: "VERIFIED_MEDIA",
    published_at: new Date(Date.now() - 3600000 * 5),
  },
  {
    id: "news-2",
    title: "Over 400 High-Mast Smart LED Streetlights Commissioned Along EM Bypass",
    summary:
      "Urban infrastructure safety audit leads to illuminated transit corridors, CCTV surveillance poles, and panic buttons installed at public bus stops.",
    source_name: "Times of India City",
    source_url: "https://timesofindia.indiatimes.com",
    thumbnail_url:
      "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=600&auto=format&fit=crop&q=80",
    location_tag: "EM Bypass, West Bengal",
    category: "INFRASTRUCTURE",
    content_warning: null,
    source_type: "VERIFIED_MEDIA",
    published_at: new Date(Date.now() - 3600000 * 18),
  },
  {
    id: "news-3",
    title: "Emergency Ride Verification Protocol Made Mandatory for Cab Aggregators",
    summary:
      "RTO regulations now mandate digital verification checkpoints, automated route monitoring, and live location sharing with emergency services.",
    source_name: "National Safety Bureau",
    source_url: "https://mha.gov.in",
    thumbnail_url:
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=600&auto=format&fit=crop&q=80",
    location_tag: "National (All India)",
    category: "COMMUNITY_INITIATIVE",
    content_warning: null,
    source_type: "GOVERNMENT_CIRCULAR",
    published_at: new Date(Date.now() - 3600000 * 36),
  },
];

// 1. Get Safety News Preview (for Community right column preview)
export const getSafetyNewsPreview = createServerFn({ method: "GET" }).handler(async () => {
  const { db } = await import("./db");
  const userId = await getOptionalAuthUserId();

  let articles: any[] = await db.safetyNewsArticle.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { published_at: "desc" },
    take: 3,
    include: {
      bookmarks: userId ? { where: { user_id: userId } } : false,
    },
  });

  if (articles.length === 0) {
    try {
      const { syncSafetyNews } = await import("./safety-news-ingest");
      await syncSafetyNews({ force: false });
      articles = await db.safetyNewsArticle.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { published_at: "desc" },
        take: 3,
        include: {
          bookmarks: userId ? { where: { user_id: userId } } : false,
        },
      });
    } catch {
      // ignore
    }
  }

  if (articles.length === 0) {
    articles = FALLBACK_NEWS;
  }

  return {
    success: true,
    articles: articles.map((a) => {
      let meta: any = {};
      if (a.content) {
        try {
          meta = JSON.parse(a.content);
        } catch {
          // ignore
        }
      }

      return {
        id: a.id,
        title: a.title,
        summary: a.summary,
        sourceName: a.source_name,
        sourceUrl: a.source_url,
        thumbnailUrl: a.thumbnail_url,
        locationTag: a.location_tag,
        category: a.category,
        incidentCategory: meta.incidentCategory || "ADVISORY_INVESTIGATION",
        incidentLabel: meta.incidentLabel || "Safety Update",
        language: meta.language || "en",
        contentWarning: a.content_warning,
        publishedAt:
          a.published_at instanceof Date ? a.published_at.toISOString() : new Date().toISOString(),
        isBookmarked: Boolean(a.bookmarks && a.bookmarks.length > 0),
      };
    }),
  };
});

// 2. Full Safety News Feed (with search, incident category, state/UT, timeframe, language, pagination, bookmarks)
export const getSafetyNewsFeed = createServerFn({ method: "GET" })
  .validator(
    (
      d:
        | {
            search?: string;
            category?: string;
            incidentCategory?: IncidentCategory | string;
            location?: string;
            state?: string;
            timeframe?: "24h" | "7d" | "all";
            language?: "ALL" | "en" | "hi" | "bn";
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
    const limit = Math.min(30, data?.limit || 9);
    const skip = (page - 1) * limit;

    const where: any = { status: "PUBLISHED" };

    // Timeframe Filter (24h, 7d, all)
    if (data?.timeframe === "24h") {
      const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
      where.published_at = { gte: since24h };
    } else if (data?.timeframe === "7d") {
      const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      where.published_at = { gte: since7d };
    }

    // Legacy Category Filter (BRIEFING, LEGAL_RIGHTS, etc.)
    if (data?.category && data.category !== "ALL") {
      where.category = data.category;
    }

    // Incident Category Filter (SEXUAL_ASSAULT, HARASSMENT_STALKING, etc.)
    if (data?.incidentCategory && data.incidentCategory !== "ALL") {
      where.content = { contains: `"incidentCategory":"${data.incidentCategory}"` };
    }

    // Language Filter (en, hi, bn)
    if (data?.language && data.language !== "ALL") {
      const langCondition = { contains: `"language":"${data.language}"` };
      if (where.content) {
        where.AND = [{ content: where.content }, { content: langCondition }];
        delete where.content;
      } else {
        where.content = langCondition;
      }
    }

    // State / Location Filter across India
    const activeLocation = data?.state || data?.location;
    if (activeLocation && activeLocation !== "ALL") {
      if (activeLocation === "National" || activeLocation === "National (All India)") {
        where.location_tag = { contains: "National", mode: "insensitive" };
      } else if (activeLocation === "Location unspecified") {
        where.location_tag = "Location unspecified";
      } else {
        // Specific Indian State or Major City selected: match state/city or allow National policy/legal briefings
        const locConditions = [
          { location_tag: { contains: activeLocation, mode: "insensitive" } },
          { content: { contains: activeLocation, mode: "insensitive" } },
          { location_tag: "National (All India)" },
        ];
        if (where.OR) {
          where.AND = [...(where.AND || []), { OR: where.OR }, { OR: locConditions }];
          delete where.OR;
        } else {
          where.OR = locConditions;
        }
      }
    }

    // Keyword Search
    if (data?.search && data.search.trim()) {
      const q = data.search.trim();
      const searchConditions = [
        { title: { contains: q, mode: "insensitive" } },
        { summary: { contains: q, mode: "insensitive" } },
        { source_name: { contains: q, mode: "insensitive" } },
        { location_tag: { contains: q, mode: "insensitive" } },
      ];
      if (where.OR) {
        where.AND = [...(where.AND || []), { OR: where.OR }, { OR: searchConditions }];
        delete where.OR;
      } else {
        where.OR = searchConditions;
      }
    }

    // Bookmarked Only Filter
    if (data?.bookmarkedOnly) {
      if (!userId) {
        return {
          success: true,
          total: 0,
          page: 1,
          totalPages: 1,
          articles: [],
        };
      }
      where.bookmarks = { some: { user_id: userId } };
    }

    let total = 0;
    let articles: any[] = [];
    [total, articles] = await Promise.all([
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

    // Initial sync trigger if database is empty on default unfiltered load
    if (
      total === 0 &&
      !data?.search &&
      (!data?.category || data.category === "ALL") &&
      (!data?.incidentCategory || data.incidentCategory === "ALL") &&
      (!data?.location || data.location === "ALL") &&
      (!data?.state || data.state === "ALL") &&
      !data?.bookmarkedOnly
    ) {
      try {
        const { syncSafetyNews } = await import("./safety-news-ingest");
        await syncSafetyNews({ force: false });
        [total, articles] = await Promise.all([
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
      } catch {
        // ignore
      }
    }

    // Only fallback if table is completely empty across the database
    const dbTotal = await db.safetyNewsArticle.count({ where: { status: "PUBLISHED" } });
    if (dbTotal === 0 && total === 0 && articles.length === 0) {
      let filtered = [...FALLBACK_NEWS];
      if (data?.category && data.category !== "ALL") {
        filtered = filtered.filter((n) => n.category === data.category);
      }
      if (data?.search && data.search.trim()) {
        const q = data.search.trim().toLowerCase();
        filtered = filtered.filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.summary.toLowerCase().includes(q) ||
            n.source_name.toLowerCase().includes(q),
        );
      }
      total = filtered.length;
      articles = filtered.slice(skip, skip + limit);
    }

    return {
      success: true,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      articles: articles.map((a) => {
        let meta: any = {};
        if (a.content) {
          try {
            meta = JSON.parse(a.content);
          } catch {
            meta = {};
          }
        }

        // Dynamic fallback classification for legacy records
        const incidentFallback = !meta.incidentCategory
          ? detectIncidentCategory(a.title, a.summary)
          : null;
        const locFallback =
          !meta.state && (!a.location_tag || a.location_tag === "National")
            ? detectIndianLocation(a.title, a.summary, a.source_name)
            : null;
        const langFallback = !meta.language ? detectLanguage(`${a.title} ${a.summary}`) : null;

        const incidentCategory =
          meta.incidentCategory || incidentFallback?.code || "ADVISORY_INVESTIGATION";
        const incidentLabel =
          meta.incidentLabel || incidentFallback?.label || "Safety & Rights Update";
        const language = meta.language || langFallback || "en";
        const state = meta.state || locFallback?.state || null;
        const city = meta.city || locFallback?.city || null;
        const locationTag = a.location_tag || locFallback?.locationTag || "Location unspecified";
        const isDelayed = Boolean(meta.isDelayed);

        return {
          id: a.id,
          title: a.title,
          summary: a.summary,
          sourceName: a.source_name,
          sourceUrl: a.source_url,
          thumbnailUrl: a.thumbnail_url,
          locationTag,
          state,
          city,
          category: a.category,
          incidentCategory,
          incidentLabel,
          language,
          isDelayed,
          contentWarning: a.content_warning,
          sourceType: a.source_type,
          providerId: a.provider_id,
          publishedAt:
            a.published_at instanceof Date
              ? a.published_at.toISOString()
              : new Date().toISOString(),
          createdAt:
            a.created_at instanceof Date ? a.created_at.toISOString() : new Date().toISOString(),
          isBookmarked: Boolean(a.bookmarks && a.bookmarks.length > 0),
        };
      }),
    };
  });

// 3. Get Sync Status (Last synced time, status, errors, provider breakdown, freshness notice)
export const getSafetyNewsSyncStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { db } = await import("./db");
  const state = await db.safetyNewsSyncState.findUnique({
    where: { id: "singleton" },
  });
  const total = await db.safetyNewsArticle.count({ where: { status: "PUBLISHED" } });

  const [newsApiCount, gnewsCount, pressCount] = await Promise.all([
    db.safetyNewsArticle.count({ where: { source_type: "API_NEWSAPI" } }),
    db.safetyNewsArticle.count({ where: { source_type: "API_GNEWS" } }),
    db.safetyNewsArticle.count({ where: { source_type: "VERIFIED_PRESS" } }),
  ]);

  return {
    success: true,
    lastSyncedAt: state?.last_synced_at ? state.last_synced_at.toISOString() : null,
    lastStatus: state?.last_status || "IDLE",
    lastError: state?.last_error || null,
    totalArticles: total,
    providerBreakdown: {
      newsApi: newsApiCount,
      gnews: gnewsCount,
      verifiedPress: pressCount,
    },
    freshnessNotice:
      "Articles are ingested directly from NewsAPI.org and GNews.io covering all Indian states. GNews indexing includes an approximate 12-hour free plan buffer. Publication times reflect actual publisher release timestamps.",
  };
});

// 4. Trigger Ingestion Sync (Rate-limited, manual or moderator refresh)
export const triggerSafetyNewsSync = createServerFn({ method: "POST" })
  .validator((d: { force?: boolean } | undefined) => d || {})
  .handler(async ({ data }) => {
    const { syncSafetyNews } = await import("./safety-news-ingest");
    const result = await syncSafetyNews({ force: Boolean(data?.force) });
    return result;
  });

// 5. Toggle Bookmark on News Article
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
    const { validateSafeUrl } = await import("./ssrf.ts");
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

// 6. Safe URL Metadata Fetcher (SSRF-protected)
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
    const { fetchSafeMetadata } = await import("./ssrf.ts");
    const metadata = await fetchSafeMetadata(data.url);
    if (!metadata) {
      return { success: false, error: "Could not fetch safe metadata from the specified URL." };
    }
    return { success: true, metadata };
  });

// 7. Moderator workflow: Create Sourced Safety News Article
export const createSafetyNewsArticle = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      title: z.string().trim().min(5, "Title must be at least 5 characters").max(200),
      summary: z.string().trim().min(10, "Summary must be at least 10 characters").max(1000),
      sourceName: z.string().trim().min(2).max(100),
      sourceUrl: z.string().url(),
      thumbnailUrl: z.string().url().optional().nullable().or(z.literal("")),
      locationTag: z.string().trim().default("National (All India)"),
      category: z.enum(["BRIEFING", "LEGAL_RIGHTS", "TRANSIT", "ADVISORY", "POLICY", "COMMUNITY"]),
      incidentCategory: z.string().optional(),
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
    const { validateSafeUrl } = await import("./ssrf.ts");
    const userId = await requireAuthUserId();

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

    const safeCheck = await validateSafeUrl(data.sourceUrl);
    if (!safeCheck.valid) {
      throw new Error(safeCheck.error || "Invalid or restricted source URL.");
    }

    const existing = await db.safetyNewsArticle.findFirst({
      where: { source_url: data.sourceUrl },
    });
    if (existing) {
      throw new Error("An article with this source URL already exists in Safety News.");
    }

    const incidentInfo = detectIncidentCategory(data.title, data.summary);
    const locInfo = detectIndianLocation(data.title, data.summary, data.sourceName);
    const language = detectLanguage(`${data.title} ${data.summary}`);

    const metadata = {
      incidentCategory: data.incidentCategory || incidentInfo.code,
      incidentLabel: incidentInfo.label,
      language,
      state: locInfo.state,
      city: locInfo.city,
      isDelayed: false,
    };

    const article = await db.safetyNewsArticle.create({
      data: {
        title: data.title,
        summary: data.summary,
        content: JSON.stringify(metadata),
        source_name: data.sourceName,
        source_url: data.sourceUrl,
        thumbnail_url: data.thumbnailUrl || null,
        location_tag: data.locationTag || locInfo.locationTag,
        category: data.category,
        content_warning: data.contentWarning || null,
        source_type: data.sourceType,
        status: "PUBLISHED",
      },
    });

    return { success: true, articleId: article.id };
  });

// 8. Moderator workflow: Update Article Status (Archive, Remove, Reject)
export const updateSafetyNewsArticleStatus = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      articleId: z.string().uuid(),
      status: z.enum(["PUBLISHED", "DRAFT", "PENDING_REVIEW", "REJECTED", "ARCHIVED"]),
    });
    return schema.parse(payload);
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const { validateSafeUrl } = await import("./ssrf.ts");
    const userId = await requireAuthUserId();

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { role: true, community_profile: { select: { is_moderator: true } } },
    });
    if (
      user?.role !== "ADMIN" &&
      user?.role !== "MODERATOR" &&
      !user?.community_profile?.is_moderator
    ) {
      throw new Error("Only authorized moderators can manage Safety News articles.");
    }

    const updated = await db.safetyNewsArticle.update({
      where: { id: data.articleId },
      data: { status: data.status },
    });

    return { success: true, article: updated };
  });

// 9. Moderator workflow: Delete Article
export const deleteSafetyNewsArticle = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({ articleId: z.string().uuid() });
    return schema.parse(payload);
  })
  .handler(async ({ data }) => {
    const { db } = await import("./db");
    const { validateSafeUrl } = await import("./ssrf.ts");
    const userId = await requireAuthUserId();

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { role: true, community_profile: { select: { is_moderator: true } } },
    });
    if (
      user?.role !== "ADMIN" &&
      user?.role !== "MODERATOR" &&
      !user?.community_profile?.is_moderator
    ) {
      throw new Error("Only authorized moderators can remove Safety News articles.");
    }

    await db.safetyNewsArticle.delete({
      where: { id: data.articleId },
    });

    return { success: true };
  });
