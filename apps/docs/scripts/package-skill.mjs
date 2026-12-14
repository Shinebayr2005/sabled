import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { zipSync } from "fflate";
const root = new URL("../public/", import.meta.url);
const api = readFileSync(new URL("sabled-api.json", root));
const { version } = JSON.parse(api);
const files = { "sabled-ui/references/sabled-api.json": api };
for (const file of [
  "SKILL.md",
  "scripts/lookup.mjs",
  "agents/openai.yaml",
  "references/recipes.md",
]) {
  const text = readFileSync(
    new URL("../../../skills/sabled-ui/" + file, import.meta.url),
    "utf8",
  ).replaceAll("\r\n", "\n");
  files["sabled-ui/" + file] = Buffer.from(text);
}
const archive = zipSync(files, { level: 9, mtime: new Date(2020, 0, 1) });
const sha = createHash("sha256").update(archive).digest("hex");
const dir = new URL("downloads/", root);
mkdirSync(dir, { recursive: true });
for (const name of ["sabled-ui.zip", "sabled-ui-" + version + "-" + sha.slice(0, 12) + ".zip"]) {
  writeFileSync(new URL(name, dir), archive);
  writeFileSync(new URL(name + ".sha256", dir), sha + "  " + name + "\n");
}
console.log("Sabled UI skill", version, sha);
