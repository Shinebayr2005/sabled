// Proves the AI-eval graders: every task's reference answer must compile under
// strict TypeScript and pass its browser checks. Run after npm run build.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TASKS } from "./agent-tasks.mjs";

const pilot = JSON.parse(readFileSync("research/agent-pilot.json", "utf8"));
const ids = Object.keys(TASKS);
const listed = pilot.tasks.map((t) => t.id);
const missing = ids.filter((id) => !listed.includes(id));
const extra = listed.filter((id) => !ids.includes(id));
if (missing.length || extra.length)
  throw Error(`agent-pilot.json and agent-tasks.mjs differ: ${[...missing, ...extra]}`);
const answers = readdirSync("scripts/agent-eval").map((f) => f.replace(/\.tsx$/, ""));
const noAnswer = ids.filter((id) => !answers.includes(id));
if (noAnswer.length) throw Error("No reference answer for " + noAnswer.join(", "));

const root = "dist/agent-eval-reference";
rmSync(root, { recursive: true, force: true });
const { version } = JSON.parse(readFileSync("packages/sabled/package.json", "utf8"));
// known-wrong answers (toISOString dates, no double-click guard, several panels
// open, an export that does not exist) must fail, or the graders prove nothing
const wrong = readdirSync("scripts/agent-eval-wrong").map((f) => f.replace(/\.tsx$/, ""));
const store = (kind, id, dir) => {
  const folder = join(root, `${kind}-${id}`);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "answer.txt"), readFileSync(`${dir}/${id}.tsx`, "utf8"));
  writeFileSync(
    join(folder, "result.json"),
    JSON.stringify({ key: `${kind}-${id}`, agent: kind, task: id, sabled: version }),
  );
};
for (const id of ids) store("reference", id, "scripts/agent-eval");
for (const id of wrong) store("wrong", id, "scripts/agent-eval-wrong");
spawnSync(process.execPath, ["scripts/grade-agent.mjs", "--root=" + root], {
  stdio: "inherit",
});
const accepted = wrong.filter(
  (id) => JSON.parse(readFileSync(join(root, "wrong-" + id, "grade.json"), "utf8")).interaction,
);
if (accepted.length) throw Error("Graders accepted wrong answers: " + accepted.join(", "));
const grades = ids.map((id) =>
  JSON.parse(readFileSync(join(root, "reference-" + id, "grade.json"), "utf8")),
);
const failed = grades.filter((g) => !g.interaction);
if (failed.length) throw Error("Reference answers failed: " + failed.map((g) => g.task).join(", "));
console.log(
  `All ${ids.length} graders accept their reference answer and reject ${wrong.length} wrong ones.`,
);
