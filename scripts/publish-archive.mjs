// Publishes the archive that CI built and checked, byte for byte, with npm
// provenance. Run by the publish job in .github/workflows/ci.yml when a
// sabled@x.y.z tag is pushed, after check:release passed on the same commit.
//
//   node scripts/publish-archive.mjs            publish dist/release/sabled-<version>.tgz
//   node scripts/publish-archive.mjs --dry-run  every check, then npm publish --dry-run
//
// It refuses anything it cannot prove is that archive: another version, another
// commit, a changed file, or a tag that names a different version. A version
// already on npm (published by hand with npm run release) is left alone.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { digest } from "./upgrade-drill.mjs";

const dir = "dist/release/";
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const manifest = json(dir + "manifest.json");
const { version } = json("packages/sabled/package.json");
const archive = dir + "sabled-" + version + ".tgz";
const dry = process.argv.includes("--dry-run");

assert.equal(manifest.version, version, "The archive is for another version");
assert.equal(manifest.filename, "sabled-" + version + ".tgz");
assert.equal(digest(archive), manifest.integrity, "The archive changed after it was checked");
assert.equal(manifest.dirty, false, "The archive was built from uncommitted changes");
const commit =
  process.env.GITHUB_SHA ?? execFileSync("git", ["rev-parse", "HEAD"]).toString().trim();
assert.equal(manifest.commit, commit, "The archive was built from another commit");
const ref = process.env.GITHUB_REF ?? "";
if (ref.startsWith("refs/tags/"))
  assert.equal(ref, "refs/tags/sabled@" + version, "The tag names another version");
else assert(dry, "Publish from a sabled@" + version + " tag");

const published = (() => {
  try {
    return execFileSync("npm", ["view", "sabled@" + version, "version"], {
      encoding: "utf8",
      shell: process.platform === "win32",
    }).trim();
  } catch {
    return "";
  }
})();
if (published === version && !dry) {
  console.log(`sabled@${version} is already on npm; nothing to publish.`);
  process.exit(0);
}

const args = ["publish", archive, "--access", "public"];
// provenance needs the OIDC token that only GitHub Actions hands out
if (process.env.GITHUB_ACTIONS) args.push("--provenance");
if (dry) args.push("--dry-run");
console.log("npm " + args.join(" "));
execFileSync("npm", args, { stdio: "inherit", shell: process.platform === "win32" });
