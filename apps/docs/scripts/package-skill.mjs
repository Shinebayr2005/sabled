// Packages skills/sabled for every install path:
//   npx skills add sabled.vercel.app      -> /.well-known/agent-skills/index.json + sabled.zip
//   /plugin marketplace add https://sabled.vercel.app/marketplace.json (public/marketplace.json)
//   manual download                        -> /downloads/sabled.zip (sabled-ui.zip kept for old links)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { zipSync } from "fflate";
const root = new URL("../public/", import.meta.url);
const skillDir = new URL("../../../skills/sabled/", import.meta.url);
const api = readFileSync(new URL("sabled-api.json", root));
const { version } = JSON.parse(api);
// Minified copy inside the skill folder, so git-based installs work offline without a ZIP.
const compact = JSON.stringify(JSON.parse(api)) + "\n";
writeFileSync(new URL("references/sabled-api.json", skillDir), compact);

const skill = { "references/sabled-api.json": Buffer.from(compact) };
for (const file of [
  "SKILL.md",
  "scripts/lookup.mjs",
  "agents/openai.yaml",
  "references/recipes.md",
]) {
  skill[file] = Buffer.from(readFileSync(new URL(file, skillDir), "utf8").replaceAll("\r\n", "\n"));
}
const description = /\ndescription: (.+)\n/.exec(skill["SKILL.md"].toString())[1];
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const options = { level: 9, mtime: new Date(2020, 0, 1) };

// Download: one "sabled" folder to extract into .claude/skills/ or .agents/skills/.
const archive = zipSync(
  Object.fromEntries(Object.entries(skill).map(([k, v]) => ["sabled/" + k, v])),
  options,
);
const sha = sha256(archive);
const downloads = new URL("downloads/", root);
mkdirSync(downloads, { recursive: true });
for (const name of [
  "sabled.zip",
  "sabled-ui.zip",
  "sabled-" + version + "-" + sha.slice(0, 12) + ".zip",
]) {
  writeFileSync(new URL(name, downloads), archive);
  writeFileSync(new URL(name + ".sha256", downloads), sha + "  " + name + "\n");
}

// Agent Skills discovery 0.2.0: SKILL.md sits at the archive root.
const flat = zipSync(skill, options);
const wellKnown = new URL(".well-known/agent-skills/", root);
mkdirSync(wellKnown, { recursive: true });
writeFileSync(new URL("sabled.zip", wellKnown), flat);
writeFileSync(
  new URL("index.json", wellKnown),
  JSON.stringify(
    {
      $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
      skills: [
        {
          name: "sabled",
          type: "archive",
          description,
          url: "sabled.zip",
          digest: "sha256:" + sha256(flat),
        },
      ],
    },
    null,
    2,
  ) + "\n",
);
console.log("Sabled skill", version, sha);
