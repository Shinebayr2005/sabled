// Reads a Playwright JSON report from a --repeat-each run and prints, as
// Markdown, every test that failed at least one of its runs. Exits 1 if any did.
import { readFileSync } from "node:fs";

const report = JSON.parse(readFileSync(process.argv[2], "utf8"));
const runs = new Map();
const walk = (suite, path) => {
  for (const spec of suite.specs ?? [])
    for (const test of spec.tests) {
      const key = `[${test.projectName}] ${spec.file}:${spec.line} › ${[...path, spec.title].join(" › ")}`;
      const entry = runs.get(key) ?? { passed: 0, failed: 0 };
      for (const result of test.results)
        if (result.status === "passed") entry.passed++;
        else if (result.status !== "skipped") entry.failed++;
      runs.set(key, entry);
    }
  for (const child of suite.suites ?? []) walk(child, suite.title ? [...path, suite.title] : path);
};
for (const suite of report.suites) walk(suite, []);
const failing = [...runs].filter(([, r]) => r.failed > 0);
console.log(`### ${runs.size} tests, ${failing.length} failed at least one run\n`);
for (const [key, r] of failing)
  console.log(`- ${key}: ${r.failed} of ${r.passed + r.failed} runs failed`);
if (report.errors?.length) console.log("\nErrors outside tests:", report.errors.length);
process.exitCode = failing.length || report.errors?.length ? 1 : 0;
