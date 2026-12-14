import { cpSync, mkdirSync, copyFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const root = "dist/sabled-ui";
const source = "apps/docs/public/sabled-api.json";
const api = JSON.parse(readFileSync(source, "utf8"));
cpSync("skills/sabled-ui", root, { recursive: true });
mkdirSync(root + "/references", { recursive: true });
copyFileSync(source, root + "/references/sabled-api.json");
for (const [name, example] of Object.entries(api.standalone)) {
  const result = JSON.parse(
    execFileSync(process.execPath, [root + "/scripts/lookup.mjs", name], { encoding: "utf8" }),
  );
  assert.equal(result.version, api.version);
  assert.equal(result.example, example);
  assert.deepEqual(result.props, api.props[name]);
}
console.log("Verified offline skill for", Object.keys(api.standalone).length, "components");
