// Summarises graded agent runs (dist/agent-results/*/grade.json, the latest per
// agent, arm, language and task) into apps/docs/src/agent-eval.json for the docs.
// Run after npm run grade:agent. Runs from older sabled versions stay listed
// with their version, so the table never mixes them with current ones.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TASKS } from "./agent-tasks.mjs";

const root = "dist/agent-results";
const out = "apps/docs/src/agent-eval.json";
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
console.log(`${out}: ${data.tasks.length} tasks, ${runs.length} runs`);
