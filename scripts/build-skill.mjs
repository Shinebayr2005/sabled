import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { unzipSync } from "fflate";
import { createHash } from "node:crypto";
import { spawnSync, execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const root = "dist/sabled";
const source = "apps/docs/public/sabled-api.json";
const api = JSON.parse(readFileSync(source, "utf8"));
const zip = "apps/docs/public/downloads/sabled.zip";
const data = readFileSync(zip);
const hash = createHash("sha256").update(data).digest("hex");
assert.equal(readFileSync(zip + ".sha256", "utf8").trim(), hash + "  sabled.zip");
const files = unzipSync(data);
for (const file of [
  "SKILL.md",
  "agents/openai.yaml",
  "scripts/lookup.mjs",
  "references/sabled-api.json",
  "references/recipes.md",
]) {
  const target = root + "/" + file;
  mkdirSync(target.slice(0, target.lastIndexOf("/")), { recursive: true });
  writeFileSync(target, files["sabled/" + file]);
}
for (const args of [["useForm"], ["Select", "--version", "0.0.0"]]) {
  const result = spawnSync(process.execPath, [root + "/scripts/lookup.mjs", ...args], {
    encoding: "utf8",
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown Sabled export|Version mismatch/);
}
for (const name of api.exports) {
  const example = api.standalone[name];
  const result = JSON.parse(
    execFileSync(process.execPath, [root + "/scripts/lookup.mjs", name, "--version", api.version], {
      encoding: "utf8",
    }),
  );
  if (!example) assert.ok(result.signatures.length, name);
  assert.equal(result.version, api.version);
  assert.equal(result.example, example);
  assert.deepEqual(result.props, api.props[name]);
}
// Git-based installs (npx skills, Claude Code plugins) read the skill folder directly.
const skillDir = "skills/sabled";
assert.equal(
  readFileSync(skillDir + "/references/sabled-api.json", "utf8"),
  JSON.stringify(api) + "\n",
  "skills/sabled/references/sabled-api.json is stale: run npm run build:skill and commit it",
);
const skill = readFileSync(skillDir + "/SKILL.md", "utf8");
assert.match(skill, /^---\nname: sabled\ndescription: .{40,1024}\n/, "SKILL.md frontmatter");
const market = JSON.parse(readFileSync(".claude-plugin/marketplace.json", "utf8"));
for (const plugin of market.plugins)
  for (const dir of plugin.skills ?? ["./"])
    assert.ok(
      readFileSync(plugin.source + "/" + dir + "/SKILL.md", "utf8").startsWith("---"),
      plugin.name,
    );
// The website copy points at the same folder through git, since only the JSON file is fetched.
const hosted = JSON.parse(readFileSync("apps/docs/public/marketplace.json", "utf8"));
assert.deepEqual(
  { ...hosted, plugins: hosted.plugins.map((p) => ({ ...p, source: p.source.path })) },
  { ...market, plugins: market.plugins.map((p) => ({ ...p, source: p.source.slice(2) })) },
  "apps/docs/public/marketplace.json must mirror .claude-plugin/marketplace.json",
);
// npx skills add sabled.vercel.app reads this index and checks the digest.
const index = JSON.parse(
  readFileSync("apps/docs/public/.well-known/agent-skills/index.json", "utf8"),
);
for (const entry of index.skills) {
  const artifact = readFileSync("apps/docs/public/.well-known/agent-skills/" + entry.url);
  assert.equal(entry.digest, "sha256:" + createHash("sha256").update(artifact).digest("hex"));
  assert.match(entry.name, /^(?!.*--)[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/);
  assert.ok(entry.description.length <= 1024);
  assert.ok(unzipSync(artifact)["SKILL.md"], "SKILL.md at the archive root");
}
const run = (...args) =>
  spawnSync(process.execPath, [root + "/scripts/lookup.mjs", ...args], { encoding: "utf8" });
assert.match(JSON.parse(run("ThemeOptions").stdout).declaration, /interface ThemeOptions/);
assert.ok(JSON.parse(run("--search", "date").stdout).exports.includes("DatePicker"));
assert.match(run("Select", "--api", "missing.json").stderr, /Reference not found/);
// npx sabled skill: the installer bundled in the npm package (needs npm run build first).
const app = mkdtempSync(join(tmpdir(), "sabled-skill-"));
try {
  writeFileSync(join(app, "package.json"), "{}");
  execFileSync(process.execPath, [join(process.cwd(), "packages/sabled/bin/sabled.mjs"), "skill"], {
    cwd: app,
  });
  for (const dir of [".claude/skills/sabled", ".agents/skills/sabled"]) {
    assert.ok(existsSync(join(app, dir, "SKILL.md")), dir);
    const out = execFileSync(process.execPath, [join(app, dir, "scripts/lookup.mjs"), "Select"], {
      cwd: app,
      encoding: "utf8",
    });
    assert.deepEqual(JSON.parse(out).props, api.props.Select, dir);
  }
} finally {
  rmSync(app, { recursive: true, force: true });
}
console.log("Verified offline skill for", Object.keys(api.standalone).length, "components");
