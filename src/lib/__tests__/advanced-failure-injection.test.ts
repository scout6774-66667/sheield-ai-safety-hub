import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NewsClassifierWorkerManager } from "../news-worker.server.ts";
import { resolvePythonExecutable } from "../env.server.ts";

function createTempFixtureModel(dir: string): string {
  const fixtureModel = path.join(dir, "fixture_model.joblib");
  const pythonBin = resolvePythonExecutable();
  const buildPy = `
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import FeatureUnion
texts = [
    "Woman harassed near Salt Lake bus stop FIR lodged",
    "High court sentences accused in 2018 trial",
    "State launches 24/7 women helpline 1090",
    "Safety tips for late night public transit commuters",
    "NCRB annual crime report published",
    "Cricket match at Eden Gardens Sunday",
    "Brief police report received",
] * 2
labels = [
    "RELEVANT_INCIDENT","HISTORICAL_CASE","POLICY_LEGAL",
    "GENERAL_ADVICE","STATISTICS_REPORT","UNRELATED","INSUFFICIENT_INFO"
] * 2
vec = FeatureUnion([("word", TfidfVectorizer()), ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(3,4)))])
X = vec.fit_transform(texts)
clf = LogisticRegression(max_iter=200, random_state=42).fit(X, labels)
joblib.dump({"vectorizer": vec, "model": clf, "category_model": None, "category_classes": [], "version": "TEST_FIXTURE_ONLY"}, r"${fixtureModel.replace(/\\/g, "\\\\")}")
`;
  execFileSync(pythonBin, ["-c", buildPy], { stdio: "pipe" });
  return fixtureModel;
}

test("Failure Injection - Malformed NDJSON, worker crash recovery, and circuit breaker", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sheield-fi-"));
  try {
    const fixtureModel = createTempFixtureModel(tmpDir);
    const manager = new NewsClassifierWorkerManager({
      pythonBin: resolvePythonExecutable(),
      modelPathOverride: fixtureModel,
      maxInFlight: 1,
      maxQueueSize: 2,
      requestTimeoutMs: 5000,
      circuitBreakerThreshold: 2,
      circuitBreakerCooldownMs: 120,
    });

    await manager.ensureStarted();
    assert.equal(manager.getTelemetry().state, "READY");
    assert.ok(manager.getTelemetry().uptimeMs >= 0);

    // 1. Malformed NDJSON frame must not crash Node
    (manager as any).handleProtocolLine("{not valid json");
    assert.equal(manager.getTelemetry().lastError, "MALFORMED_WORKER_FRAME");

    // 2. Kill child process mid-flight -> pending/recovery works cleanly
    const child = (manager as any).child;
    assert.ok(child, "Worker child process must exist");
    child.kill("SIGKILL");
    await new Promise((r) => setTimeout(r, 400));

    // Re-ensure started after crash
    await manager.ensureStarted();
    const res = await manager.predict({
      title: "Woman harassed near Salt Lake bus stop",
      summary: "FIR lodged",
      content: "",
    });
    assert.ok(res.prediction.primaryLabel);

    // 3. Circuit breaker opens after consecutive failures and recovers after cooldown
    (manager as any).noteFailure("SIMULATED_FAILURE_1");
    (manager as any).noteFailure("SIMULATED_FAILURE_2");
    await assert.rejects(async () => {
      await manager.predict({ title: "Test circuit breaker", summary: "Test", content: "" });
    }, /CIRCUIT_BREAKER_OPEN/);

    await new Promise((r) => setTimeout(r, 150));
    const recovered = await manager.predict({
      title: "State launches 24/7 women helpline 1090",
      summary: "New grant",
      content: "",
    });
    assert.ok(recovered.prediction.primaryLabel);

    await manager.shutdown();
    assert.equal(manager.getTelemetry().state, "STOPPED");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("Failure Injection - Queue saturation rejects excess concurrent requests", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "sheield-sat-"));
  try {
    const fixtureModel = createTempFixtureModel(tmpDir);
    const manager = new NewsClassifierWorkerManager({
      pythonBin: resolvePythonExecutable(),
      modelPathOverride: fixtureModel,
      maxInFlight: 1,
      maxQueueSize: 1,
      requestTimeoutMs: 5000,
    });

    await manager.ensureStarted();
    const payload = {
      title: "Woman harassed near Salt Lake bus stop",
      summary: "FIR lodged",
      content: "",
    };

    // 1 in-flight + 1 queued + 1 overflow = 3rd must reject with WORKER_QUEUE_SATURATED
    const p1 = manager.predict(payload);
    const p2 = manager.predict(payload);
    const p3 = manager.predict(payload);

    const results = await Promise.allSettled([p1, p2, p3]);
    const rejected = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
    assert.ok(rejected.length >= 1, "At least one request must hit WORKER_QUEUE_SATURATED");
    assert.match(rejected[0].reason.message, /WORKER_QUEUE_SATURATED/);

    await manager.shutdown();
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
