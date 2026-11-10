/**
 * Human Annotation Store & Administrator Annotation Queue (Stage 4 ML)
 *
 * Persists verified human ground-truth labels for safety news articles.
 * Enforces:
 * 1. Explicit separation of rule/model suggestions from verified human labels.
 * 2. 7-class relevance classification (RELEVANT_INCIDENT, HISTORICAL_CASE, POLICY_LEGAL,
 *    GENERAL_ADVICE, STATISTICS_REPORT, UNRELATED, INSUFFICIENT_INFO).
 * 3. Multi-label incident category assignment (SEXUAL_ASSAULT, HARASSMENT_STALKING,
 *    DOMESTIC_DOWRY, KIDNAPPING_TRAFFICKING, HOMICIDE_VIOLENCE, CYBER_HARASSMENT, OTHER).
 * 4. Audit logging and annotator provenance.
 */

import fs from "node:fs";
import path from "node:path";
import { db } from "./db.ts";
import type { NewsRelevanceLabel, TextLanguage } from "./ml-news-types.ts";
import type { ExtractedIncidentCategory } from "./incident-extraction-types.ts";
import { detectLanguage } from "./ml-news-classifier.service.ts";
import { defaultIncidentExtractor } from "./incident-extractor.service.ts";
import { isKnownSyntheticOrTestUrl } from "./evidence-validator.server.ts";

export interface HumanNewsAnnotation {
  articleId: string;
  articleUrl: string;
  incidentEntityId?: string;
  relevance: NewsRelevanceLabel;
  categories: ExtractedIncidentCategory[];
  reviewedBy: string;
  reviewedAt: string;
  reviewerNotes?: string;
  isReviewed: boolean;
}

export interface AnnotationQueueItem {
  id: string;
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  language: TextLanguage;
  suggestedRelevance: NewsRelevanceLabel;
  suggestedCategories: ExtractedIncidentCategory[];
  suggestionConfidence: number;
  isSuggestion: true;
  humanAnnotation: HumanNewsAnnotation | null;
  incidentEntityId: string;
}

const DATA_DIR = path.join(process.cwd(), "backend", "data");
const ANNOTATIONS_FILE = path.join(DATA_DIR, "news_annotations.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadAllHumanAnnotations(): Map<string, HumanNewsAnnotation> {
  ensureDataDir();
  const map = new Map<string, HumanNewsAnnotation>();
  if (!fs.existsSync(ANNOTATIONS_FILE)) {
    return map;
  }
  try {
    const raw = fs.readFileSync(ANNOTATIONS_FILE, "utf-8");
    const list: HumanNewsAnnotation[] = JSON.parse(raw);
    for (const item of list) {
      if (item.articleUrl && isKnownSyntheticOrTestUrl(item.articleUrl)) {
        continue;
      }
      if (item.articleId?.startsWith("test-")) {
        continue;
      }
      if (item.articleId) map.set(item.articleId, item);
      if (item.articleUrl) map.set(item.articleUrl, item);
    }
  } catch (err) {
    console.warn("Notice: Failed to parse news_annotations.json:", err);
  }
  return map;
}

export function saveAllHumanAnnotations(list: HumanNewsAnnotation[]): void {
  ensureDataDir();
  fs.writeFileSync(ANNOTATIONS_FILE, JSON.stringify(list, null, 2), "utf-8");
}

export async function recordHumanAnnotation(
  adminId: string,
  input: {
    articleId: string;
    relevance: NewsRelevanceLabel;
    categories: ExtractedIncidentCategory[];
    reviewerNotes?: string;
    incidentEntityId?: string;
  },
): Promise<HumanNewsAnnotation> {
  const existingMap = loadAllHumanAnnotations();
  const article = await db.safetyNewsArticle.findUnique({
    where: { id: input.articleId },
    select: { id: true, source_url: true, title: true, incident_id: true },
  });

  if (!article) {
    throw new Error(`Article not found with ID: ${input.articleId}`);
  }

  const incidentEntityId =
    input.incidentEntityId ||
    article.incident_id ||
    `entity-${Buffer.from(article.title.slice(0, 30)).toString("hex").slice(0, 12)}`;

  const annotation: HumanNewsAnnotation = {
    articleId: article.id,
    articleUrl: article.source_url,
    incidentEntityId,
    relevance: input.relevance,
    categories: input.categories,
    reviewedBy: adminId,
    reviewedAt: new Date().toISOString(),
    reviewerNotes: input.reviewerNotes,
    isReviewed: true,
  };

  existingMap.set(article.id, annotation);
  existingMap.set(article.source_url, annotation);

  // De-duplicate by articleId before saving
  const uniqueList = Array.from(
    new Map(Array.from(existingMap.values()).map((a) => [a.articleId, a])).values(),
  );

  saveAllHumanAnnotations(uniqueList);

  // Record Admin Audit Log
  try {
    await db.adminAuditLog.create({
      data: {
        admin_user_id: adminId,
        action: "ANNOTATE_NEWS_ARTICLE",
        target_type: "SAFETY_NEWS_ARTICLE",
        target_id: input.articleId,
        details_json: {
          relevance: input.relevance,
          categories: input.categories,
          notes: input.reviewerNotes,
        },
      },
    });
  } catch (err) {
    console.warn("Notice: Failed to write adminAuditLog for annotation:", err);
  }

  return annotation;
}

/**
 * Returns articles from the database with rule-based suggestions and human annotations.
 */
export async function getNewsAnnotationQueue(options?: {
  filterStatus?: "ALL" | "ANNOTATED" | "PENDING";
  limit?: number;
  offset?: number;
}): Promise<{ items: AnnotationQueueItem[]; totalCount: number; annotatedCount: number }> {
  const annotationsMap = loadAllHumanAnnotations();

  const articles = await db.safetyNewsArticle.findMany({
    select: {
      id: true,
      title: true,
      summary: true,
      content: true,
      source_name: true,
      source_url: true,
      published_at: true,
      incident_id: true,
    },
    orderBy: { published_at: "desc" },
    take: options?.limit || 100,
    skip: options?.offset || 0,
  });

  const totalCount = await db.safetyNewsArticle.count();

  const queueItems: AnnotationQueueItem[] = [];
  let annotatedCount = 0;

  for (const art of articles) {
    const existing = annotationsMap.get(art.id) || annotationsMap.get(art.source_url) || null;
    if (existing?.isReviewed) annotatedCount++;

    if (options?.filterStatus === "ANNOTATED" && !existing?.isReviewed) continue;
    if (options?.filterStatus === "PENDING" && existing?.isReviewed) continue;

    // Run deterministic rules for suggestion only (marked as suggestions!)
    const text = `${art.title}\n${art.summary}\n${art.content || ""}`;
    const lang = detectLanguage(text);

    // Compute suggestion using rules
    const ruleExt = await defaultIncidentExtractor.extractIncident({
      title: art.title,
      summary: art.summary,
      content: art.content || undefined,
      sourceUrl: art.source_url,
      sourceName: art.source_name,
      publishedAt: art.published_at,
    });

    let suggestedRel: NewsRelevanceLabel = "UNRELATED";
    let suggestedCats: ExtractedIncidentCategory[] = [];
    let conf = 0.5;

    if (ruleExt.success && ruleExt.candidate) {
      if (ruleExt.candidate.isActualIncidentReport) {
        suggestedRel = "RELEVANT_INCIDENT";
        suggestedCats = [ruleExt.candidate.category];
        conf = ruleExt.candidate.confidenceScore || 0.8;
      } else {
        suggestedRel = "HISTORICAL_CASE";
        suggestedCats = [ruleExt.candidate.category];
        conf = 0.7;
      }
    } else {
      const lower = text.toLowerCase();
      if (
        lower.includes("court") ||
        lower.includes("sentenced") ||
        lower.includes("verdict") ||
        lower.includes("convict")
      ) {
        suggestedRel = "HISTORICAL_CASE";
      } else if (
        lower.includes("helpline") ||
        lower.includes("scheme") ||
        lower.includes("ministry") ||
        lower.includes("policy")
      ) {
        suggestedRel = "POLICY_LEGAL";
      } else if (
        lower.includes("tips") ||
        lower.includes("advice") ||
        lower.includes("advisory") ||
        lower.includes("opinion")
      ) {
        suggestedRel = "GENERAL_ADVICE";
      } else if (
        lower.includes("ncrb") ||
        lower.includes("statistics") ||
        lower.includes("survey")
      ) {
        suggestedRel = "STATISTICS_REPORT";
      } else if (text.trim().length < 40) {
        suggestedRel = "INSUFFICIENT_INFO";
      } else {
        suggestedRel = "UNRELATED";
      }
    }

    const incidentEntityId =
      existing?.incidentEntityId ||
      art.incident_id ||
      `entity-${Buffer.from(art.title.slice(0, 30)).toString("hex").slice(0, 12)}`;

    queueItems.push({
      id: art.id,
      title: art.title,
      summary: art.summary,
      sourceName: art.source_name,
      sourceUrl: art.source_url,
      publishedAt: art.published_at.toISOString(),
      language: lang,
      suggestedRelevance: suggestedRel,
      suggestedCategories: suggestedCats,
      suggestionConfidence: conf,
      isSuggestion: true,
      humanAnnotation: existing,
      incidentEntityId,
    });
  }

  return {
    items: queueItems,
    totalCount,
    annotatedCount,
  };
}
