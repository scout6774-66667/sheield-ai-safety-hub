/**
 * Multilingual ML News Pipeline Data Contracts (Stage 4)
 *
 * Defines structured schemas for news relevance classification, evidence-backed
 * incident entity extraction, dataset export, shadow mode comparisons, and model governance.
 */

import type {
  ExtractedIncidentCategory,
  LocationPrecision,
  ArticleInput,
  ExtractedIncidentCandidate,
  ExtractionResult,
} from "./incident-extraction-types.ts";

export type NewsRelevanceLabel =
  | "RELEVANT_INCIDENT" // Real, recent crime/incident report affecting women/girls
  | "HISTORICAL_CASE" // Older incident, court trial, sentencing from past years
  | "POLICY_LEGAL" // Policy announcement, legal rights, welfare schemes, helpline
  | "GENERAL_ADVICE" // Safety tips, opinion, editorial, self-defense guide
  | "STATISTICS_REPORT" // Aggregate statistics, NCRB crime reports, annual summaries
  | "UNRELATED" // Completely unrelated news (sports, business, general politics)
  | "INSUFFICIENT_INFO"; // Too short, truncated, or ambiguous to classify

export type TextLanguage = "en" | "hi" | "bn" | "unknown";

export type ExtractionExecutionMode = "rules" | "shadow" | "ml_assisted";

export interface EvidenceSpan {
  text: string;
  startOffset: number;
  endOffset: number;
  fieldName: "category" | "location" | "occurrence_date" | "publication_date" | "victim_context";
  role?: "INCIDENT_SCENE" | "POLICE_STATION" | "COURT" | "HOSPITAL" | "DATELINE" | "HISTORICAL_REF";
  confidence: number;
}

export interface MLClassificationResult {
  primaryLabel: NewsRelevanceLabel;
  classProbabilities: Record<NewsRelevanceLabel, number>;
  rawScore: number;
  /**
   * Heuristic confidence score (0 - 1).
   * Note: This is an uncalibrated heuristic rule-based score, not a calibrated probabilistic model output.
   */
  heuristicConfidenceScore: number;
  /** Backwards compatibility alias for heuristicConfidenceScore */
  calibratedConfidence: number;
  isAbstained: boolean;
  abstentionReason: string | null;
  detectedLanguage: TextLanguage;
  predictedCategories: Array<{
    category: ExtractedIncidentCategory;
    probability: number;
  }>;
  modelVersion: string;
  inferenceTimestamp: string;
  is_genuine_ml?: boolean;
  inferenceLatencyMs?: number;
}

export interface MLExtractionResult {
  relevance: MLClassificationResult;
  extractedLocation: {
    wording: string | null;
    locality: string | null;
    city: string | null;
    district: string | null;
    state: string | null;
    precision: LocationPrecision;
    isDisambiguated: boolean;
    role: "INCIDENT_SCENE" | "POLICE_STATION" | "COURT" | "HOSPITAL" | "DATELINE";
    evidenceSpan: EvidenceSpan | null;
  };
  extractedTemporal: {
    wording: string | null;
    occurrenceDateStart: string | null;
    occurrenceDateEnd: string | null;
    isInferred: boolean;
    isHistorical: boolean;
    evidenceSpan: EvidenceSpan | null;
  };
  evidenceSpans: EvidenceSpan[];
  modelVersion: string;
}

export interface ShadowModeComparison {
  articleUrl: string;
  articleTitle: string;
  sourceName: string;
  ruleCategory: ExtractedIncidentCategory | null;
  mlCategory: ExtractedIncidentCategory | null;
  ruleIsIncident: boolean;
  mlRelevance: NewsRelevanceLabel;
  categoryAgreement: boolean;
  relevanceAgreement: boolean;
  ruleLocationWording: string | null;
  mlLocationWording: string | null;
  locationAgreement: boolean;
  mlConfidence: number;
  mlAbstained: boolean;
  ruleConfidence: number;
  executionMode: ExtractionExecutionMode;
  comparedAt: string;
}

export interface DatasetLabeledItem {
  id: string;
  incidentEntityId: string; // Grouping ID to prevent multi-article leakage across splits
  articleUrl: string;
  sourceName: string;
  publishedAt: string;
  language: TextLanguage;
  title: string;
  summary: string;
  contentSnippet: string; // Anonymized, victim identifiers redacted
  labels: {
    relevance: NewsRelevanceLabel;
    categories: ExtractedIncidentCategory[];
    locationWording: string | null;
    locality: string | null;
    city: string | null;
    district: string | null;
    state: string | null;
    locationPrecision: LocationPrecision;
    locationRole: "INCIDENT_SCENE" | "POLICE_STATION" | "COURT" | "HOSPITAL" | "DATELINE";
    occurrenceDateWording: string | null;
    occurrenceDateStart: string | null;
    isHistoricalCase: boolean;
    isUncertainDate: boolean;
    evidenceSpans: Array<{
      field: string;
      text: string;
      start: number;
      end: number;
      role?: string;
    }>;
  };
  provenance: {
    annotationVersion: string;
    annotatorType: "ADMIN_REVIEW" | "GOLD_ANNOTATION" | "SYNTHETIC_TEST";
    reviewerNotes?: string | null;
    reviewedAt?: string | null;
    isReviewed: boolean;
  };
  split?: "train" | "validation" | "test";
}

export interface DatasetExportManifest {
  datasetVersion: string;
  exportedAt: string;
  totalSamples: number;
  languageCounts: Record<TextLanguage, number>;
  relevanceDistribution: Record<NewsRelevanceLabel, number>;
  splitCounts: {
    train: number;
    validation: number;
    test: number;
  };
  groupCount: number; // Number of distinct incident entities
  sanitizationVerified: boolean;
}

export interface ModelEvaluationReport {
  datasetVersion: string;
  modelVersion: string;
  modelType: string;
  evaluatedAt: string;
  evaluatedSplit: "validation" | "test";
  sampleCount: number;
  metrics: {
    relevanceClassification: {
      macroPrecision: number;
      macroRecall: number;
      macroF1: number;
      weightedF1: number;
      accuracy: number;
      perClass: Record<string, { precision: number; recall: number; f1: number; support: number }>;
      confusionMatrix: number[][];
    };
    categoryClassification: {
      macroF1: number | null;
      weightedF1: number | null;
      perCategory: Record<
        string,
        { precision: number; recall: number; f1: number; support: number }
      >;
      status?: string;
    };
    extraction: {
      locationSpanF1: number | null;
      locationRoleAccuracy: number | null; // Disambiguation of crime scene vs police/court
      occurrenceDateF1: number | null;
      dateNormalizationAccuracy: number | null;
      note?: string;
    };
    perLanguage: Record<string, { count: number; macroF1: number; accuracy: number }>;
  };
  comparisonWithBaselineRules: {
    ruleF1: number;
    modelF1: number;
    f1Delta: number;
    disagreementCount: number;
    modelWinsCount: number;
    ruleWinsCount: number;
    note?: string;
  };
  calibration: {
    isCalibrated: boolean;
    calibrationMethod: "PlattScaling" | "TemperatureScaling" | "None" | string;
    expectedCalibrationError: number | null;
  };
  abstentionThreshold: number;
  acceptanceCriteriaPassed: boolean;
}
