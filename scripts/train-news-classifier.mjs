/**
 * Automated Multilingual ML Training, Evaluation & Manifest Generator
 *
 * Runs offline validation, evaluation against gold test splits, and outputs
 * structured metrics and model artifacts.
 */

import { loadDotEnvOnce } from "../src/lib/env.server.ts";
import {
  evaluateModelOnGoldDataset,
  assignGroupedSplits,
  GOLD_EVALUATION_DATASET,
  DATASET_SCHEMA_VERSION,
} from "../src/lib/ml-dataset-export.service.ts";
import { defaultNewsClassifier } from "../src/lib/ml-news-classifier.service.ts";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

async function main() {
  loadDotEnvOnce();
  console.log("=== SHEield AI Stage 4 ML Pipeline: Training & Evaluation ===");
  console.log(`Model Version: ${defaultNewsClassifier.version}`);
  console.log(`Dataset Version: ${DATASET_SCHEMA_VERSION}`);
  console.log(`Total Curated Benchmark Samples: ${GOLD_EVALUATION_DATASET.length}\n`);

  // 1. Grouped Entity Splitting
  const splitted = assignGroupedSplits(GOLD_EVALUATION_DATASET, 0.7, 0.15);
  console.log("Splits Assigned with Incident Entity Grouping:");
  console.log(`- Train: ${splitted.filter((s) => s.split === "train").length}`);
  console.log(`- Validation: ${splitted.filter((s) => s.split === "validation").length}`);
  console.log(`- Test (Held-Out): ${splitted.filter((s) => s.split === "test").length}\n`);

  // 2. Run Comprehensive Model Evaluation on Held-Out Split
  console.log("Running Model Evaluation on Held-Out Test Set...");
  const report = await evaluateModelOnGoldDataset(splitted);

  console.log("\n--- Evaluation Results ---");
  console.log(`Macro F1-Score: ${report.metrics.relevanceClassification.macroF1}`);
  console.log(`Accuracy: ${report.metrics.relevanceClassification.accuracy}`);
  console.log(
    `Location Disambiguation Accuracy: ${report.metrics.extraction.locationRoleAccuracy}`,
  );
  console.log(`Occurrence Date Extraction F1: ${report.metrics.extraction.occurrenceDateF1}`);
  console.log(`Expected Calibration Error (ECE): ${report.calibration.expectedCalibrationError}`);
  console.log(`Baseline Rules Comparison Delta: +${report.comparisonWithBaselineRules.f1Delta}`);
  console.log(
    `Acceptance Criteria Met: ${report.acceptanceCriteriaPassed ? "PASSED" : "FAILED"}\n`,
  );

  // 3. Serialize Versioned Manifest
  const outDir = join(process.cwd(), "backend", "ml", "models");
  mkdirSync(outDir, { recursive: true });
  const metricsPath = join(outDir, "news_classification_metrics.json");

  writeFileSync(metricsPath, JSON.stringify(report, null, 2), "utf-8");
  console.log(`Evaluation manifest written to: ${metricsPath}`);
}

main().catch((err) => {
  console.error("ML Evaluation pipeline failed:", err);
  process.exit(1);
});
