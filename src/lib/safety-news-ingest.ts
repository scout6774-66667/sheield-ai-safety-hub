import { db } from "./db.ts";
import { validateSafeUrl } from "./ssrf.ts";
import https from "node:https";
import { URL } from "node:url";

export * from "./safety-news-utils.ts";
import {
  stripHtmlTags,
  sanitizeSensitiveHeadline,
  detectIncidentCategory,
  detectIndianLocation,
  detectLanguage,
  categorizeArticle,
  detectContentWarning,
  areTitlesDuplicate,
  isRelevantSafetyArticle,
} from "./safety-news-utils.ts";
import type { IngestedArticle, SyncResult } from "./safety-news-utils.ts";

/**
 * Approved publisher RSS/Atom feeds from verified press and government agencies across India.
 */
export const APPROVED_PUBLIC_FEEDS = [
  {
    name: "Indian Express (India)",
    url: "https://indianexpress.com/section/india/feed/",
    sourceType: "VERIFIED_PRESS",
  },
  {
    name: "Indian Express (Kolkata)",
    url: "https://indianexpress.com/section/cities/kolkata/feed/",
    sourceType: "VERIFIED_PRESS",
  },
  {
    name: "Indian Express (Delhi)",
    url: "https://indianexpress.com/section/cities/delhi/feed/",
    sourceType: "VERIFIED_PRESS",
  },
  {
    name: "The Hindu (National)",
    url: "https://www.thehindu.com/news/national/feeder/default.rss",
    sourceType: "VERIFIED_PRESS",
  },
  {
    name: "Times of India (India)",
    url: "https://timesofindia.indiatimes.com/rssfeeds/296589292.cms",
    sourceType: "VERIFIED_PRESS",
  },
  {
    name: "NDTV (National)",
    url: "https://feeds.feedburner.com/ndtvnews-top-stories",
    sourceType: "VERIFIED_PRESS",
  },
  {
    name: "The Wire",
    url: "https://thewire.in/rss",
    sourceType: "VERIFIED_PRESS",
  },
  {
    name: "Scroll.in",
    url: "https://scroll.in/feed",
    sourceType: "VERIFIED_PRESS",
  },
];

/**
 * Lightweight, robust XML item parser for RSS 2.0 and Atom feeds.
 */
export function parseFeedXml(
  xml: string,
  sourceName: string,
  sourceType: string,
): IngestedArticle[] {
  const articles: IngestedArticle[] = [];

  const isAtom = /<feed\b/i.test(xml) && !/<rss\b/i.test(xml);
  const itemPattern = isAtom ? /<entry\b[\s\S]*?<\/entry>/gi : /<item\b[\s\S]*?<\/item>/gi;
  const rawItems = xml.match(itemPattern) || [];

  for (const raw of rawItems) {
    try {
      let title = "";
      let link = "";
      let description = "";
      let pubDateStr = "";
      let thumbnailUrl: string | null = null;

      if (isAtom) {
        title = raw.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
        link = raw.match(/<link\b[^>]*href=["']([^"']+)["']/i)?.[1] || "";
        description =
          raw.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i)?.[1] ||
          raw.match(/<content\b[^>]*>([\s\S]*?)<\/content>/i)?.[1] ||
          "";
        pubDateStr =
          raw.match(/<published\b[^>]*>([\s\S]*?)<\/published>/i)?.[1] ||
          raw.match(/<updated\b[^>]*>([\s\S]*?)<\/updated>/i)?.[1] ||
          "";
      } else {
        title = raw.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
        link =
          raw.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i)?.[1] ||
          raw.match(/<guid\b[^>]*isPermaLink=["']true["']>([\s\S]*?)<\/guid>/i)?.[1] ||
          "";
        description =
          raw.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i)?.[1] ||
          raw.match(/<content:encoded\b[^>]*>([\s\S]*?)<\/content:encoded>/i)?.[1] ||
          "";
        pubDateStr =
          raw.match(/<pubDate\b[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] ||
          raw.match(/<dc:date\b[^>]*>([\s\S]*?)<\/dc:date>/i)?.[1] ||
          "";

        const enclosure = raw.match(
          /<enclosure\b[^>]*url=["']([^"']+)["'][^>]*type=["']image/i,
        )?.[1];
        const mediaThumb = raw.match(/<media:thumbnail\b[^>]*url=["']([^"']+)["']/i)?.[1];
        const mediaContent = raw.match(
          /<media:content\b[^>]*url=["']([^"']+)["'][^>]*medium=["']image/i,
        )?.[1];
        thumbnailUrl = enclosure || mediaThumb || mediaContent || null;
      }

      title = title.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
      link = link.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
      description = description.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
      pubDateStr = pubDateStr.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();

      const cleanTitle = sanitizeSensitiveHeadline(stripHtmlTags(title));
      const cleanSummary = stripHtmlTags(description);

      if (!cleanTitle || cleanTitle.length < 10 || !link || !link.startsWith("http")) {
        continue;
      }

      if (!isRelevantSafetyArticle(cleanTitle, cleanSummary, sourceName)) {
        continue;
      }

      let publishedAt = new Date();
      if (pubDateStr) {
        const parsed = new Date(pubDateStr);
        if (!isNaN(parsed.getTime())) {
          publishedAt = parsed;
        }
      }

      const truncatedSummary =
        cleanSummary.length > 800 ? cleanSummary.slice(0, 797) + "..." : cleanSummary || cleanTitle;

      const locInfo = detectIndianLocation(cleanTitle, cleanSummary, sourceName);
      const incidentInfo = detectIncidentCategory(cleanTitle, cleanSummary);
      const category = categorizeArticle(cleanTitle, cleanSummary);
      const contentWarning = detectContentWarning(`${cleanTitle} ${cleanSummary}`);
      const language = detectLanguage(`${cleanTitle} ${cleanSummary}`);

      articles.push({
        title: cleanTitle.slice(0, 200),
        summary: truncatedSummary,
        sourceName,
        sourceUrl: link,
        thumbnailUrl: thumbnailUrl && thumbnailUrl.startsWith("http") ? thumbnailUrl : null,
        locationTag: locInfo.locationTag,
        category,
        contentWarning,
        sourceType,
        publishedAt,
        status: "PUBLISHED",
        incidentCategory: incidentInfo.code,
        incidentLabel: incidentInfo.label,
        language,
        state: locInfo.state,
        city: locInfo.city,
        isDelayed: false,
      });
    } catch {
      // Continue parsing other items gracefully
    }
  }

  return articles;
}

export interface ProviderSyncResult {
  provider: string;
  articles: IngestedArticle[];
  status: "SUCCESS" | "RATE_LIMITED" | "AUTH_ERROR" | "NETWORK_ERROR" | "SKIPPED" | "ERROR";
  errorMessage?: string;
}

/**
 * Safe HTTPS request helper configured with IPv4 priority (family: 4),
 * SSRF domain checking, customizable timeouts, and standard headers.
 */
export function safeHttpRequest(
  urlStr: string,
  options: {
    headers?: Record<string, string>;
    timeoutMs?: number;
  } = {},
): Promise<{ status: number; ok: boolean; data: any; text: string }> {
  return new Promise((resolve, reject) => {
    try {
      const parsed = new URL(urlStr);
      const timeout = options.timeoutMs || 8000;
      const req = https.request(
        parsed,
        {
          method: "GET",
          headers: {
            "User-Agent": "SHEield-AI-News-Ingest/1.0 (Safety Monitoring; contact@sheield.ai)",
            Accept: "application/json, text/plain, */*",
            ...options.headers,
          },
          family: 4,
          timeout,
        },
        (res) => {
          let body = "";
          res.on("data", (chunk) => (body += chunk));
          res.on("end", () => {
            let data: any = null;
            try {
              data = JSON.parse(body);
            } catch {
              // Non-JSON content
            }
            const status = res.statusCode || 200;
            resolve({
              status,
              ok: status >= 200 && status < 300,
              data,
              text: body,
            });
          });
        },
      );

      req.on("timeout", () => {
        req.destroy();
        reject(new Error(`Request to ${parsed.hostname} timed out after ${timeout}ms.`));
      });

      req.on("error", (err) => reject(err));
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Ingests from NewsAPI.org using secure server-side credentials.
 * Queries focused crime and safety reporting across Indian states and union territories.
 */
export async function fetchFromNewsApi(): Promise<ProviderSyncResult> {
  const newsApiKey = process.env.NEWS_API_KEY;
  if (!newsApiKey || !newsApiKey.trim()) {
    return {
      provider: "NewsAPI.org",
      articles: [],
      status: "SKIPPED",
      errorMessage: "NEWS_API_KEY is not configured in server environment.",
    };
  }

  const articles: IngestedArticle[] = [];

  // Two focused query groups within NewsAPI 500-char query limit
  const queryGroups = [
    '(India OR Indian OR Delhi OR Mumbai OR Kolkata OR Bengaluru OR UP OR Kerala OR Chennai OR Hyderabad) AND (women OR woman OR girl OR female) AND (rape OR "sexual assault" OR molestation OR POCSO OR gangrape)',
    '(India OR Indian OR Delhi OR Mumbai OR Kolkata OR Bengaluru OR UP) AND (women OR woman OR girl) AND ("domestic violence" OR "dowry death" OR "acid attack" OR cyberstalking OR "women safety" OR "POSH act")',
  ];

  try {
    for (const q of queryGroups) {
      const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(q)}&language=en&sortBy=publishedAt&pageSize=20`;

      const safeCheck = await validateSafeUrl(url);
      if (!safeCheck.valid) {
        return {
          provider: "NewsAPI.org",
          articles: [],
          status: "NETWORK_ERROR",
          errorMessage: safeCheck.error || "NewsAPI endpoint blocked by SSRF security policy.",
        };
      }

      const res = await safeHttpRequest(url, {
        headers: {
          "X-Api-Key": newsApiKey.trim(),
        },
        timeoutMs: 8000,
      });

      if (res.status === 401) {
        return {
          provider: "NewsAPI.org",
          articles: [],
          status: "AUTH_ERROR",
          errorMessage: "NewsAPI authentication failed: Invalid or inactive API key.",
        };
      }

      if (res.status === 429) {
        return {
          provider: "NewsAPI.org",
          articles,
          status: "RATE_LIMITED",
          errorMessage: "NewsAPI daily request quota or rate limit reached.",
        };
      }

      if (res.status === 426) {
        return {
          provider: "NewsAPI.org",
          articles,
          status: "NETWORK_ERROR",
          errorMessage: "NewsAPI developer plan limitation.",
        };
      }

      if (!res.ok) {
        continue;
      }

      const json = res.data;
      if (!json || json.status !== "ok" || !Array.isArray(json.articles)) {
        continue;
      }

      for (const item of json.articles) {
        if (
          !item.title ||
          item.title === "[Removed]" ||
          !item.url ||
          item.url.includes("removed.com") ||
          item.description === "[Removed]"
        ) {
          continue;
        }

        const sourceName = item.source?.name ? stripHtmlTags(item.source.name) : "News Desk";
        const cleanTitle = sanitizeSensitiveHeadline(stripHtmlTags(item.title)).slice(0, 200);
        const cleanSummary = stripHtmlTags(item.description || item.content || item.title).slice(
          0,
          800,
        );

        if (!isRelevantSafetyArticle(cleanTitle, cleanSummary, sourceName)) {
          continue;
        }

        const publishedAt = item.publishedAt ? new Date(item.publishedAt) : new Date();
        const validDate = !isNaN(publishedAt.getTime()) ? publishedAt : new Date();

        const locInfo = detectIndianLocation(cleanTitle, cleanSummary, sourceName);
        const incidentInfo = detectIncidentCategory(cleanTitle, cleanSummary);
        const category = categorizeArticle(cleanTitle, cleanSummary);
        const contentWarning = detectContentWarning(`${cleanTitle} ${cleanSummary}`);
        const language = detectLanguage(`${cleanTitle} ${cleanSummary}`);

        articles.push({
          title: cleanTitle,
          summary: cleanSummary || cleanTitle,
          sourceName,
          sourceUrl: item.url,
          thumbnailUrl:
            item.urlToImage && item.urlToImage.startsWith("http") ? item.urlToImage : null,
          locationTag: locInfo.locationTag,
          category,
          contentWarning,
          sourceType: "API_NEWSAPI",
          providerId: "newsapi.org",
          publishedAt: validDate,
          status: "PUBLISHED",
          incidentCategory: incidentInfo.code,
          incidentLabel: incidentInfo.label,
          language,
          state: locInfo.state,
          city: locInfo.city,
          isDelayed: false,
        });
      }
    }

    return {
      provider: "NewsAPI.org",
      articles,
      status: "SUCCESS",
    };
  } catch (err: any) {
    const isTimeout = err.message?.includes("timed out");
    return {
      provider: "NewsAPI.org",
      articles,
      status: "NETWORK_ERROR",
      errorMessage: isTimeout
        ? "NewsAPI connection timed out after 8 seconds."
        : "Failed to connect to NewsAPI service.",
    };
  }
}

/**
 * Ingests from GNews.io using secure server-side credentials.
 * Queries focused safety incidents across India in English and Hindi,
 * observing GNews 200-char parameter limit and 1 request/sec rate limit.
 */
export async function fetchFromGNews(): Promise<ProviderSyncResult> {
  const gnewsApiKey = process.env.GNEWS_API_KEY;
  if (!gnewsApiKey || !gnewsApiKey.trim()) {
    return {
      provider: "GNews.io",
      articles: [],
      status: "SKIPPED",
      errorMessage: "GNEWS_API_KEY is not configured in server environment.",
    };
  }

  const articles: IngestedArticle[] = [];

  // 3 Focused groups respecting GNews 200-char query limit
  const queryConfigs = [
    // Group 1: English Sexual Assault & Violence
    {
      q: '(women OR woman OR girl) AND (rape OR "sexual assault" OR molestation OR POCSO OR gangrape)',
      lang: "en",
    },
    // Group 2: English Domestic, Stalking & Trafficking
    {
      q: '(women OR woman OR girl) AND ("domestic violence" OR dowry OR stalking OR cyberstalking OR trafficking)',
      lang: "en",
    },
    // Group 3: Hindi Regional Crime & Safety
    {
      q: '(महिला OR युवती OR लड़की) AND (दुष्कर्म OR छेड़छाड़ OR हत्या OR "घरेलू हिंसा" OR दहेज)',
      lang: "hi",
    },
  ];

  try {
    for (let i = 0; i < queryConfigs.length; i++) {
      const config = queryConfigs[i];

      // Enforce >= 1.1s delay between sequential calls for GNews 1 req/sec rate limit
      if (i > 0) {
        await new Promise((r) => setTimeout(r, 1100));
      }

      const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(config.q)}&country=in&lang=${config.lang}&max=10&sortby=publishedAt`;

      const safeCheck = await validateSafeUrl(url);
      if (!safeCheck.valid) {
        return {
          provider: "GNews.io",
          articles: [],
          status: "NETWORK_ERROR",
          errorMessage: safeCheck.error || "GNews endpoint blocked by SSRF security policy.",
        };
      }

      const res = await safeHttpRequest(url, {
        headers: {
          "X-Api-Key": gnewsApiKey.trim(),
        },
        timeoutMs: 8000,
      });

      if (res.status === 401 || res.status === 403) {
        return {
          provider: "GNews.io",
          articles: [],
          status: "AUTH_ERROR",
          errorMessage: "GNews authentication failed: Invalid or inactive API key.",
        };
      }

      if (res.status === 429) {
        return {
          provider: "GNews.io",
          articles,
          status: "RATE_LIMITED",
          errorMessage: "GNews request limit reached (daily quota or 1 req/sec rate limit).",
        };
      }

      if (res.status === 400) {
        continue;
      }

      if (!res.ok) {
        continue;
      }

      const json = res.data;
      if (!json || !Array.isArray(json.articles)) {
        continue;
      }

      for (const item of json.articles) {
        if (!item.title || !item.url) continue;

        const sourceName = item.source?.name ? stripHtmlTags(item.source.name) : "GNews Press";
        const cleanTitle = sanitizeSensitiveHeadline(stripHtmlTags(item.title)).slice(0, 200);
        const cleanSummary = stripHtmlTags(item.description || item.content || item.title).slice(
          0,
          800,
        );

        if (!isRelevantSafetyArticle(cleanTitle, cleanSummary, sourceName)) continue;

        const publishedAt = item.publishedAt ? new Date(item.publishedAt) : new Date();
        const validDate = !isNaN(publishedAt.getTime()) ? publishedAt : new Date();

        const locInfo = detectIndianLocation(cleanTitle, cleanSummary, sourceName);
        const incidentInfo = detectIncidentCategory(cleanTitle, cleanSummary);
        const category = categorizeArticle(cleanTitle, cleanSummary);
        const contentWarning = detectContentWarning(`${cleanTitle} ${cleanSummary}`);
        const language =
          (config.lang as "en" | "hi") || detectLanguage(`${cleanTitle} ${cleanSummary}`);

        articles.push({
          title: cleanTitle,
          summary: cleanSummary || cleanTitle,
          sourceName,
          sourceUrl: item.url,
          thumbnailUrl: item.image && item.image.startsWith("http") ? item.image : null,
          locationTag: locInfo.locationTag,
          category,
          contentWarning,
          sourceType: "API_GNEWS",
          providerId: "gnews.io",
          publishedAt: validDate,
          status: "PUBLISHED",
          incidentCategory: incidentInfo.code,
          incidentLabel: incidentInfo.label,
          language,
          state: locInfo.state,
          city: locInfo.city,
          isDelayed: true, // GNews free plan has ~12-hour indexing buffer
        });
      }
    }

    return {
      provider: "GNews.io",
      articles,
      status: "SUCCESS",
    };
  } catch (err: any) {
    const isTimeout = err.message?.includes("timed out");
    return {
      provider: "GNews.io",
      articles,
      status: "NETWORK_ERROR",
      errorMessage: isTimeout
        ? "GNews connection timed out after 8 seconds."
        : "Failed to connect to GNews service.",
    };
  }
}

/**
 * Ingests from external News APIs (NewsAPI.org & GNews.io) sequentially or safely settled.
 */
export async function fetchFromConfiguredNewsApi(): Promise<{
  articles: IngestedArticle[];
  results: ProviderSyncResult[];
}> {
  const [newsApiSettled, gnewsSettled] = await Promise.allSettled([
    fetchFromNewsApi(),
    fetchFromGNews(),
  ]);

  const results: ProviderSyncResult[] = [];
  const articles: IngestedArticle[] = [];

  if (newsApiSettled.status === "fulfilled") {
    results.push(newsApiSettled.value);
    if (newsApiSettled.value.status === "SUCCESS") {
      articles.push(...newsApiSettled.value.articles);
    }
  } else {
    results.push({
      provider: "NewsAPI.org",
      articles: [],
      status: "NETWORK_ERROR",
      errorMessage: newsApiSettled.reason?.message || "Failed to query NewsAPI.",
    });
  }

  if (gnewsSettled.status === "fulfilled") {
    results.push(gnewsSettled.value);
    if (gnewsSettled.value.status === "SUCCESS") {
      articles.push(...gnewsSettled.value.articles);
    }
  } else {
    results.push({
      provider: "GNews.io",
      articles: [],
      status: "NETWORK_ERROR",
      errorMessage: gnewsSettled.reason?.message || "Failed to query GNews.",
    });
  }

  // Sort combined articles by actual publication timestamp descending
  articles.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());

  return {
    articles,
    results,
  };
}

/**
 * Main news synchronization coordinator.
 * Queries approved public publisher RSS feeds and configured APIs across India,
 * deduplicates by canonical URL and title fingerprint,
 * and maintains atomic sync state in PostgreSQL.
 */
export async function syncSafetyNews(options?: { force?: boolean }): Promise<SyncResult> {
  const force = Boolean(options?.force);

  // 1. Concurrency and Rate Limit Protection
  let syncState: any = null;
  try {
    syncState = await db.safetyNewsSyncState.upsert({
      where: { id: "singleton" },
      create: {
        id: "singleton",
        last_status: "IDLE",
      },
      update: {},
    });
  } catch {
    // Graceful fallback
  }

  const now = Date.now();
  const lastSyncMs = syncState?.last_synced_at ? new Date(syncState.last_synced_at).getTime() : 0;
  const elapsedMinutes = (now - lastSyncMs) / (1000 * 60);

  // If sync was performed less than 3 minutes ago and not forced, return cached state
  if (!force && syncState?.last_synced_at && elapsedMinutes < 3) {
    const existingTotal = await db.safetyNewsArticle.count({ where: { status: "PUBLISHED" } });
    return {
      success: true,
      importedCount: 0,
      existingCount: existingTotal,
      totalNow: existingTotal,
      lastSyncedAt: new Date(syncState.last_synced_at).toISOString(),
      message: "Safety news is already up to date.",
      providersQueried: [],
    };
  }

  // Active sync concurrency lock: avoid overlapping runs within 45s
  const syncStateUpdatedAt = syncState?.updated_at ? new Date(syncState.updated_at).getTime() : 0;
  if (syncState?.last_status === "SYNCING" && now - syncStateUpdatedAt < 45_000 && !force) {
    const existingTotal = await db.safetyNewsArticle.count({ where: { status: "PUBLISHED" } });
    return {
      success: true,
      importedCount: 0,
      existingCount: existingTotal,
      totalNow: existingTotal,
      lastSyncedAt: syncState.last_synced_at
        ? new Date(syncState.last_synced_at).toISOString()
        : new Date().toISOString(),
      message: "Synchronization already in progress.",
      providersQueried: [],
    };
  }

  // Set state to SYNCING
  try {
    await db.safetyNewsSyncState.upsert({
      where: { id: "singleton" },
      create: { id: "singleton", last_status: "SYNCING" },
      update: { last_status: "SYNCING" },
    });
  } catch {
    // ignore
  }

  const candidates: IngestedArticle[] = [];
  const providersQueried: string[] = [];
  const providerErrors: string[] = [];
  let feedErrors = 0;

  // 2. Query Approved Public RSS Feeds and External APIs concurrently
  const feedPromises = APPROVED_PUBLIC_FEEDS.map(async (feed) => {
    try {
      const safeCheck = await validateSafeUrl(feed.url);
      if (!safeCheck.valid) return { name: feed.name, articles: [], ok: false };

      const res = await fetch(feed.url, {
        headers: {
          "User-Agent": "SHEield-AI-News-Ingest/1.0 (Safety Monitoring; contact@sheield.ai)",
          Accept: "application/rss+xml, application/xml, text/xml, */*",
        },
        signal: AbortSignal.timeout(6000),
      });

      if (!res.ok) return { name: feed.name, articles: [], ok: false };

      const xml = await res.text();
      const parsed = parseFeedXml(xml, feed.name, feed.sourceType);
      return { name: feed.name, articles: parsed, ok: true };
    } catch {
      return { name: feed.name, articles: [], ok: false };
    }
  });

  const [feedResults, apiResult] = await Promise.all([
    Promise.allSettled(feedPromises),
    fetchFromConfiguredNewsApi(),
  ]);

  // Process RSS feed results
  for (const res of feedResults) {
    if (res.status === "fulfilled" && res.value.ok) {
      candidates.push(...res.value.articles);
      providersQueried.push(res.value.name);
    } else {
      feedErrors++;
    }
  }

  // Process Configured API results
  candidates.push(...apiResult.articles);
  for (const pr of apiResult.results) {
    if (pr.status === "SUCCESS") {
      providersQueried.push(pr.provider);
    } else if (pr.status !== "SKIPPED") {
      if (pr.errorMessage) {
        providerErrors.push(`${pr.provider}: ${pr.errorMessage}`);
      }
    }
  }

  // 3. Deduplicate candidate articles by canonical URL and title fingerprint (ordered by publishedAt desc)
  candidates.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());

  const uniqueCandidates: IngestedArticle[] = [];
  const seenUrls = new Set<string>();

  for (const article of candidates) {
    if (seenUrls.has(article.sourceUrl)) continue;

    // Check cross-provider title similarity against already accepted candidates
    const isDuplicateTitle = uniqueCandidates.some((existing) =>
      areTitlesDuplicate(existing.title, article.title),
    );

    if (isDuplicateTitle) {
      continue;
    }

    seenUrls.add(article.sourceUrl);
    uniqueCandidates.push(article);
  }

  // 4. Persist into PostgreSQL Database
  let importedCount = 0;
  for (const article of uniqueCandidates) {
    try {
      const safeUrlCheck = await validateSafeUrl(article.sourceUrl);
      if (!safeUrlCheck.valid) continue;

      const metadata = {
        incidentCategory: article.incidentCategory || "ADVISORY_INVESTIGATION",
        incidentLabel: article.incidentLabel || "Safety & Rights Update",
        language: article.language || "en",
        state: article.state || null,
        city: article.city || null,
        isDelayed: Boolean(article.isDelayed),
      };

      await db.safetyNewsArticle.upsert({
        where: { source_url: article.sourceUrl },
        create: {
          title: article.title,
          summary: article.summary,
          content: JSON.stringify(metadata),
          source_name: article.sourceName,
          source_url: article.sourceUrl,
          thumbnail_url: article.thumbnailUrl,
          location_tag: article.locationTag,
          category: article.category,
          status: article.status,
          content_warning: article.contentWarning,
          source_type: article.sourceType,
          provider_id: article.providerId,
          published_at: article.publishedAt,
        },
        update: {
          summary: article.summary,
          title: article.title,
          content: JSON.stringify(metadata),
          location_tag: article.locationTag,
        },
      });
      importedCount++;
    } catch {
      // Continue on constraint or duplicate race
    }
  }

  // 5. Connect to Structured Incident Extraction Pipeline
  try {
    const { processBatchArticlesForIncidentExtraction } =
      await import("./news-incident-pipeline.server.ts");
    const candidatePayloads = uniqueCandidates.map((c) => ({
      title: c.title,
      summary: c.summary,
      content: null,
      sourceName: c.sourceName,
      sourceUrl: c.sourceUrl,
      publishedAt: c.publishedAt,
      category: c.category,
      locationTag: c.locationTag,
    }));
    await processBatchArticlesForIncidentExtraction(candidatePayloads);
  } catch {
    // Graceful degradation: incident extraction errors must never disrupt Safety News publication
  }

  const totalNow = await db.safetyNewsArticle.count({ where: { status: "PUBLISHED" } });
  const completedAt = new Date();

  const hasErrors = providerErrors.length > 0 || (feedErrors > 0 && importedCount === 0);
  const isHealthy = importedCount > 0 || totalNow > 0;

  const newStatus = !isHealthy && hasErrors ? "ERROR" : isHealthy ? "SUCCESS" : "IDLE";
  const newError = providerErrors.length > 0 ? providerErrors.join("; ") : null;

  try {
    await db.safetyNewsSyncState.upsert({
      where: { id: "singleton" },
      create: {
        id: "singleton",
        last_synced_at: isHealthy ? completedAt : syncState?.last_synced_at,
        last_status: newStatus,
        last_error: newError,
        articles_ingested: importedCount,
      },
      update: {
        last_synced_at: isHealthy ? completedAt : syncState?.last_synced_at,
        last_status: newStatus,
        last_error: newError,
        articles_ingested: importedCount,
      },
    });
  } catch {
    // ignore
  }

  return {
    success: true,
    importedCount,
    existingCount: totalNow - importedCount,
    totalNow,
    lastSyncedAt: (isHealthy
      ? completedAt
      : syncState?.last_synced_at || completedAt
    ).toISOString(),
    message:
      importedCount > 0
        ? `Successfully synchronized ${importedCount} verified India safety updates.`
        : `News is up to date (${totalNow} articles available).`,
    providersQueried,
  };
}
