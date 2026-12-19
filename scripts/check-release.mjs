import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { verifyFreeze } from "./api-freeze.mjs";
import { digest } from "./upgrade-drill.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const dir = "dist/release/";
verifyFreeze(readFileSync("packages/sabled/public-api.txt", "utf8"));
const manifest = json(dir + "manifest.json");
const { version } = json("packages/sabled/package.json");
assert.equal(manifest.version, version);
assert.equal(manifest.filename, "sabled-" + version + ".tgz");
assert.equal(
  manifest.integrity,
  digest(dir + manifest.filename),
  "Archive changed after compatibility checks",
);
assert.equal(manifest.lock, digest("package-lock.json"), "Dependency lockfile changed");
assert.equal(manifest.fixtureIntegrity, digest("scripts/fixtures/orders.tsx"));
assert.equal(manifest.commit, git("rev-parse", "HEAD"), "Different commit");
assert.equal(manifest.apiUnchanged, true);
assert(Number.isFinite(manifest.rollbackSmokeMs));
console.log("Verified archive", manifest.filename, manifest.integrity);
if (process.argv.includes("--archive-only")) {
  console.log("Local integrity check only. Release eligibility was not evaluated.");
} else {
  const report = json(dir + "browser.json");
  assert(
    Date.parse(report.stats.startTime) >= Date.parse(manifest.checkedAt),
    "Run the browser suite after compatibility checks",
  );
  assert.equal(report.errors.length, 0);
  assert.equal(report.stats.unexpected, 0);
  assert.equal(report.stats.flaky, 0, "Investigate retries before release");
  assert(report.stats.expected > 0);
  assert.deepEqual(report.config.projects.map((p) => p.name).sort(), [
    "chromium",
    "firefox",
    "iphone",
    "pixel",
    "webkit",
  ]);
  // Compare identities, not just counts. A filtered run must not qualify.
  const env = { ...process.env };
  delete env.PLAYWRIGHT_JSON_OUTPUT_NAME;
  delete env.PLAYWRIGHT_JSON_OUTPUT_FILE;
  const cli = createRequire(import.meta.url).resolve("@playwright/test/cli");
  const inventory = JSON.parse(
    execFileSync(process.execPath, [cli, "test", "--list", "--reporter=json"], {
      env,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
    }),
  );
  function entries(suite) {
    return [
      ...(suite.specs ?? []).flatMap((spec) =>
        spec.tests.map((test) => ({ id: spec.id + "/" + test.projectName, test })),
      ),
      ...(suite.suites ?? []).flatMap(entries),
    ];
  }
  const expected = entries(inventory)
    .map((x) => x.id)
    .sort();
  const actual = entries(report);
  assert.deepEqual(
    actual.map((x) => x.id).sort(),
    expected,
    "Incomplete or different Playwright suite",
  );
  for (const { id, test } of actual) {
    assert.equal(test.status, "expected", id);
    assert(
      test.results.some((result) => result.status === "passed"),
      "Test did not pass: " + id,
    );
  }
  console.log("Verified browser report", report.stats.expected);
  assert.equal(manifest.dirty, false, "Rebuild from a clean commit");
  assert.equal(git("status", "--porcelain"), "", "Uncommitted changes");
  console.log("Verified clean commit", manifest.commit);
}
