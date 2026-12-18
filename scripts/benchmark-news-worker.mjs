/**
 * Phase 2 Benchmark: Persistent News Classifier Worker (NDJSON)
 *
 * Uses a temporary TEST_FIXTURE_ONLY scikit-learn bundle in os.tmpdir() when
 * the production model artifact is absent. Never writes to backend/ml/models/.
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const repoDir = process.cwd();
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sheield-news-fixture-"));
const fixtureModelPath = path.join(tmpDir, "fixture_news_model.joblib");

const { resolvePythonExecutable } = await import(
  pathToFileURL(path.join(repoDir, "src/lib/env.server.ts")).href
);
const { NewsClassifierWorkerManager } = await import(
  pathToFileURL(path.join(repoDir, "src/lib/news-worker.server.ts")).href
);

const pythonBin = resolvePythonExecutable();

// 1. Build a tiny deterministic TEST_FIXTURE_ONLY sklearn bundle in tmpDir
const buildFixtureScript = `
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import FeatureUnion

texts = [
    "Woman harassed near Salt Lake bus stop FIR registered",
    "High court upholds conviction in 2019 assault trial",
    "State launches 24/7 women safety helpline 1090",
    "Top 5 commuter safety tips for late night travel",
    "NCRB annual crime report shows 4.2 percent shift",
    "Cricket final scheduled at Eden Gardens this Sunday",
    "Police investigating brief report received",
] * 3
labels = [
    "RELEVANT_INCIDENT",
    "HISTORICAL_CASE",
    "POLICY_LEGAL",
    "GENERAL_ADVICE",
    "STATISTICS_REPORT",
    "UNRELATED",
    "INSUFFICIENT_INFO",
] * 3

vec = FeatureUnion([
    ("word", TfidfVectorizer(ngram_range=(1, 2))),
    ("char_wb", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5))),
])
X = vec.fit_transform(texts)
clf = LogisticRegression(max_iter=200, random_state=42).fit(X, labels)

joblib.dump({
    "vectorizer": vec,
    "model": clf,
    "category_model": None,
    "category_classes": [],
    "version": "TEST_FIXTURE_ONLY-v0",
}, r"${fixtureModelPath.replace(/\\/g, "\\\\")}")
`;

execFileSync(pythonBin, ["-c", buildFixtureScript], { stdio: "pipe" });

const manager = new NewsClassifierWorkerManager({
  pythonBin,
  modelPathOverride: fixtureModelPath,
  maxInFlight: 4,
  maxQueueSize: 64,
  requestTimeoutMs: 3000,
});

try {
  const tStart = performance.now();
  await manager.ensureStarted();
  const startupMs = performance.now() - tStart;

  const samplePayload = {
    title: "Commuter reports harassment near Salt Lake Sector V bus stop",
    summary: "Local police registered a complaint and increased night patrolling.",
    content: "",
  };

  // 2. Run 1,000 warm requests in concurrent batches of 4
  const N = 1000;
  const latencies = [];
  const tBench0 = performance.now();

  for (let i = 0; i < N; i += 4) {
    const batch = [];
    for (let j = 0; j < 4 && i + j < N; j++) {
      const reqStart = performance.now();
      batch.push(
        manager.predict(samplePayload).then(() => {
          latencies.push(performance.now() - reqStart);
        }),
      );
    }
    await Promise.all(batch);
  }

  const totalBenchMs = performance.now() - tBench0;
  latencies.sort((a, b) => a - b);
  const pct = (p) =>
    latencies[Math.min(latencies.length - 1, Math.floor((p / 100) * latencies.length))];

  const telemetry = manager.getTelemetry();

  // 3. Test graceful shutdown
  await manager.shutdown();
  const afterShutdown = manager.getTelemetry();

  console.log(
    JSON.stringify(
      {
        benchmark_mode: "TEST_FIXTURE_ONLY",
        requests_executed: latencies.length,
        worker_startup_ms: Number(startupMs.toFixed(2)),
        model_load_ms: telemetry.modelLoadMs,
        latency_min_ms: Number(latencies[0].toFixed(2)),
        latency_p50_ms: Number(pct(50).toFixed(2)),
        latency_p95_ms: Number(pct(95).toFixed(2)),
        latency_p99_ms: Number(pct(99).toFixed(2)),
        latency_max_ms: Number(latencies[latencies.length - 1].toFixed(2)),
        throughput_rps: Number(((N / totalBenchMs) * 1000).toFixed(2)),
        node_rss_mb: Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2)),
        timeouts: telemetry.timeouts,
        fallbacks: telemetry.fallbacks,
        final_state_after_shutdown: afterShutdown.state,
      },
      null,
      2,
    ),
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
