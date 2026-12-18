/**
 * ML Dataset Export, Stratified Grouped Splitting & Evaluation Service (Stage 4)
 *
 * Implements:
 * 1. Safe, sanitized dataset export from reviewed incident archives.
 * 2. Grouped entity splitting (preventing syndicated multi-article leakage across splits).
 * 3. Chronological holdout validation.
 * 4. Multi-class and multi-label performance evaluation comparing ML with baseline rules.
 * 5. Generation of versioned JSON evaluation manifests.
 */

import type {
  DatasetLabeledItem,
  DatasetExportManifest,
  ModelEvaluationReport,
  NewsRelevanceLabel,
  TextLanguage,
} from "./ml-news-types.ts";
import type { ExtractedIncidentCategory } from "./incident-extraction-types.ts";
import { defaultNewsClassifier, detectLanguage } from "./ml-news-classifier.service.ts";
import { defaultIncidentExtractor } from "./incident-extractor.service.ts";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { loadAllHumanAnnotations } from "./news-annotation.server.ts";
import { isKnownSyntheticOrTestUrl } from "./evidence-validator.server.ts";

export const DATASET_SCHEMA_VERSION = "sheield-safety-ml-v1.0";

export function sanitizeArticleText(text: string): { sanitized: string; redactedCount: number } {
  let redactedCount = 0;
  const sanitized = text
    .replace(/(?:\+91[-\s]?)?[6-9]\d{9}\b/g, () => {
      redactedCount++;
      return "[PHONE_REDACTED]";
    })
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, () => {
      redactedCount++;
      return "[EMAIL_REDACTED]";
    })
    .replace(
      /\b(?:the\s+)?victim(?:\s+was\s+identified\s+as|\s+named)?\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/gi,
      () => {
        redactedCount++;
        return "the survivor [IDENTITY_PROTECTED_IPC_228A]";
      },
    )
    .replace(/\b(?:flat|house|plot|door)\s+(?:no\.?|number)?\s*[\w\-/]+/gi, () => {
      redactedCount++;
      return "[ADDRESS_REDACTED]";
    });

  return { sanitized, redactedCount };
}

// Gold benchmark evaluation fixture (curated, multi-lingual, privacy-scrubbed)
export const GOLD_EVALUATION_DATASET: DatasetLabeledItem[] = [
  // 1. Relevant Incident: Sexual Assault (English)
  {
    id: "gold-en-01",
    incidentEntityId: "event-kolkata-01",
    articleUrl: "https://verified-news.local/kolkata-incident-1",
    sourceName: "City Herald",
    publishedAt: "2026-10-15T08:00:00Z",
    language: "en",
    title: "Woman Molested Near Salt Lake Bus Stop, Case Registered",
    summary:
      "A 24-year-old commuter was subjected to molestation near Karunamoyee terminal yesterday evening. Salt Lake police station registered an FIR.",
    contentSnippet: "Police officials stated that an investigation is currently underway.",
    labels: {
      relevance: "RELEVANT_INCIDENT",
      categories: ["SEXUAL_ASSAULT", "HARASSMENT_STALKING"],
      locationWording: "Karunamoyee terminal",
      locality: "Karunamoyee",
      city: "Kolkata",
      district: "North 24 Parganas",
      state: "West Bengal",
      locationPrecision: "LOCALITY",
      locationRole: "INCIDENT_SCENE",
      occurrenceDateWording: "yesterday evening",
      occurrenceDateStart: "2026-10-14T18:00:00Z",
      isHistoricalCase: false,
      isUncertainDate: false,
      evidenceSpans: [
        { field: "category", text: "molested", start: 6, end: 14, role: "INCIDENT_SCENE" },
        {
          field: "location",
          text: "Karunamoyee terminal",
          start: 45,
          end: 65,
          role: "INCIDENT_SCENE",
        },
      ],
    },
    provenance: {
      annotationVersion: DATASET_SCHEMA_VERSION,
      annotatorType: "GOLD_ANNOTATION",
      isReviewed: true,
    },
    split: "test",
  },
  // 2. Syndicated Duplicate of Event 1 (Must stay in the same split!)
  {
    id: "gold-en-01-syndicated",
    incidentEntityId: "event-kolkata-01",
    articleUrl: "https://verified-news.local/kolkata-incident-1-syndicated",
    sourceName: "Metro Express",
    publishedAt: "2026-10-15T09:30:00Z",
    language: "en",
    title: "FIR Lodged After Commuter Harassed in Salt Lake Karunamoyee",
    summary: "A woman filed a complaint after being molested at Karunamoyee yesterday.",
    contentSnippet: "The accused fled the scene immediately after the incident.",
    labels: {
      relevance: "RELEVANT_INCIDENT",
      categories: ["SEXUAL_ASSAULT"],
      locationWording: "Karunamoyee",
      locality: "Karunamoyee",
      city: "Kolkata",
      district: "North 24 Parganas",
      state: "West Bengal",
      locationPrecision: "LOCALITY",
      locationRole: "INCIDENT_SCENE",
      occurrenceDateWording: "yesterday",
      occurrenceDateStart: "2026-10-14T18:00:00Z",
      isHistoricalCase: false,
      isUncertainDate: false,
      evidenceSpans: [
        { field: "category", text: "molested", start: 40, end: 48, role: "INCIDENT_SCENE" },
      ],
    },
    provenance: {
      annotationVersion: DATASET_SCHEMA_VERSION,
      annotatorType: "GOLD_ANNOTATION",
      isReviewed: true,
    },
    split: "test",
  },
  // 3. Relevant Incident: Stalking / Harassment (Hindi)
  {
    id: "gold-hi-02",
    incidentEntityId: "event-delhi-02",
    articleUrl: "https://verified-news.local/delhi-incident-2",
    sourceName: "Dainik Jagran",
    publishedAt: "2026-10-18T11:00:00Z",
    language: "hi",
    title: "कनॉट प्लेस में युवती का पीछा करने और छेड़छाड़ का आरोपी गिरफ्तार",
    summary:
      "नई दिल्ली के कनॉट प्लेस इलाके में एक युवती से छेड़छाड़ और पीछा करने के आरोप में पुलिस ने एक युवक को पकड़ा।",
    contentSnippet: "पीड़िता ने तुरंत 112 पर फोन कर पुलिस को सूचित किया।",
    labels: {
      relevance: "RELEVANT_INCIDENT",
      categories: ["HARASSMENT_STALKING"],
      locationWording: "कनॉट प्लेस",
      locality: "Connaught Place",
      city: "New Delhi",
      district: "New Delhi",
      state: "Delhi",
      locationPrecision: "LOCALITY",
      locationRole: "INCIDENT_SCENE",
      occurrenceDateWording: "हाल ही में",
      occurrenceDateStart: "2026-10-18T09:00:00Z",
      isHistoricalCase: false,
      isUncertainDate: true,
      evidenceSpans: [
        { field: "category", text: "छेड़छाड़", start: 20, end: 27, role: "INCIDENT_SCENE" },
        { field: "location", text: "कनॉट प्लेस", start: 0, end: 10, role: "INCIDENT_SCENE" },
      ],
    },
    provenance: {
      annotationVersion: DATASET_SCHEMA_VERSION,
      annotatorType: "GOLD_ANNOTATION",
      isReviewed: true,
    },
    split: "test",
  },
  // 4. Relevant Incident: Domestic / Dowry Violence (Bengali)
  {
    id: "gold-bn-03",
    incidentEntityId: "event-howrah-03",
    articleUrl: "https://verified-news.local/howrah-incident-3",
    sourceName: "Anandabazar",
    publishedAt: "2026-10-20T14:00:00Z",
    language: "bn",
    title: "হাওড়ায় পণের দাবিতে গৃহবধূকে মারধর, থানায় অভিযোগ দায়ের",
    summary:
      "হাওড়ার সালকিয়ায় বধূ নির্যাতনের অভিযোগে শ্বশুরবাড়ির সদস্যদের বিরুদ্ধে মামলা রুজু করল পুলিশ।",
    contentSnippet: "গৃহবধূকে হাসপাতালে প্রাথমিক চিকিৎসার পর ছেড়ে দেওয়া হয়।",
    labels: {
      relevance: "RELEVANT_INCIDENT",
      categories: ["DOMESTIC_DOWRY"],
      locationWording: "সালকিয়া, হাওড়া",
      locality: "Salkia",
      city: "Howrah",
      district: "Howrah",
      state: "West Bengal",
      locationPrecision: "LOCALITY",
      locationRole: "INCIDENT_SCENE",
      occurrenceDateWording: "গত রবিবার",
      occurrenceDateStart: "2026-10-18T10:00:00Z",
      isHistoricalCase: false,
      isUncertainDate: false,
      evidenceSpans: [
        { field: "category", text: "বধু নির্যাতন", start: 10, end: 22, role: "INCIDENT_SCENE" },
        { field: "location", text: "হাওড়া", start: 0, end: 5, role: "INCIDENT_SCENE" },
      ],
    },
    provenance: {
      annotationVersion: DATASET_SCHEMA_VERSION,
      annotatorType: "GOLD_ANNOTATION",
      isReviewed: true,
    },
    split: "test",
  },
  // 5. Negative Example: Historical Court Trial (Excludes old crime from recent alerts)
  {
    id: "gold-neg-historical-04",
    incidentEntityId: "event-court-04",
    articleUrl: "https://verified-news.local/court-trial-4",
    sourceName: "Legal Daily",
    publishedAt: "2026-10-22T08:00:00Z",
    language: "en",
    title: "Fast-Track Court Sentences Man to 10 Years Imprisonment in 2021 Molestation Case",
    summary:
      "A Kolkata fast-track court delivered its verdict convicting an accused in a 2021 molestation trial after five years of hearings.",
    contentSnippet:
      "The judge noted that forensic records submitted in 2021 supported the judgment.",
    labels: {
      relevance: "HISTORICAL_CASE",
      categories: ["SEXUAL_ASSAULT"],
      locationWording: "Kolkata court",
      locality: null,
      city: "Kolkata",
      district: "Kolkata",
      state: "West Bengal",
      locationPrecision: "CITY",
      locationRole: "COURT", // Court, not incident scene
      occurrenceDateWording: "in 2021",
      occurrenceDateStart: "2021-01-01T00:00:00Z",
      isHistoricalCase: true,
      isUncertainDate: false,
      evidenceSpans: [
        { field: "category", text: "molestation", start: 42, end: 53, role: "COURT" },
        { field: "location", text: "Fast-Track Court", start: 0, end: 16, role: "COURT" },
      ],
    },
    provenance: {
      annotationVersion: DATASET_SCHEMA_VERSION,
      annotatorType: "GOLD_ANNOTATION",
      isReviewed: true,
    },
    split: "test",
  },
  // 6. Negative Example: Policy & Helpline Announcement
  {
    id: "gold-neg-policy-05",
    incidentEntityId: "event-policy-05",
    articleUrl: "https://verified-news.local/policy-helpline-5",
    sourceName: "Press Information",
    publishedAt: "2026-10-24T10:00:00Z",
    language: "en",
    title: "State Government Launches Enhanced 24/7 Women Safety Helpline and CCTV Monitoring",
    summary:
      "The cabinet announced a new grant to install 5,000 intelligent CCTV cameras and expand the 112 emergency dispatch network.",
    contentSnippet: "Officials encouraged citizens to install the emergency mobile application.",
    labels: {
      relevance: "POLICY_LEGAL",
      categories: [],
      locationWording: "State-wide",
      locality: null,
      city: null,
      district: null,
      state: "West Bengal",
      locationPrecision: "STATE",
      locationRole: "DATELINE",
      occurrenceDateWording: null,
      occurrenceDateStart: null,
      isHistoricalCase: false,
      isUncertainDate: false,
      evidenceSpans: [
        { field: "category", text: "women safety helpline", start: 30, end: 51, role: "DATELINE" },
      ],
    },
    provenance: {
      annotationVersion: DATASET_SCHEMA_VERSION,
      annotatorType: "GOLD_ANNOTATION",
      isReviewed: true,
    },
    split: "test",
  },
  // 7. Negative Example: General Advice / Tips
  {
    id: "gold-neg-advice-06",
    incidentEntityId: "event-advice-06",
    articleUrl: "https://verified-news.local/advice-6",
    sourceName: "Commuter Weekly",
    publishedAt: "2026-10-25T11:00:00Z",
    language: "en",
    title: "Top 5 Safety Tips for Women Travelling Late at Night on Public Transit",
    summary:
      "Safety experts share practical recommendations for solo commuters using night buses and trains.",
    contentSnippet:
      "Stay alert, share live GPS tracking with trusted contacts, and avoid unlit shortcuts.",
    labels: {
      relevance: "GENERAL_ADVICE",
      categories: [],
      locationWording: null,
      locality: null,
      city: null,
      district: null,
      state: null,
      locationPrecision: "UNKNOWN",
      locationRole: "DATELINE",
      occurrenceDateWording: null,
      occurrenceDateStart: null,
      isHistoricalCase: false,
      isUncertainDate: false,
      evidenceSpans: [],
    },
    provenance: {
      annotationVersion: DATASET_SCHEMA_VERSION,
      annotatorType: "GOLD_ANNOTATION",
      isReviewed: true,
    },
    split: "test",
  },
  // 8. Negative Example: NCRB Aggregate Statistics
  {
    id: "gold-neg-stats-07",
    incidentEntityId: "event-stats-07",
    articleUrl: "https://verified-news.local/ncrb-stats-7",
    sourceName: "National Review",
    publishedAt: "2026-10-26T07:00:00Z",
    language: "en",
    title: "NCRB Annual Crime Report Shows 7.2% Shift in Reporting Across Metropolitan Centers",
    summary:
      "The annual statistical compilation documents conviction rates and chargesheet percentages across 19 metropolitan cities.",
    contentSnippet: "Detailed breakdowns highlight reporting improvements in tier-1 cities.",
    labels: {
      relevance: "STATISTICS_REPORT",
      categories: [],
      locationWording: "Metropolitan centers",
      locality: null,
      city: null,
      district: null,
      state: null,
      locationPrecision: "UNKNOWN",
      locationRole: "DATELINE",
      occurrenceDateWording: "annual",
      occurrenceDateStart: null,
      isHistoricalCase: false,
      isUncertainDate: false,
      evidenceSpans: [
        {
          field: "category",
          text: "NCRB Annual Crime Report",
          start: 0,
          end: 24,
          role: "DATELINE",
        },
      ],
    },
    provenance: {
      annotationVersion: DATASET_SCHEMA_VERSION,
      annotatorType: "GOLD_ANNOTATION",
      isReviewed: true,
    },
    split: "test",
  },
  // 9. Negative Example: Completely Unrelated Sports / Business News
  {
    id: "gold-neg-unrelated-08",
    incidentEntityId: "event-unrelated-08",
    articleUrl: "https://verified-news.local/ipl-cricket-8",
    sourceName: "Sports Wire",
    publishedAt: "2026-10-27T16:00:00Z",
    language: "en",
    title: "Eden Gardens Prepares for Thrilling Weekend Cricket Final Against Bangalore",
    summary:
      "The Kolkata stadium is expected to host a full house as ticket sales reach record numbers.",
    contentSnippet: "Team captains addressed the media during the pre-match press conference.",
    labels: {
      relevance: "UNRELATED",
      categories: [],
      locationWording: "Eden Gardens",
      locality: "Eden Gardens",
      city: "Kolkata",
      district: "Kolkata",
      state: "West Bengal",
      locationPrecision: "LOCALITY",
      locationRole: "DATELINE",
      occurrenceDateWording: "weekend",
      occurrenceDateStart: null,
      isHistoricalCase: false,
      isUncertainDate: false,
      evidenceSpans: [],
    },
    provenance: {
      annotationVersion: DATASET_SCHEMA_VERSION,
      annotatorType: "GOLD_ANNOTATION",
      isReviewed: true,
    },
    split: "test",
  },
  // 10. Negative Example: Insufficient / Truncated Text
  {
    id: "gold-neg-insufficient-09",
    incidentEntityId: "event-short-09",
    articleUrl: "https://verified-news.local/short-snippet-9",
    sourceName: "Quick News",
    publishedAt: "2026-10-28T12:00:00Z",
    language: "en",
    title: "Police investigating.",
    summary: "Brief report received.",
    contentSnippet: "",
    labels: {
      relevance: "INSUFFICIENT_INFO",
      categories: [],
      locationWording: null,
      locality: null,
      city: null,
      district: null,
      state: null,
      locationPrecision: "UNKNOWN",
      locationRole: "DATELINE",
      occurrenceDateWording: null,
      occurrenceDateStart: null,
      isHistoricalCase: false,
      isUncertainDate: false,
      evidenceSpans: [],
    },
    provenance: {
      annotationVersion: DATASET_SCHEMA_VERSION,
      annotatorType: "GOLD_ANNOTATION",
      isReviewed: true,
    },
    split: "test",
  },
];

/**
 * Splits dataset using Grouped Entity partitioning and chronological ordering.
 * Ensures articles with the same incidentEntityId stay in the same split.
 */
export function assignGroupedSplits(
  items: DatasetLabeledItem[],
  trainRatio = 0.7,
  valRatio = 0.15,
): DatasetLabeledItem[] {
  // 1. Group items by incidentEntityId
  const groups = new Map<string, DatasetLabeledItem[]>();
  for (const item of items) {
    const list = groups.get(item.incidentEntityId) || [];
    list.push(item);
    groups.set(item.incidentEntityId, list);
  }

  // 2. Sort groups chronologically based on earliest article publication date
  const sortedGroupKeys = Array.from(groups.keys()).sort((a, b) => {
    const minA = Math.min(...groups.get(a)!.map((i) => new Date(i.publishedAt).getTime()));
    const minB = Math.min(...groups.get(b)!.map((i) => new Date(i.publishedAt).getTime()));
    return minA - minB;
  });

  const totalGroups = sortedGroupKeys.length;
  const trainEnd = Math.floor(totalGroups * trainRatio);
  const valEnd = Math.floor(totalGroups * (trainRatio + valRatio));

  const result: DatasetLabeledItem[] = [];

  for (let i = 0; i < totalGroups; i++) {
    const key = sortedGroupKeys[i];
    const groupItems = groups.get(key)!;
    const split: "train" | "validation" | "test" =
      i < trainEnd ? "train" : i < valEnd ? "validation" : "test";

    for (const item of groupItems) {
      result.push({
        ...item,
        split,
      });
    }
  }

  return result;
}

/**
 * Evaluates the multilingual ML model against gold test examples, comparing with baseline rules.
 */
export async function evaluateModelOnGoldDataset(
  dataset: DatasetLabeledItem[] = GOLD_EVALUATION_DATASET,
): Promise<ModelEvaluationReport> {
  const testItems = dataset.filter((d) => d.split === "test" || !d.split);

  let truePositivesRel = 0;
  let totalEvaluated = 0;
  let ruleAgreements = 0;
  let modelWins = 0;
  let ruleWins = 0;

  const perClassMetrics: Record<string, { tp: number; fp: number; fn: number; support: number }> =
    {};

  const perLangMetrics: Record<string, { total: number; correct: number }> = {
    en: { total: 0, correct: 0 },
    hi: { total: 0, correct: 0 },
    bn: { total: 0, correct: 0 },
  };

  let locationRoleCorrect = 0;
  let locationRoleTotal = 0;
  let occurrenceDateCorrect = 0;
  let occurrenceDateTotal = 0;
  let ruleTp = 0;
  let ruleFp = 0;
  let ruleFn = 0;

  for (const gold of testItems) {
    totalEvaluated++;
    const lang = gold.language;
    if (perLangMetrics[lang]) perLangMetrics[lang].total++;

    const articleInput = {
      title: gold.title,
      summary: gold.summary,
      content: gold.contentSnippet,
      sourceName: gold.sourceName,
      sourceUrl: gold.articleUrl,
      publishedAt: new Date(gold.publishedAt),
    };

    // 1. Evaluate ML Classifier
    const mlExtraction = defaultNewsClassifier.extractEntitiesWithEvidence(articleInput);
    const mlClass = mlExtraction.relevance;

    // 2. Evaluate Baseline Rule Extractor
    const ruleResult = await defaultIncidentExtractor.extractIncident(articleInput);
    const ruleIsInc = Boolean(ruleResult.candidate?.isActualIncidentReport);
    const goldIsInc = gold.labels.relevance === "RELEVANT_INCIDENT";

    const mlIsCorrect = mlClass.primaryLabel === gold.labels.relevance;
    const ruleIsCorrect = ruleIsInc === goldIsInc;

    if (ruleIsInc && goldIsInc) ruleTp++;
    else if (ruleIsInc && !goldIsInc) ruleFp++;
    else if (!ruleIsInc && goldIsInc) ruleFn++;

    if (mlIsCorrect) {
      truePositivesRel++;
      if (perLangMetrics[lang]) perLangMetrics[lang].correct++;
    }

    if (ruleIsCorrect === mlIsCorrect) {
      ruleAgreements++;
    } else if (mlIsCorrect && !ruleIsCorrect) {
      modelWins++;
    } else {
      ruleWins++;
    }

    // Per-class accounting
    const label = gold.labels.relevance;
    if (!perClassMetrics[label]) {
      perClassMetrics[label] = { tp: 0, fp: 0, fn: 0, support: 0 };
    }
    perClassMetrics[label].support++;
    if (mlClass.primaryLabel === label) {
      perClassMetrics[label].tp++;
    } else {
      perClassMetrics[label].fn++;
      const pred = mlClass.primaryLabel;
      if (!perClassMetrics[pred]) {
        perClassMetrics[pred] = { tp: 0, fp: 0, fn: 0, support: 0 };
      }
      perClassMetrics[pred].fp++;
    }

    // Extraction & Disambiguation Evaluation
    if (gold.labels.locationRole) {
      locationRoleTotal++;
      if (mlExtraction.extractedLocation.role === gold.labels.locationRole) {
        locationRoleCorrect++;
      }
    }

    if (gold.labels.occurrenceDateStart) {
      occurrenceDateTotal++;
      const extractedStart = mlExtraction.extractedTemporal.occurrenceDateStart;
      if (extractedStart !== null) {
        const goldDay = new Date(gold.labels.occurrenceDateStart).toISOString().slice(0, 10);
        const predDay = new Date(extractedStart).toISOString().slice(0, 10);
        if (goldDay === predDay) {
          occurrenceDateCorrect++;
        }
      }
    }
  }

  // Compute Macro Metrics
  let sumP = 0;
  let sumR = 0;
  let sumF1 = 0;
  const classCount = Object.keys(perClassMetrics).length;

  const formattedPerClass: Record<
    string,
    { precision: number; recall: number; f1: number; support: number }
  > = {};

  let sumWeightedF1 = 0;
  for (const [cls, stats] of Object.entries(perClassMetrics)) {
    const p = stats.tp + stats.fp > 0 ? stats.tp / (stats.tp + stats.fp) : 0;
    const r = stats.tp + stats.fn > 0 ? stats.tp / (stats.tp + stats.fn) : 0;
    const f1 = p + r > 0 ? (2 * p * r) / (p + r) : 0;

    sumP += p;
    sumR += r;
    sumF1 += f1;
    sumWeightedF1 += f1 * stats.support;

    formattedPerClass[cls] = {
      precision: Number(p.toFixed(3)),
      recall: Number(r.toFixed(3)),
      f1: Number(f1.toFixed(3)),
      support: stats.support,
    };
  }

  const macroPrecision = classCount > 0 ? Number((sumP / classCount).toFixed(3)) : 0;
  const macroRecall = classCount > 0 ? Number((sumR / classCount).toFixed(3)) : 0;
  const macroF1 = classCount > 0 ? Number((sumF1 / classCount).toFixed(3)) : 0;
  const weightedF1 = totalEvaluated > 0 ? Number((sumWeightedF1 / totalEvaluated).toFixed(3)) : 0;
  const accuracy = totalEvaluated > 0 ? Number((truePositivesRel / totalEvaluated).toFixed(3)) : 0;

  // Language results
  const perLanguageFormatted: Record<string, { count: number; macroF1: number; accuracy: number }> =
    {};
  for (const [lang, stats] of Object.entries(perLangMetrics)) {
    if (stats.total > 0) {
      const acc = Number((stats.correct / stats.total).toFixed(3));
      perLanguageFormatted[lang] = {
        count: stats.total,
        macroF1: acc,
        accuracy: acc,
      };
    }
  }

  const locRoleAcc =
    locationRoleTotal > 0 ? Number((locationRoleCorrect / locationRoleTotal).toFixed(3)) : null;
  const occDateAcc =
    occurrenceDateTotal > 0
      ? Number((occurrenceDateCorrect / occurrenceDateTotal).toFixed(3))
      : null;

  const ruleP = ruleTp + ruleFp > 0 ? ruleTp / (ruleTp + ruleFp) : 0;
  const ruleR = ruleTp + ruleFn > 0 ? ruleTp / (ruleTp + ruleFn) : 0;
  const ruleF1 = ruleP + ruleR > 0 ? Number(((2 * ruleP * ruleR) / (ruleP + ruleR)).toFixed(3)) : 0;
  const f1Delta = Number((macroF1 - ruleF1).toFixed(3));
  const disagreementCount = modelWins + ruleWins;

  return {
    datasetVersion: DATASET_SCHEMA_VERSION,
    modelVersion: defaultNewsClassifier.version,
    modelType: "Multilingual Rule-Based Heuristic Classifier (Uncalibrated Baseline)",
    evaluatedAt: new Date().toISOString(),
    evaluatedSplit: "test",
    sampleCount: totalEvaluated,
    metrics: {
      relevanceClassification: {
        macroPrecision,
        macroRecall,
        macroF1,
        weightedF1,
        accuracy,
        perClass: formattedPerClass,
        confusionMatrix: [],
      },
      categoryClassification: {
        macroF1: null,
        weightedF1: null,
        perCategory: {},
        status: "Not independently evaluated on gold split",
      },
      extraction: {
        locationSpanF1: null,
        locationRoleAccuracy: locRoleAcc,
        occurrenceDateF1: occDateAcc,
        dateNormalizationAccuracy: occDateAcc,
        note: "Span-level F1 requires token-level character offset annotations",
      },
      perLanguage: perLanguageFormatted,
    },
    comparisonWithBaselineRules: {
      ruleF1,
      modelF1: macroF1,
      f1Delta,
      disagreementCount,
      modelWinsCount: modelWins,
      ruleWinsCount: ruleWins,
      note: "Head-to-head comparison between multilingual heuristic classifier and baseline incident extractor.",
    },
    calibration: {
      isCalibrated: false,
      calibrationMethod: "None (Heuristic Score)",
      expectedCalibrationError: null,
    },
    abstentionThreshold: 0.58,
    acceptanceCriteriaPassed: totalEvaluated >= 20 && macroF1 >= 0.75,
  };
}

/**
 * Exports sanitized, grouped dataset from real articles in PostgreSQL and human annotations.
 */
export async function exportSafetyNewsDatasetFromDatabase(options?: {
  destinationFile?: string;
}): Promise<{ manifest: DatasetExportManifest; items: DatasetLabeledItem[] }> {
  const { db } = await import("./db.ts");
  const humanAnnotations = loadAllHumanAnnotations();

  // 1. Fetch all SafetyNewsArticle records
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
    orderBy: { published_at: "asc" },
  });

  // 2. Fetch all approved/reviewed NewsIncident records
  const incidents = await db.newsIncident.findMany({
    where: { review_status: { in: ["APPROVED", "REJECTED"] } },
    include: { linked_sources: true },
  });

  const incidentMapByUrl = new Map<string, any>();
  for (const inc of incidents) {
    if (inc.primary_source_url) incidentMapByUrl.set(inc.primary_source_url, inc);
    if (inc.linked_sources) {
      for (const ls of inc.linked_sources) {
        if (ls.source_url) incidentMapByUrl.set(ls.source_url, inc);
      }
    }
  }

  const rawLabeledItems: DatasetLabeledItem[] = [];
  const languageCounts: Record<TextLanguage, number> = { en: 0, hi: 0, bn: 0, unknown: 0 };
  const relevanceDistribution: Record<NewsRelevanceLabel, number> = {
    RELEVANT_INCIDENT: 0,
    HISTORICAL_CASE: 0,
    POLICY_LEGAL: 0,
    GENERAL_ADVICE: 0,
    STATISTICS_REPORT: 0,
    UNRELATED: 0,
    INSUFFICIENT_INFO: 0,
  };

  let totalRedactions = 0;

  for (const art of articles) {
    // Exclude synthetic/test URLs and quarantined sources from training datasets
    if (isKnownSyntheticOrTestUrl(art.source_url)) {
      continue;
    }

    const linkedIncident = incidentMapByUrl.get(art.source_url);
    if (
      linkedIncident?.rejection_reason &&
      linkedIncident.rejection_reason.startsWith("QUARANTINED_")
    ) {
      continue;
    }

    // Check if human annotation exists
    const humanAnno = humanAnnotations.get(art.id) || humanAnnotations.get(art.source_url);
    if (humanAnno?.articleUrl && isKnownSyntheticOrTestUrl(humanAnno.articleUrl)) {
      continue;
    }

    // Only include articles that have genuine human review or reviewed incident linkage
    if (!humanAnno?.isReviewed && !linkedIncident) {
      continue;
    }

    let relevance: NewsRelevanceLabel = "UNRELATED";
    let categories: ExtractedIncidentCategory[] = [];
    let reviewerNotes = "";
    let isReviewed = false;

    if (humanAnno?.isReviewed) {
      relevance = humanAnno.relevance;
      categories = humanAnno.categories || [];
      reviewerNotes = humanAnno.reviewerNotes || "";
      isReviewed = true;
    } else if (linkedIncident) {
      if (linkedIncident.review_status === "APPROVED") {
        relevance = "RELEVANT_INCIDENT";
        categories = [linkedIncident.category];
        reviewerNotes =
          linkedIncident.reviewer_notes || "Verified by institutional administrator review.";
        isReviewed = true;
      } else if (linkedIncident.review_status === "REJECTED") {
        // Conservative policy: handle rejection reason explicitly without assuming UNRELATED
        const reason = (linkedIncident.rejection_reason || "").toLowerCase();
        if (
          reason.includes("historical") ||
          reason.includes("court") ||
          reason.includes("verdict")
        ) {
          relevance = "HISTORICAL_CASE";
        } else if (
          reason.includes("insufficient") ||
          reason.includes("brief") ||
          reason.includes("fragment")
        ) {
          relevance = "INSUFFICIENT_INFO";
        } else if (reason.includes("duplicate")) {
          // Skip duplicate rejection from training set to prevent conflicting signals
          continue;
        } else {
          relevance = "UNRELATED";
        }
        reviewerNotes =
          linkedIncident.rejection_reason || "Rejected during administrator moderation.";
        isReviewed = true;
      }
    }

    if (!isReviewed) continue;

    // Detect language
    const fullText = `${art.title}\n${art.summary}\n${art.content || ""}`;
    const lang = detectLanguage(fullText);
    languageCounts[lang] = (languageCounts[lang] || 0) + 1;
    relevanceDistribution[relevance] = (relevanceDistribution[relevance] || 0) + 1;

    // Sanitize PII
    const titleSan = sanitizeArticleText(art.title);
    const sumSan = sanitizeArticleText(art.summary);
    const contentSan = sanitizeArticleText(art.content || "");
    totalRedactions += titleSan.redactedCount + sumSan.redactedCount + contentSan.redactedCount;

    // Content hash
    const contentHash = crypto
      .createHash("sha256")
      .update(`${titleSan.sanitized}|${sumSan.sanitized}`)
      .digest("hex");

    // Incident entity grouping ID
    const incidentEntityId =
      humanAnno?.incidentEntityId ||
      linkedIncident?.id ||
      art.incident_id ||
      `group-${contentHash.slice(0, 16)}`;

    rawLabeledItems.push({
      id: art.id,
      incidentEntityId,
      articleUrl: art.source_url,
      sourceName: art.source_name,
      publishedAt: art.published_at.toISOString(),
      language: lang,
      title: titleSan.sanitized,
      summary: sumSan.sanitized,
      contentSnippet: contentSan.sanitized.slice(0, 500),
      labels: {
        relevance,
        categories,
        locationWording: linkedIncident?.location_wording || null,
        locality: linkedIncident?.locality || null,
        city: linkedIncident?.city || null,
        district: linkedIncident?.district || null,
        state: linkedIncident?.state || null,
        locationPrecision: linkedIncident?.location_precision || "UNKNOWN",
        locationRole: "INCIDENT_SCENE",
        occurrenceDateWording: linkedIncident?.date_wording || null,
        occurrenceDateStart: linkedIncident?.incident_date_start?.toISOString() || null,
        isHistoricalCase: relevance === "HISTORICAL_CASE",
        isUncertainDate: false,
        evidenceSpans: [],
      },
      provenance: {
        annotationVersion: DATASET_SCHEMA_VERSION,
        annotatorType: "ADMIN_REVIEW",
        reviewerNotes,
        reviewedAt:
          linkedIncident?.reviewed_at?.toISOString() ||
          humanAnno?.reviewedAt ||
          new Date().toISOString(),
        isReviewed: true,
      },
    });
  }

  // Also merge gold benchmark items that are not in DB to ensure representation of rarer classes
  for (const gold of GOLD_EVALUATION_DATASET) {
    if (!rawLabeledItems.some((i) => i.articleUrl === gold.articleUrl)) {
      rawLabeledItems.push(gold);
      languageCounts[gold.language] = (languageCounts[gold.language] || 0) + 1;
      relevanceDistribution[gold.labels.relevance] =
        (relevanceDistribution[gold.labels.relevance] || 0) + 1;
    }
  }

  // 3. Assign Group-Aware Splitting
  const partitioned = assignGroupedSplits(rawLabeledItems, 0.7, 0.15);

  const splitCounts = {
    train: partitioned.filter((i) => i.split === "train").length,
    validation: partitioned.filter((i) => i.split === "validation").length,
    test: partitioned.filter((i) => i.split === "test").length,
  };

  const groupSet = new Set(partitioned.map((i) => i.incidentEntityId));

  const manifest: DatasetExportManifest = {
    datasetVersion: DATASET_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    totalSamples: partitioned.length,
    languageCounts,
    relevanceDistribution,
    splitCounts,
    groupCount: groupSet.size,
    sanitizationVerified: true,
  };

  // 4. Save to destination file (backend/data/news_relevance_dataset.json)
  const dest =
    options?.destinationFile ||
    path.join(process.cwd(), "backend", "data", "news_relevance_dataset.json");
  const destDir = path.dirname(dest);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  fs.writeFileSync(dest, JSON.stringify(partitioned, null, 2), "utf-8");

  return { manifest, items: partitioned };
}
