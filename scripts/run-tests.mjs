import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const testDir = join(process.cwd(), "src", "lib", "__tests__");
const files = readdirSync(testDir)
  .filter((f) => f.endsWith(".test.ts"))
  .map((f) => join("src", "lib", "__tests__", f));

const DEFAULT_TIMEOUT_MS = Number(process.env.TEST_FILE_TIMEOUT_MS || 45000);
const EXTENDED_TIMEOUT_FILES = new Set([
  "advanced-failure-injection.test.ts",
  "ml-service.test.ts",
  "e2e-scenarios.test.ts",
  "news-classifier-worker.test.ts",
]);
const EXTENDED_TIMEOUT_MS = Number(process.env.TEST_EXTENDED_TIMEOUT_MS || 90000);
const SUITE_MAX_MS = Number(process.env.TEST_SUITE_MAX_MS || 600000);
const suiteStartTime = Date.now();

console.log(`Running SHEield AI Test Suite (${files.length} test files)...\n`);

let passedCount = 0;
let failedCount = 0;
let timedOutCount = 0;

for (const file of files) {
  if (Date.now() - suiteStartTime > SUITE_MAX_MS) {
    console.error(
      `[ABORT] Maximum test suite duration (${SUITE_MAX_MS}ms) exceeded before running ${file}.`,
    );
    timedOutCount++;
    break;
  }

  const baseName = file.split(/[\\/]/).pop() || file;
  const fileTimeout = EXTENDED_TIMEOUT_FILES.has(baseName)
    ? EXTENDED_TIMEOUT_MS
    : DEFAULT_TIMEOUT_MS;

  console.log(`--- [RUN] ${file} (timeout: ${fileTimeout}ms) ---`);
  const res = spawnSync(
    process.execPath,
    ["--test-force-exit", "--experimental-strip-types", "--test", file],
    {
      stdio: "inherit",
      timeout: fileTimeout,
      killSignal: "SIGTERM",
      env: {
        ...process.env,
        NODE_ENV: "test",
        TEST_MODE: "true",
        JWT_SECRET: process.env.JWT_SECRET || "sheield-ci-isolated-jwt-secret-min-32-chars-key",
      },
    },
  );

  if (res.status === 0) {
    passedCount++;
    console.log(`--- [PASS] ${file} ---\n`);
  } else if (res.error?.code === "ETIMEDOUT" || res.signal === "SIGTERM") {
    timedOutCount++;
    failedCount++;
    console.error(
      `--- [TIMEOUT] ${file} exceeded ${fileTimeout}ms limit (signal: ${res.signal || "ETIMEDOUT"}) ---\n`,
    );
  } else {
    failedCount++;
    console.error(
      `--- [FAIL] ${file} (Exit code: ${res.status}, signal: ${res.signal || "none"}) ---\n`,
    );
  }
}

console.log(`========================================`);
console.log(`Total Test Files: ${files.length}`);
console.log(`Passed: ${passedCount}`);
console.log(`Failed: ${failedCount} (Timed out: ${timedOutCount})`);
console.log(`========================================`);

if (failedCount > 0 || timedOutCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
