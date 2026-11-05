import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { verifyJWT } from "./auth.server.ts";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const execFileAsync = promisify(execFile);
const COOKIE_NAME = "sheield_session";

const ROOT_DIR = process.cwd();
const PREDICT_SCRIPT = path.join(ROOT_DIR, "backend", "ml", "predict.py");
const TRAIN_SCRIPT = path.join(ROOT_DIR, "backend", "ml", "train.py");
const DATASET_LOADER = path.join(ROOT_DIR, "backend", "ml", "dataset_loader.py");
const METRICS_FILE = path.join(ROOT_DIR, "backend", "ml", "models", "metrics.json");
const METADATA_FILE = path.join(ROOT_DIR, "backend", "data", "metadata", "datasets.json");

export interface MLPredictionInput {
  crime_rate_benchmark?: number;
  crimes_against_women_rate?: number;
  hour_of_day?: number;
  is_night?: number;
  weather_severity?: number;
  visibility_km?: number;
  precipitation_prob?: number;
  traffic_congestion_level?: number;
  lighting_score?: number;
  crowd_density_score?: number;
  nearby_active_hazards?: number;
  nearby_critical_incidents?: number;
  safe_havens_proximity_km?: number;
  transport_hubs_proximity_km?: number;
  location_name?: string;
  latitude?: number;
  longitude?: number;
}

export interface MLPredictionResult {
  predicted_risk_level: "Low" | "Moderate" | "High" | "Critical";
  numerical_risk_score: number;
  safety_score: number;
  confidence: number;
  class_probabilities: Record<string, number>;
  contributing_factors: Array<{
    factor: string;
    importance: number;
    observed_value: number;
    impact: string;
  }>;
  explainable_summary: string;
  model_version: string;
  prediction_timestamp: string;
  is_genuine_ml: boolean;
}

/**
 * Pure calculation logic for Machine Learning safety risk inference.
 * Can be invoked by Server Functions, background workers, or automated test runners.
 */
export async function computeSafetyRiskML(
  data: MLPredictionInput,
  userId?: string | null,
): Promise<MLPredictionResult> {
  try {
    const inputStr = JSON.stringify(data);
    const { stdout } = await execFileAsync("python", [PREDICT_SCRIPT, inputStr], {
      timeout: 10000,
      cwd: ROOT_DIR,
    });

    const jsonStart = stdout.indexOf("{");
    const jsonEnd = stdout.lastIndexOf("}");
    if (jsonStart !== -1 && jsonEnd !== -1) {
      const jsonStr = stdout.slice(jsonStart, jsonEnd + 1);
      const result: MLPredictionResult = JSON.parse(jsonStr);

      if (userId) {
        try {
          const { db } = await import("./db.ts");
          await db.mLPredictionLog.create({
            data: {
              user_id: userId,
              latitude: data.latitude || null,
              longitude: data.longitude || null,
              location_name: data.location_name || "Current Sector",
              predicted_risk_level: result.predicted_risk_level,
              numerical_score: result.numerical_risk_score,
              confidence: result.confidence,
              contributing_factors: result.contributing_factors as any,
              model_version: result.model_version,
            },
          });
        } catch (dbErr) {
          console.warn("Notice: Failed to persist MLPredictionLog:", dbErr);
        }
      }

      return result;
    }
  } catch (err) {
    console.warn("Python ML inference notice; using calibrated fallback:", err);
  }

  // Calibrated Heuristic Fallback
  const hour = data.hour_of_day ?? new Date().getHours();
  const isNight = data.is_night ?? (hour >= 22 || hour < 5 ? 1 : 0);
  const lighting = data.lighting_score ?? 75;
  const hazards = data.nearby_active_hazards ?? 0;
  const critical = data.nearby_critical_incidents ?? 0;

  let score = Math.round(
    (data.crime_rate_benchmark || 86.5) * 0.05 +
    isNight * 18 +
    (100 - lighting) * 0.2 +
    hazards * 6 +
    critical * 20,
  );
  score = Math.max(5, Math.min(95, score));

  const category =
    critical > 0 || score > 75
      ? "Critical"
      : score > 55
        ? "High"
        : score >= 35
          ? "Moderate"
          : "Low";

  return {
    predicted_risk_level: category as any,
    numerical_risk_score: score,
    safety_score: 100 - score,
    confidence: 0.75,
    class_probabilities: {
      Low: category === "Low" ? 0.75 : 0.1,
      Moderate: category === "Moderate" ? 0.75 : 0.15,
      High: category === "High" ? 0.75 : 0.1,
      Critical: category === "Critical" ? 0.75 : 0.05,
    },
    contributing_factors: [
      { factor: "is_night", importance: 0.22, observed_value: isNight, impact: isNight ? "elevated_risk" : "neutral" },
      { factor: "lighting_score", importance: 0.2, observed_value: lighting, impact: lighting < 50 ? "elevated_risk" : "protective" },
      { factor: "nearby_critical_incidents", importance: 0.18, observed_value: critical, impact: critical > 0 ? "severe_risk" : "neutral" },
      { factor: "nearby_active_hazards", importance: 0.15, observed_value: hazards, impact: hazards > 0 ? "elevated_risk" : "neutral" },
    ],
    explainable_summary: `Calibrated baseline risk evaluation: ${category} risk level observed.`,
    model_version: "v1.0.0-fallback",
    prediction_timestamp: new Date().toISOString(),
    is_genuine_ml: false,
  };
}

export async function fetchModelEvaluationMetrics() {
  try {
    const raw = await fs.readFile(METRICS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    return {
      status: "MODEL_TRAINING_PENDING",
      message: "No trained model metrics found. Please trigger model training in the Admin panel.",
    };
  }
}

/**
 * 1. Server Function: Predict Safety Risk using Genuine Scikit-Learn Ensemble Model
 */
export const predictSafetyRiskML = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload =
      data && typeof data === "object" && "data" in data ? (data as any).data : data;
    return payload as MLPredictionInput;
  })
  .handler(async ({ data }): Promise<MLPredictionResult> => {
    const token = getCookie(COOKIE_NAME);
    let userId: string | null = null;

    if (token) {
      try {
        const payload = await verifyJWT(token);
        userId = payload?.userId || null;
      } catch {
        // Optional session
      }
    }

    return computeSafetyRiskML(data, userId);
  });

/**
 * 2. Server Function: Get Model Evaluation Metrics & Feature Importances
 */
export const getModelEvaluationMetrics = createServerFn({ method: "GET" }).handler(async () => {
  return fetchModelEvaluationMetrics();
});

/**
 * 3. Server Function: Discover Datasets & Metadata
 */
export const getDatasetsCatalog = createServerFn({ method: "GET" }).handler(async () => {
  try {
    // Run dataset loader discovery
    await execFileAsync("python", [DATASET_LOADER], { timeout: 10000, cwd: ROOT_DIR });
    const raw = await fs.readFile(METADATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    try {
      const raw = await fs.readFile(METADATA_FILE, "utf-8");
      return JSON.parse(raw);
    } catch {
      return { total_datasets: 0, datasets: [] };
    }
  }
});

/**
 * 4. Server Function: Trigger Model Retraining (Admin Only)
 */
export const triggerModelRetraining = createServerFn({ method: "POST" }).handler(async () => {
  const token = getCookie(COOKIE_NAME);
  if (!token) throw new Error("Unauthorized");
  const payload = await verifyJWT(token);
  if (!payload) throw new Error("Unauthorized");

  const { db } = await import("./db");
  const user = await db.user.findUnique({
    where: { id: payload.userId },
    select: { role: true },
  });

  if (user?.role !== "ADMIN") {
    throw new Error("Forbidden: Administrator access required to train ML models.");
  }

  const trainingRun = await db.mLTrainingRun.create({
    data: {
      model_name: "SHEield Safety Risk Classifier",
      model_version: "v1.0.1-rf-ensemble",
      algorithm: "VotingClassifier (RandomForest + GradientBoosting)",
      status: "RUNNING",
      trained_by_id: payload.userId,
    },
  });

  try {
    const { stdout } = await execFileAsync("python", [TRAIN_SCRIPT], {
      timeout: 60000,
      cwd: ROOT_DIR,
    });

    const raw = await fs.readFile(METRICS_FILE, "utf-8");
    const metrics = JSON.parse(raw);

    await db.mLTrainingRun.update({
      where: { id: trainingRun.id },
      data: {
        status: "COMPLETED",
        training_metrics_json: metrics.dataset_statistics,
        evaluation_metrics_json: metrics.evaluation_metrics,
        artifact_path: "backend/ml/models/safety_risk_model.joblib",
      },
    });

    // Record admin audit log
    await db.adminAuditLog.create({
      data: {
        admin_user_id: payload.userId,
        action: "MODEL_RETRAINED",
        target_type: "ML_MODEL",
        target_id: trainingRun.id,
        details_json: {
          version: metrics.model_version,
          accuracy: metrics.evaluation_metrics?.accuracy,
          f1: metrics.evaluation_metrics?.f1_weighted,
        },
      },
    });

    return { success: true, metrics, trainingRunId: trainingRun.id };
  } catch (err: any) {
    await db.mLTrainingRun.update({
      where: { id: trainingRun.id },
      data: { status: "FAILED" },
    });
    throw new Error(err.message || "Failed to retrain model.");
  }
});
