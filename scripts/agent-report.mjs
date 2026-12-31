// Summarises graded agent runs (dist/agent-results/*/grade.json, the latest per
// agent, arm, language and task) into research/agent-eval.json and the table in research/agent-eval.md.
// Run after npm run grade:agent. Runs from older sabled versions stay listed
// with their version, so the table never mixes them with current ones.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TASKS } from "./agent-tasks.mjs";

const root = "dist/agent-results";
const out = "research/agent-eval.json";
const previous = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : { runs: [] };
const pilot = JSON.parse(readFileSync("research/agent-pilot.json", "utf8"));
const latest = new Map();
for (const name of existsSync(root) ? readdirSync(root) : []) {
  const file = join(root, name, "grade.json");
  if (!existsSync(file)) continue;
  const grade = JSON.parse(readFileSync(file, "utf8"));
  const time = statSync(file).mtimeMs;
  const key = [grade.agent, grade.arm, grade.language, grade.task].join("|");
  if ((latest.get(key)?.time ?? 0) < time) latest.set(key, { grade, time });
}
const groups = new Map();
for (const { grade } of latest.values()) {
  const key = [grade.agent, grade.arm, grade.language, grade.sabled].join("|");
  const group = groups.get(key) ?? {
    agent: grade.agent,
    agentVersion: grade.version,
    arm: grade.arm,
    language: grade.language,
    sabled: grade.sabled,
    tasks: 0,
    compiled: 0,
    passed: 0,
    invented: 0,
  };
  group.tasks++;
  // older grades predate the compiled field: no type errors means it compiled
  if (grade.compiled ?? grade.types.length === 0) group.compiled++;
  if (grade.interaction) group.passed++;
  group.invented += grade.invented ?? 0;
  groups.set(key, group);
}
// keep runs recorded on other machines that this one has no results for
const runs = [...groups.values()];
for (const run of previous.runs)
  if (!runs.some((r) => ["agent", "arm", "language", "sabled"].every((k) => r[k] === run[k])))
    runs.push(run);
runs.sort(
  (a, b) =>
    b.sabled.localeCompare(a.sabled, "en", { numeric: true }) || a.agent.localeCompare(b.agent),
);
const data = {
  tasks: pilot.tasks.filter((t) => TASKS[t.id]).map(({ id, en, mn }) => ({ id, en, mn })),
  runs,
};
writeFileSync(out, JSON.stringify(data, null, 2) + "\n");
const row = (cells) => `| ${cells.join(" | ")} |`;
writeFileSync(
  "research/agent-eval.md",
  `# Agent evaluation

Written by \`npm run report:agent\` from [agent-eval.json](agent-eval.json). Do not edit by hand.

Coding agents get the same ${data.tasks.length} product tasks with the Sabled skill and without it, in English and Mongolian. Each answer is one try, without retries.

- **Compiles**: strict TypeScript, no \`any\`, no suppressed errors, imports only from react and sabled.
- **Works**: a browser test uses the component with the mouse and keyboard and checks what it sends.
- **Invented API**: type errors that name a prop, export or member Sabled does not have.

${[
  row(["Agent", "Skill", "Language", "Sabled", "Compiles", "Works", "Invented API"]),
  row(Array(7).fill("---")),
  ...runs.map((r) =>
    row([
      `${r.agent} ${r.agentVersion}`,
      r.arm === "none" ? "without" : "with",
      r.language,
      r.sabled,
      `${r.compiled}/${r.tasks}`,
      `${r.passed}/${r.tasks}`,
      r.invented,
    ]),
  ),
].join("\n")}

## Run it

\`\`\`sh
npm ci && npm run build
npm run bench:agent -- claude en all current   # or codex; mn; none for no skill
npm run grade:agent -- --latest
npm run report:agent
\`\`\`

## Tasks

${data.tasks.map((t, i) => `${i + 1}. ${t.en}`).join("\n")}
`,
);
console.log(`${out}: ${data.tasks.length} tasks, ${runs.length} runs`);
