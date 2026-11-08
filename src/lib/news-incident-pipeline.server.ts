import { db } from "./db.ts";
import { defaultIncidentExtractor } from "./incident-extractor.service.ts";
import { defaultMLEnhancedExtractor } from "./ml-incident-extractor.service.ts";
import type {
  ArticleInput,
  ExtractedIncidentCandidate,
  LocationPrecision,
} from "./incident-extraction-types.ts";
import { areTitlesDuplicate } from "./safety-news-utils.ts";

export interface PipelineProcessResult {
  processed: number;
  extracted: number;
  linkedToExisting: number;
  skippedNonIncident: number;
  alreadyProcessed: number;
  errors: string[];
}

/**
 * Server-side Incident Processing Pipeline
 *
 * Integrates directly with SHEield AI's news ingestion pipeline.
 * Extracts structured incidents from real incoming news articles and persists
 * them into PostgreSQL as candidates for administrative review.
 */
export async function processArticleForIncidentExtraction(
  article: ArticleInput,
  options?: { force?: boolean; extractor?: any },
): Promise<{
  extracted: boolean;
  incidentId?: string;
  action: "CREATED" | "LINKED" | "SKIPPED_EXISTING" | "SKIPPED_NON_INCIDENT" | "ERROR";
  reason?: string;
}> {
  const extractor = options?.extractor || defaultMLEnhancedExtractor;

  try {
    // 1. Idempotency Check: Has this exact source URL already been processed?
    const existingIncident = await db.newsIncident.findUnique({
      where: { primary_source_url: article.sourceUrl },
      include: { linked_sources: true },
    });

    if (existingIncident) {
      // If administrator has edited this record, preserve their corrections
      if (existingIncident.is_manually_edited && !options?.force) {
        return {
          extracted: true,
          incidentId: existingIncident.id,
          action: "SKIPPED_EXISTING",
          reason: "Article already ingested and protected by administrator review.",
        };
      }

      // Check if linked_sources has this URL
      const hasLink = existingIncident.linked_sources?.some(
        (ls: any) => ls.source_url === article.sourceUrl,
      );
      if (!hasLink) {
        try {
          await db.newsIncidentArticle.create({
            data: {
              incident_id: existingIncident.id,
              source_name: article.sourceName,
              source_url: article.sourceUrl,
              title: article.title,
              published_at: article.publishedAt ? new Date(article.publishedAt) : null,
              linked_by: "AUTOMATIC_EXTRACTION",
            },
          });
        } catch {
          // ignore unique constraint race
        }
      }

      return {
        extracted: true,
        incidentId: existingIncident.id,
        action: "SKIPPED_EXISTING",
        reason: "Article already present in incident database.",
      };
    }

    // Also check if URL exists in linked sources of another incident
    const linkedSource = await db.newsIncidentArticle.findFirst({
      where: { source_url: article.sourceUrl },
    });
    if (linkedSource) {
      return {
        extracted: true,
        incidentId: linkedSource.incident_id,
        action: "SKIPPED_EXISTING",
        reason: "Article already linked to an existing incident.",
      };
    }

    // 2. Perform Structured Incident Extraction
    const extractionResult = await extractor.extractIncident(article);

    if (!extractionResult.success || !extractionResult.candidate) {
      return {
        extracted: false,
        action: "SKIPPED_NON_INCIDENT",
        reason: extractionResult.insufficientInfoReason || "Non-incident or insufficient data.",
      };
    }

    const cand: ExtractedIncidentCandidate = extractionResult.candidate;

    // 3. Duplicate Detection / Multi-Article Linking:
    // Check if an existing incident matches on:
    // - Same specific locality (non-null)
    // - Same category
    // - Incident date within +/- 2 days
    // - High title similarity
    let targetIncidentId: string | null = null;
    let isAmbiguousDuplicate = false;
    let ambiguousMatchId: string | null = null;

    if (cand.locality && cand.incidentDateStart) {
      const dateMin = new Date(cand.incidentDateStart);
      dateMin.setDate(dateMin.getDate() - 2);
      const dateMax = new Date(cand.incidentDateStart);
      dateMax.setDate(dateMax.getDate() + 2);

      const potentialMatches = await db.newsIncident.findMany({
        where: {
          category: cand.category,
          locality: {
            equals: cand.locality,
            mode: "insensitive",
          },
          incident_date_start: {
            gte: dateMin,
            lte: dateMax,
          },
        },
        take: 3,
      });

      for (const match of potentialMatches) {
        if (areTitlesDuplicate(match.summary, cand.summary)) {
          targetIncidentId = match.id;
          break;
        } else {
          isAmbiguousDuplicate = true;
          ambiguousMatchId = match.id;
        }
      }
    }

    // If strong match found, link this article as an additional source to the existing incident
    if (targetIncidentId) {
      await db.newsIncidentArticle.create({
        data: {
          incident_id: targetIncidentId,
          source_name: article.sourceName,
          source_url: article.sourceUrl,
          title: article.title,
          published_at: article.publishedAt ? new Date(article.publishedAt) : null,
          linked_by: "AUTOMATIC_EXTRACTION",
        },
      });

      // Update safety news article reference if it exists
      try {
        await db.safetyNewsArticle.update({
          where: { source_url: article.sourceUrl },
          data: { incident_id: targetIncidentId },
        });
      } catch {
        // ignore
      }

      return {
        extracted: true,
        incidentId: targetIncidentId,
        action: "LINKED",
        reason: "Linked as corroborating source to existing incident.",
      };
    }

    // If ambiguous match, add note to review reasons for administrator decision
    const reviewReasons = [...cand.reviewReasons];
    if (isAmbiguousDuplicate && ambiguousMatchId) {
      reviewReasons.push(
        `Potential duplicate of incident #${ambiguousMatchId.slice(0, 8)} (shared locality and date range). Review for merge.`,
      );
    }

    // 4. Create new structured NewsIncident record
    const createdIncident = await db.newsIncident.create({
      data: {
        category: cand.category,
        summary: cand.summary,
        location_wording: cand.locationWording,
        locality: cand.locality,
        city: cand.city,
        district: cand.district,
        state: cand.state,
        location_precision: cand.locationPrecision,
        latitude: null, // Left null until validated geocoding
        longitude: null,
        geocoding_provenance: null,

        incident_date_start: cand.incidentDateStart,
        incident_date_end: cand.incidentDateEnd,
        incident_date_inferred: cand.incidentDateInferred,
        date_wording: cand.dateWording,
        article_published_at: cand.articlePublishedAt,

        primary_source_name: cand.primarySourceName,
        primary_source_url: cand.primarySourceUrl,

        location_excerpt: cand.locationExcerpt,
        date_excerpt: cand.dateExcerpt,
        category_excerpt: cand.categoryExcerpt,

        extraction_method: cand.extractionMethod,
        confidence_score: cand.confidenceScore,
        confidence_is_calibrated: cand.confidenceIsCalibrated,

        review_status: cand.reviewStatus,
        review_reasons: reviewReasons,
        is_manually_edited: false,

        linked_sources: {
          create: {
            source_name: cand.primarySourceName,
            source_url: cand.primarySourceUrl,
            title: article.title,
            published_at: cand.articlePublishedAt,
            linked_by: "AUTOMATIC_EXTRACTION",
          },
        },
      },
    });

    // Link in safetyNewsArticle if article already exists in DB
    try {
      await db.safetyNewsArticle.update({
        where: { source_url: article.sourceUrl },
        data: { incident_id: createdIncident.id },
      });
    } catch {
      // ignore
    }

    return {
      extracted: true,
      incidentId: createdIncident.id,
      action: "CREATED",
    };
  } catch (err: any) {
    return {
      extracted: false,
      action: "ERROR",
      reason: err?.message || String(err),
    };
  }
}

/**
 * Batch processing of articles
 */
export async function processBatchArticlesForIncidentExtraction(
  articles: ArticleInput[],
): Promise<PipelineProcessResult> {
  const result: PipelineProcessResult = {
    processed: 0,
    extracted: 0,
    linkedToExisting: 0,
    skippedNonIncident: 0,
    alreadyProcessed: 0,
    errors: [],
  };

  for (const article of articles) {
    result.processed++;
    const res = await processArticleForIncidentExtraction(article);

    if (res.action === "CREATED") {
      result.extracted++;
    } else if (res.action === "LINKED") {
      result.linkedToExisting++;
    } else if (res.action === "SKIPPED_EXISTING") {
      result.alreadyProcessed++;
    } else if (res.action === "SKIPPED_NON_INCIDENT") {
      result.skippedNonIncident++;
    } else if (res.action === "ERROR") {
      result.errors.push(`${article.title.slice(0, 40)}: ${res.reason}`);
    }
  }

  return result;
}

/**
 * Retrieval helper for future Safety Intelligence integration
 *
 * Provides approved, verified incidents with sufficient location precision
 * and date evidence for corridor/map warning layers.
 */
export async function getApprovedIncidentsForSafetyIntelligence(filters?: {
  state?: string;
  city?: string;
  minPrecision?: LocationPrecision;
  maxAgeDays?: number;
}) {
  const where: any = {
    review_status: "APPROVED",
  };

  if (filters?.state) {
    where.state = { equals: filters.state, mode: "insensitive" };
  }

  if (filters?.city) {
    where.city = { equals: filters.city, mode: "insensitive" };
  }

  if (filters?.minPrecision === "LOCALITY") {
    where.location_precision = "LOCALITY";
  }

  if (filters?.maxAgeDays) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - filters.maxAgeDays);
    where.incident_date_start = { gte: cutoff };
  }

  return db.newsIncident.findMany({
    where,
    orderBy: { incident_date_start: "desc" },
    include: {
      linked_sources: true,
      reviewed_by: {
        select: { id: true, full_name: true, email: true },
      },
    },
  });
}
