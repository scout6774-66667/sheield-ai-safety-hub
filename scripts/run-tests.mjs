import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const testDir = join(process.cwd(), "src", "lib", "__tests__");
const files = readdirSync(testDir)
  .filter((f) => f.endsWith(".test.ts"))
  .map((f) => join("src", "lib", "__tests__", f));

console.log(`Running SHEield AI Test Suite (${files.length} test files)...\n`);

let passedCount = 0;
let failedCount = 0;

for (const file of files) {
  console.log(`--- [RUN] ${file} ---`);
  const res = spawnSync(
    process.execPath,
    ["--test-force-exit", "--experimental-strip-types", "--test", file],
    {
      stdio: "inherit",
      timeout: 30000,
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
  } else {
    failedCount++;
    console.error(`--- [FAIL] ${file} (Exit code: ${res.status}) ---\n`);
  }
}

console.log(`========================================`);
console.log(`Total Test Files: ${files.length}`);
console.log(`Passed: ${passedCount}`);
console.log(`Failed: ${failedCount}`);
console.log(`========================================`);

if (failedCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
