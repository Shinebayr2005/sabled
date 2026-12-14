import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { unzipSync } from "fflate";
import { createHash } from "node:crypto";
import { spawnSync, execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const root = "dist/sabled-ui";
const source = "apps/docs/public/sabled-api.json";
const api = JSON.parse(readFileSync(source, "utf8"));
const zip = "apps/docs/public/downloads/sabled-ui.zip";
const data = readFileSync(zip);
const hash = createHash("sha256").update(data).digest("hex");
assert.equal(readFileSync(zip + ".sha256", "utf8").trim(), hash + "  sabled-ui.zip");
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
  writeFileSync(target, files["sabled-ui/" + file]);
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
const skillDir = "skills/sabled-ui";
assert.equal(
  readFileSync(skillDir + "/references/sabled-api.json", "utf8"),
  JSON.stringify(api) + "\n",
  "skills/sabled-ui/references/sabled-api.json is stale: run npm run build:skill and commit it",
);
const skill = readFileSync(skillDir + "/SKILL.md", "utf8");
assert.match(skill, /^---\nname: sabled-ui\ndescription: .{40,1024}\n/, "SKILL.md frontmatter");
const market = JSON.parse(readFileSync(".claude-plugin/marketplace.json", "utf8"));
for (const plugin of market.plugins)
  for (const dir of plugin.skills ?? ["./"])
    assert.ok(
      readFileSync(plugin.source + "/" + dir + "/SKILL.md", "utf8").startsWith("---"),
      plugin.name,
    );
const run = (...args) =>
  spawnSync(process.execPath, [root + "/scripts/lookup.mjs", ...args], { encoding: "utf8" });
assert.match(JSON.parse(run("ThemeOptions").stdout).declaration, /interface ThemeOptions/);
assert.ok(JSON.parse(run("--search", "date").stdout).exports.includes("DatePicker"));
assert.match(run("Select", "--api", "missing.json").stderr, /Reference not found/);
console.log("Verified offline skill for", Object.keys(api.standalone).length, "components");
