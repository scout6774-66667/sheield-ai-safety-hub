/**
 * ML-Enhanced Pluggable Incident Extractor (Stage 4)
 *
 * Implements IncidentExtractorService with explicit runtime execution modes:
 * - 'rules': Default conservative rule-based extraction (Stage 1-3).
 * - 'shadow': Executes ML in parallel with rules, logging comparisons and agreement metrics
 *             without altering live extraction or route intelligence.
 * - 'ml_assisted': Emits ML-derived incident candidates backed by evidence spans when
 *                  confidence exceeds the validation-tuned abstention threshold, requiring
 *                  mandatory administrator review.
 */

import type {
  ArticleInput,
  ExtractionResult,
  IncidentExtractorService,
  ExtractedIncidentCandidate,
  IncidentReviewStatus,
} from "./incident-extraction-types.ts";
import {
  RuleBasedIncidentExtractor,
  defaultIncidentExtractor,
} from "./incident-extractor.service.ts";
import {
  defaultNewsClassifier,
  ML_MODEL_VERSION,
  ABSTENTION_CONFIDENCE_THRESHOLD,
} from "./ml-news-classifier.service.ts";
import type {
  ExtractionExecutionMode,
  ShadowModeComparison,
  MLClassificationResult,
  MLExtractionResult,
} from "./ml-news-types.ts";

// Configurable extraction mode via environment variable (defaulting to 'rules' for safety)
export function getExtractionExecutionMode(): ExtractionExecutionMode {
  const envMode = ((typeof process !== "undefined" && process.env?.NEWS_EXTRACTION_MODE) || "rules")
    .toLowerCase()
    .trim();

  if (envMode === "shadow" || envMode === "ml_assisted") {
    return envMode;
  }
  return "rules";
}

// Bounded in-memory store for shadow mode evaluations (capped to last 100 entries)
const shadowComparisonLog: ShadowModeComparison[] = [];
const MAX_SHADOW_LOG_SIZE = 100;

export function recordShadowComparison(item: ShadowModeComparison) {
  if (shadowComparisonLog.length >= MAX_SHADOW_LOG_SIZE) {
    shadowComparisonLog.shift();
  }
  shadowComparisonLog.push(item);
}

export function getShadowComparisons(): ShadowModeComparison[] {
  return [...shadowComparisonLog];
}

export function getShadowModeSummary(): {
  totalComparisons: number;
  categoryAgreementRate: number;
  relevanceAgreementRate: number;
  locationAgreementRate: number;
  averageMlConfidence: number;
  mlAbstentionRate: number;
} {
  if (shadowComparisonLog.length === 0) {
    return {
      totalComparisons: 0,
      categoryAgreementRate: 1.0,
      relevanceAgreementRate: 1.0,
      locationAgreementRate: 1.0,
      averageMlConfidence: 0.0,
      mlAbstentionRate: 0.0,
    };
  }

  let catAgree = 0;
  let relAgree = 0;
  let locAgree = 0;
  let totalConf = 0;
  let abstained = 0;

  for (const c of shadowComparisonLog) {
    if (c.categoryAgreement) catAgree++;
    if (c.relevanceAgreement) relAgree++;
    if (c.locationAgreement) locAgree++;
    totalConf += c.mlConfidence;
    if (c.mlAbstained) abstained++;
  }

  const n = shadowComparisonLog.length;
  return {
    totalComparisons: n,
    categoryAgreementRate: Number((catAgree / n).toFixed(3)),
    relevanceAgreementRate: Number((relAgree / n).toFixed(3)),
    locationAgreementRate: Number((locAgree / n).toFixed(3)),
    averageMlConfidence: Number((totalConf / n).toFixed(3)),
    mlAbstentionRate: Number((abstained / n).toFixed(3)),
  };
}

/**
 * Pluggable Hybrid Incident Extractor
 */
export class MLEnhancedIncidentExtractor implements IncidentExtractorService {
  readonly version = "2.0.0-hybrid";
  readonly extractionMethod = "ML_HYBRID_ORCHESTRATOR";

  private ruleExtractor: IncidentExtractorService;
  private mode: ExtractionExecutionMode;

  constructor(options?: {
    mode?: ExtractionExecutionMode;
    ruleExtractor?: IncidentExtractorService;
  }) {
    this.ruleExtractor = options?.ruleExtractor || defaultIncidentExtractor;
    this.mode = options?.mode || getExtractionExecutionMode();
  }

  getExecutionMode(): ExtractionExecutionMode {
    return this.mode;
  }

  setExecutionMode(mode: ExtractionExecutionMode) {
    this.mode = mode;
  }

  async extractIncident(article: ArticleInput): Promise<ExtractionResult> {
    const activeMode = this.mode;

    // Mode A: Pure Rule-Based Extraction (Stage 1-3 Default)
    if (activeMode === "rules") {
      return await this.ruleExtractor.extractIncident(article);
    }

    // Mode B: Shadow Mode
    // Runs ML alongside rules, logs comparisons, but returns pure rule-based candidate
    if (activeMode === "shadow") {
      const ruleResult = await this.ruleExtractor.extractIncident(article);

      try {
        const mlExtraction = await defaultNewsClassifier.extractEntitiesWithEvidenceAsync(article);
        const mlClass = mlExtraction.relevance;

        const ruleCat = ruleResult.candidate?.category || null;
        const mlCat = mlClass.predictedCategories[0]?.category || null;
        const catAgreement = ruleCat === mlCat;

        const ruleIsInc = Boolean(ruleResult.candidate?.isActualIncidentReport);
        const mlIsInc = mlClass.primaryLabel === "RELEVANT_INCIDENT";
        const relAgreement = ruleIsInc === mlIsInc;

        const ruleLoc = ruleResult.candidate?.locationWording || null;
        const mlLoc = mlExtraction.extractedLocation.wording || null;
        const locAgreement = Boolean(
          (!ruleLoc && !mlLoc) ||
          (ruleLoc && mlLoc && ruleLoc.toLowerCase().includes(mlLoc.toLowerCase())),
        );

        recordShadowComparison({
          articleUrl: article.sourceUrl,
          articleTitle: article.title,
          sourceName: article.sourceName,
          ruleCategory: ruleCat,
          mlCategory: mlCat,
          ruleIsIncident: ruleIsInc,
          mlRelevance: mlClass.primaryLabel,
          categoryAgreement: catAgreement,
          relevanceAgreement: relAgreement,
          ruleLocationWording: ruleLoc,
          mlLocationWording: mlLoc,
          locationAgreement: locAgreement,
          mlConfidence: mlClass.calibratedConfidence,
          mlAbstained: mlClass.isAbstained,
          ruleConfidence: ruleResult.candidate?.confidenceScore || 0.5,
          executionMode: "shadow",
          comparedAt: new Date().toISOString(),
        });
      } catch (mlErr) {
        console.warn("Notice: Shadow ML evaluation encountered transient error:", mlErr);
      }

      // Return unchanged rule result for live publication safety
      return ruleResult;
    }

    // Mode C: ML-Assisted Extraction
    // Uses ML models for candidate generation when confidence >= threshold, with rule fallback
    const mlExtraction = await defaultNewsClassifier.extractEntitiesWithEvidenceAsync(article);
    const mlClass = mlExtraction.relevance;

    // If ML is uncertain or abstains, fall back to rule-based extractor with explicit badge
    if (mlClass.isAbstained || mlClass.calibratedConfidence < ABSTENTION_CONFIDENCE_THRESHOLD) {
      const fallbackResult = await this.ruleExtractor.extractIncident(article);
      if (fallbackResult.candidate) {
        fallbackResult.candidate.extractionMethod = "RULE_FALLBACK_ML_ABSTAINED";
        fallbackResult.candidate.reviewReasons.push(
          `ML model abstained: ${mlClass.abstentionReason || "low confidence"}. Using rule-based fallback.`,
        );
      }
      return fallbackResult;
    }

    // If ML predicts non-incident with high confidence
    if (mlClass.primaryLabel !== "RELEVANT_INCIDENT") {
      return {
        success: false,
        candidate: null,
        insufficientInfoReason: `ML classified as ${mlClass.primaryLabel} (Confidence: ${(mlClass.calibratedConfidence * 100).toFixed(0)}%)`,
        rawTextAnalyzedLength: (article.title + (article.summary || "")).length,
      };
    }

    // ML predicted relevant incident with high confidence
    const topCategory = mlClass.predictedCategories[0]?.category || "OTHER";
    const loc = mlExtraction.extractedLocation;
    const temp = mlExtraction.extractedTemporal;

    const pubDate = article.publishedAt ? new Date(article.publishedAt) : new Date();
    const occurrenceDate = temp.occurrenceDateStart ? new Date(temp.occurrenceDateStart) : null;

    const reviewReasons: string[] = [
      `ML Assisted Candidate (${ML_MODEL_VERSION}, Calibrated Confidence: ${(mlClass.calibratedConfidence * 100).toFixed(0)}%)`,
    ];

    if (loc.precision === "UNKNOWN") {
      reviewReasons.push(
        "Location precision unknown; requires administrator geographic confirmation.",
      );
    }

    if (!occurrenceDate) {
      reviewReasons.push("Occurrence date not detected in evidence spans; requires verification.");
    }

    const candidate: ExtractedIncidentCandidate = {
      category: topCategory,
      categoryLabel: topCategory.replace(/_/g, " "),
      categoryExcerpt:
        mlExtraction.evidenceSpans.find((s) => s.fieldName === "category")?.text || null,

      isActualIncidentReport: true,
      nonIncidentReason: null,

      summary: article.title,

      locationWording: loc.wording,
      locality: loc.locality,
      city: loc.city,
      district: loc.district,
      state: loc.state,
      locationPrecision: loc.precision,
      locationExcerpt: loc.evidenceSpan?.text || null,
      locationIsPoliceOrCourtOnly: loc.role === "POLICE_STATION" || loc.role === "COURT",

      incidentDateStart: occurrenceDate,
      incidentDateEnd: occurrenceDate,
      incidentDateInferred: temp.isInferred,
      dateWording: temp.wording,
      dateExcerpt: temp.evidenceSpan?.text || null,
      isHistoricalCase: temp.isHistorical,
      articlePublishedAt: pubDate,

      primarySourceName: article.sourceName,
      primarySourceUrl: article.sourceUrl,

      extractionMethod: "ML_ASSISTED_V1",
      confidenceScore: mlClass.calibratedConfidence,
      confidenceIsCalibrated: true,

      reviewStatus: "PENDING_REVIEW", // Mandatory human-in-the-loop audit
      reviewReasons,
    };

    return {
      success: true,
      candidate,
      insufficientInfoReason: null,
      rawTextAnalyzedLength: (article.title + (article.summary || "")).length,
    };
  }

  async extractBatch(articles: ArticleInput[]): Promise<ExtractionResult[]> {
    const results: ExtractionResult[] = [];
    for (const a of articles) {
      results.push(await this.extractIncident(a));
    }
    return results;
  }
}

export const defaultMLEnhancedExtractor = new MLEnhancedIncidentExtractor();
