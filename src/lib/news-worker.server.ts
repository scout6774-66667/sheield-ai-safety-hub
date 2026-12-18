import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getServerEnv, resolvePythonExecutable } from "./env.server.ts";

export type WorkerLifecycleState =
  "STOPPED" | "STARTING" | "READY" | "BUSY" | "UNHEALTHY" | "RESTARTING" | "SHUTTING_DOWN";

export interface NewsWorkerTelemetry {
  state: WorkerLifecycleState;
  modelVersion: string | null;
  modelLoadMs: number | null;
  uptimeMs: number;
  queueDepth: number;
  inFlight: number;
  totalRequests: number;
  mlSuccesses: number;
  timeouts: number;
  fallbacks: number;
  restartCount: number;
  consecutiveFailures: number;
  circuitBreakerOpenUntil: number | null;
  lastError: string | null;
}

export interface NewsWorkerConfig {
  pythonBin?: string;
  workerScriptPath?: string;
  modelPathOverride?: string;
  startupTimeoutMs?: number;
  requestTimeoutMs?: number;
  shutdownTimeoutMs?: number;
  maxInFlight?: number;
  maxQueueSize?: number;
  queueTimeoutMs?: number;
  maxRequestBytes?: number;
  maxResponseBytes?: number;
  maxConsecutiveRestarts?: number;
  circuitBreakerThreshold?: number;
  circuitBreakerCooldownMs?: number;
}

interface PendingRequest {
  requestId: string;
  resolve: (val: any) => void;
  reject: (err: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

interface QueuedRequest {
  requestId: string;
  payload: Record<string, unknown>;
  resolve: (val: any) => void;
  reject: (err: Error) => void;
  queueTimer: ReturnType<typeof setTimeout>;
}

const GLOBAL_WORKER_KEY = "__sheield_news_worker_manager__";

export class NewsClassifierWorkerManager {
  private state: WorkerLifecycleState = "STOPPED";
  private child: ChildProcessWithoutNullStreams | null = null;
  private startPromise: Promise<void> | null = null;
  private stdoutBuffer = "";

  private pending = new Map<string, PendingRequest>();
  private queue: QueuedRequest[] = [];

  private modelVersion: string | null = null;
  private modelLoadMs: number | null = null;
  private startedAt: number | null = null;
  private totalRequests = 0;
  private mlSuccesses = 0;
  private timeouts = 0;
  private fallbacks = 0;
  private restartCount = 0;
  private consecutiveRestarts = 0;
  private consecutiveFailures = 0;
  private circuitBreakerOpenUntil: number | null = null;
  private lastError: string | null = null;
  private hooksRegistered = false;

  private readonly startupTimeoutMs: number;
  private readonly requestTimeoutMs: number;
  private readonly shutdownTimeoutMs: number;
  private readonly maxInFlight: number;
  private readonly maxQueueSize: number;
  private readonly queueTimeoutMs: number;
  private readonly maxRequestBytes: number;
  private readonly maxResponseBytes: number;
  private readonly maxConsecutiveRestarts: number;
  private readonly circuitBreakerThreshold: number;
  private readonly circuitBreakerCooldownMs: number;
  private readonly customConfig: NewsWorkerConfig;

  constructor(config: NewsWorkerConfig = {}) {
    this.customConfig = config;
    this.startupTimeoutMs = config.startupTimeoutMs ?? 10000;
    this.requestTimeoutMs = config.requestTimeoutMs ?? 3000;
    this.shutdownTimeoutMs = config.shutdownTimeoutMs ?? 3000;
    this.maxInFlight = config.maxInFlight ?? 4;
    this.maxQueueSize = config.maxQueueSize ?? 32;
    this.queueTimeoutMs = config.queueTimeoutMs ?? 2000;
    this.maxRequestBytes = config.maxRequestBytes ?? 256 * 1024;
    this.maxResponseBytes = config.maxResponseBytes ?? 512 * 1024;
    this.maxConsecutiveRestarts = config.maxConsecutiveRestarts ?? 5;
    this.circuitBreakerThreshold = config.circuitBreakerThreshold ?? 5;
    this.circuitBreakerCooldownMs = config.circuitBreakerCooldownMs ?? 15000;
    this.registerShutdownHooks();
  }

  private registerShutdownHooks(): void {
    if (this.hooksRegistered || typeof process === "undefined") return;
    this.hooksRegistered = true;
    const onSignal = () => {
      void this.shutdown();
    };
    process.once("SIGTERM", onSignal);
    process.once("SIGINT", onSignal);
  }

  public getTelemetry(): NewsWorkerTelemetry {
    return {
      state: this.state,
      modelVersion: this.modelVersion,
      modelLoadMs: this.modelLoadMs,
      uptimeMs:
        this.startedAt !== null && (this.state === "READY" || this.state === "BUSY")
          ? Date.now() - this.startedAt
          : 0,
      queueDepth: this.queue.length,
      inFlight: this.pending.size,
      totalRequests: this.totalRequests,
      mlSuccesses: this.mlSuccesses,
      timeouts: this.timeouts,
      fallbacks: this.fallbacks,
      restartCount: this.restartCount,
      consecutiveFailures: this.consecutiveFailures,
      circuitBreakerOpenUntil: this.circuitBreakerOpenUntil,
      lastError: this.lastError,
    };
  }

  public recordFallback(): void {
    this.fallbacks++;
  }

  private isCircuitOpen(): boolean {
    if (this.circuitBreakerOpenUntil === null) return false;
    if (Date.now() >= this.circuitBreakerOpenUntil) {
      this.circuitBreakerOpenUntil = null;
      this.consecutiveFailures = 0;
      return false;
    }
    return true;
  }

  private noteFailure(reason: string): void {
    this.lastError = reason;
    this.consecutiveFailures++;
    if (this.consecutiveFailures >= this.circuitBreakerThreshold) {
      this.circuitBreakerOpenUntil = Date.now() + this.circuitBreakerCooldownMs;
      this.state = "UNHEALTHY";
    }
  }

  public async ensureStarted(): Promise<void> {
    if (this.state === "SHUTTING_DOWN") {
      throw new Error("WORKER_SHUTTING_DOWN");
    }
    if (this.isCircuitOpen()) {
      throw new Error("CIRCUIT_BREAKER_OPEN");
    }
    if ((this.state === "READY" || this.state === "BUSY") && this.child && !this.child.killed) {
      return;
    }
    if (this.startPromise) {
      return this.startPromise;
    }

    this.startPromise = this.spawnWorker().finally(() => {
      this.startPromise = null;
    });
    return this.startPromise;
  }

  private async spawnWorker(): Promise<void> {
    const root = process.cwd();
    const workerScript =
      this.customConfig.workerScriptPath ||
      path.join(root, "backend", "ml", "news_classifier", "worker.py");
    const defaultModelPath = path.join(
      root,
      "backend",
      "ml",
      "models",
      "news_relevance_model.joblib",
    );
    const modelPath = this.customConfig.modelPathOverride || defaultModelPath;

    if (!fs.existsSync(workerScript)) {
      this.state = "UNHEALTHY";
      throw new Error(`WORKER_SCRIPT_MISSING: ${workerScript}`);
    }
    if (!fs.existsSync(modelPath)) {
      this.state = "STOPPED";
      throw new Error(`MODEL_NOT_FOUND: ${modelPath}`);
    }

    const pythonBin = this.customConfig.pythonBin || resolvePythonExecutable();
    this.state = this.restartCount > 0 ? "RESTARTING" : "STARTING";
    this.stdoutBuffer = "";

    const childEnv: NodeJS.ProcessEnv = { ...process.env };
    if (this.customConfig.modelPathOverride) {
      childEnv.NEWS_MODEL_PATH_OVERRIDE = this.customConfig.modelPathOverride;
    }

    const child = spawn(pythonBin, [workerScript], {
      cwd: root,
      env: childEnv,
      stdio: ["pipe", "pipe", "pipe"],
    });
    this.child = child;

    child.stderr.on("data", (chunk: Buffer) => {
      const msg = chunk.toString("utf-8").trim();
      if (msg) {
        console.warn(`[NewsWorker stderr] ${msg.slice(0, 500)}`);
      }
    });

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        this.noteFailure("WORKER_STARTUP_TIMEOUT");
        child.kill();
        reject(new Error("WORKER_STARTUP_TIMEOUT"));
      }, this.startupTimeoutMs);

      const onData = (chunk: Buffer) => {
        this.stdoutBuffer += chunk.toString("utf-8");
        if (Buffer.byteLength(this.stdoutBuffer, "utf-8") > this.maxResponseBytes) {
          this.stdoutBuffer = "";
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            child.kill();
            reject(new Error("OVERSIZED_STARTUP_FRAME"));
          }
          return;
        }
        const nl = this.stdoutBuffer.indexOf("\n");
        if (nl === -1) return;
        const firstLine = this.stdoutBuffer.slice(0, nl).trim();
        this.stdoutBuffer = this.stdoutBuffer.slice(nl + 1);
        child.stdout.off("data", onData);

        if (!settled) {
          settled = true;
          clearTimeout(timer);
          try {
            const frame = JSON.parse(firstLine);
            if (frame.type === "ready" && frame.status === "READY") {
              this.modelVersion = frame.model_version || null;
              this.modelLoadMs = typeof frame.load_ms === "number" ? frame.load_ms : null;
              this.startedAt = Date.now();
              this.state = "READY";
              this.consecutiveRestarts = 0;
              this.consecutiveFailures = 0;
              this.attachRuntimeListeners(child);
              resolve();
            } else {
              this.state = "UNHEALTHY";
              child.kill();
              reject(new Error(frame.status || frame.error || "WORKER_NOT_READY"));
            }
          } catch (err) {
            this.state = "UNHEALTHY";
            child.kill();
            reject(new Error(`INVALID_READY_FRAME: ${(err as Error).message}`));
          }
        }
      };

      child.stdout.on("data", onData);
      child.once("exit", (code) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          this.state = "UNHEALTHY";
          reject(new Error(`WORKER_EXITED_DURING_STARTUP (code=${code})`));
        }
      });
      child.once("error", (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          this.state = "UNHEALTHY";
          reject(err);
        }
      });
    });
  }

  private attachRuntimeListeners(child: ChildProcessWithoutNullStreams): void {
    child.stdout.on("data", (chunk: Buffer) => {
      this.stdoutBuffer += chunk.toString("utf-8");
      if (Buffer.byteLength(this.stdoutBuffer, "utf-8") > this.maxResponseBytes) {
        this.stdoutBuffer = "";
        this.noteFailure("RESPONSE_TOO_LARGE");
        return;
      }

      let nlIdx: number;
      while ((nlIdx = this.stdoutBuffer.indexOf("\n")) !== -1) {
        const line = this.stdoutBuffer.slice(0, nlIdx).trim();
        this.stdoutBuffer = this.stdoutBuffer.slice(nlIdx + 1);
        if (!line) continue;
        this.handleProtocolLine(line);
      }
    });

    child.once("exit", (code, signal) => {
      if (this.child === child) {
        this.child = null;
      }
      const wasShuttingDown = this.state === "SHUTTING_DOWN";
      this.failAllPending(
        new Error(
          wasShuttingDown
            ? "WORKER_SHUTTING_DOWN"
            : `WORKER_CRASHED (code=${code}, signal=${signal})`,
        ),
      );
      if (wasShuttingDown) {
        this.state = "STOPPED";
        return;
      }
      this.noteFailure(`WORKER_EXITED (code=${code})`);
      if (this.consecutiveRestarts < this.maxConsecutiveRestarts && !this.isCircuitOpen()) {
        this.consecutiveRestarts++;
        this.restartCount++;
        const baseBackoff = Math.min(4000, 150 * Math.pow(2, this.consecutiveRestarts - 1));
        const jitter = Math.floor(Math.random() * 100);
        this.state = "RESTARTING";
        setTimeout(() => {
          if (this.state === "RESTARTING") {
            void this.ensureStarted().catch(() => {});
          }
        }, baseBackoff + jitter).unref?.();
      } else {
        this.state = "UNHEALTHY";
      }
    });
  }

  private handleProtocolLine(line: string): void {
    try {
      const frame = JSON.parse(line);
      const reqId = frame?.request_id;
      if (!reqId || typeof reqId !== "string") return;

      const entry = this.pending.get(reqId);
      if (!entry) return;

      clearTimeout(entry.timer);
      this.pending.delete(reqId);
      if (this.pending.size < this.maxInFlight && this.state === "BUSY") {
        this.state = "READY";
      }

      if (frame.type === "result" && frame.status === "success") {
        this.mlSuccesses++;
        this.consecutiveFailures = 0;
        entry.resolve(frame.prediction);
      } else {
        const errCode = frame.error_code || "WORKER_ERROR";
        entry.reject(new Error(`${errCode}: ${frame.message || "Prediction failed"}`));
      }
    } catch {
      // Malformed stdout frame must never crash the Node process
      this.noteFailure("MALFORMED_WORKER_FRAME");
    } finally {
      this.drainQueue();
    }
  }

  private failAllPending(err: Error): void {
    for (const [, entry] of this.pending.entries()) {
      clearTimeout(entry.timer);
      entry.reject(err);
    }
    this.pending.clear();
    while (this.queue.length > 0) {
      const q = this.queue.shift()!;
      clearTimeout(q.queueTimer);
      q.reject(err);
    }
  }

  private drainQueue(): void {
    while (
      this.queue.length > 0 &&
      this.pending.size < this.maxInFlight &&
      this.child &&
      (this.state === "READY" || this.state === "BUSY")
    ) {
      const next = this.queue.shift()!;
      clearTimeout(next.queueTimer);
      this.dispatchToWorker(next.requestId, next.payload, next.resolve, next.reject);
    }
  }

  private dispatchToWorker(
    requestId: string,
    payload: Record<string, unknown>,
    resolve: (val: any) => void,
    reject: (err: Error) => void,
  ): void {
    if (!this.child || !this.child.stdin.writable) {
      reject(new Error("WORKER_NOT_WRITABLE"));
      return;
    }

    const frameStr = JSON.stringify({ type: "predict", request_id: requestId, payload }) + "\n";
    if (Buffer.byteLength(frameStr, "utf-8") > this.maxRequestBytes) {
      reject(new Error(`REQUEST_TOO_LARGE (max=${this.maxRequestBytes} bytes)`));
      return;
    }

    let effectiveTimeout = this.requestTimeoutMs;
    try {
      effectiveTimeout =
        this.customConfig.requestTimeoutMs ?? getServerEnv().NEWS_CLASSIFIER_TIMEOUT_MS;
    } catch {
      // Use default if env.server not initialized in isolated unit test
    }

    const timer = setTimeout(() => {
      if (this.pending.has(requestId)) {
        this.pending.delete(requestId);
        this.timeouts++;
        this.noteFailure("REQUEST_TIMEOUT");
        if (this.pending.size < this.maxInFlight && this.state === "BUSY") {
          this.state = "READY";
        }
        reject(new Error(`WORKER_REQUEST_TIMEOUT (${effectiveTimeout}ms)`));
        this.drainQueue();
      }
    }, effectiveTimeout);

    this.pending.set(requestId, { requestId, resolve, reject, timer });
    if (this.pending.size >= this.maxInFlight) {
      this.state = "BUSY";
    }

    this.child.stdin.write(frameStr, "utf-8");
  }

  public async predict(
    payload: Record<string, unknown>,
    requestId = crypto.randomUUID(),
  ): Promise<{ prediction: any; requestId: string }> {
    this.totalRequests++;
    await this.ensureStarted();

    const frameBytes = Buffer.byteLength(
      JSON.stringify({ type: "predict", request_id: requestId, payload }) + "\n",
      "utf-8",
    );
    if (frameBytes > this.maxRequestBytes) {
      throw new Error(`REQUEST_TOO_LARGE (${frameBytes} > ${this.maxRequestBytes})`);
    }

    if (this.pending.size < this.maxInFlight) {
      const prediction = await new Promise<any>((resolve, reject) => {
        this.dispatchToWorker(requestId, payload, resolve, reject);
      });
      return { prediction, requestId };
    }

    if (this.queue.length >= this.maxQueueSize) {
      throw new Error(`WORKER_QUEUE_SATURATED (max=${this.maxQueueSize})`);
    }

    const prediction = await new Promise<any>((resolve, reject) => {
      const queueTimer = setTimeout(() => {
        const idx = this.queue.findIndex((q) => q.requestId === requestId);
        if (idx !== -1) this.queue.splice(idx, 1);
        this.timeouts++;
        reject(new Error(`WORKER_QUEUE_TIMEOUT (${this.queueTimeoutMs}ms)`));
      }, this.queueTimeoutMs);

      this.queue.push({ requestId, payload, resolve, reject, queueTimer });
    });

    return { prediction, requestId };
  }

  public async shutdown(): Promise<void> {
    if (this.state === "STOPPED" || this.state === "SHUTTING_DOWN") return;
    this.state = "SHUTTING_DOWN";
    const child = this.child;
    this.failAllPending(new Error("WORKER_SHUTTING_DOWN"));

    if (!child) {
      this.state = "STOPPED";
      return;
    }

    await new Promise<void>((resolve) => {
      const killTimer = setTimeout(() => {
        try {
          child.kill("SIGKILL");
        } catch {
          // ignore
        }
        resolve();
      }, this.shutdownTimeoutMs);

      child.once("exit", () => {
        clearTimeout(killTimer);
        resolve();
      });

      try {
        child.stdin.end();
        child.kill("SIGTERM");
      } catch {
        clearTimeout(killTimer);
        resolve();
      }
    });

    this.child = null;
    this.state = "STOPPED";
  }
}

export function getNewsWorkerManager(): NewsClassifierWorkerManager {
  const g = globalThis as unknown as Record<string, NewsClassifierWorkerManager | undefined>;
  if (!g[GLOBAL_WORKER_KEY]) {
    g[GLOBAL_WORKER_KEY] = new NewsClassifierWorkerManager();
  }
  return g[GLOBAL_WORKER_KEY]!;
}
