// Opt-in synthetic code-generation benchmark. The CLI writes no project files.
// Store replies as data. Only the browser grader may evaluate their contents.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";

const [agent, language, taskId, arm = "current"] = process.argv.slice(2);
const pilot = JSON.parse(readFileSync("research/agent-pilot.json", "utf8"));
const cases = pilot.tasks.filter((t) => !taskId || taskId === "all" || t.id === taskId);
if (
  !["codex", "claude", "preview"].includes(agent) ||
  !["mn", "en"].includes(language) ||
  !cases.length ||
  !["current", "none", "baseline"].includes(arm)
)
  throw Error(
    "Usage: npm run bench:agent -- <preview|codex|claude> <mn|en> [task|all] [current|none|baseline]",
  );
const cli = "packages/sabled/bin/sabled.mjs";
const api = JSON.parse(readFileSync("skills/sabled/references/sabled-api.json", "utf8"));
const fixtures = {
  "numeric-multiselect": [
    "Select Button",
    'Use Select multiple searchable clearable with label "Cities", option names Ulaanbaatar/Darkhan/Erdenet, and a Save button. Component props { saveCities: (ids: number[]) => void }.',
  ],
  "approve-order": [
    "Button confirm message",
    'Props { approve: () => Promise<void> }. Use Button labelled Approve and imperative confirm with confirmText "Yes". Report success with message.success("Saved"), failure with message.error("Failed").',
  ],
  "paged-orders": [
    "DataTable DataQuery DataPage Button",
    "No props. Next App Router client module. Use DataTable with searchable pageSize 2, label Search, sortable Amount column, New order button. GET /orders?page=1&search=&direction= (page is 1-based; direction is ascending, descending or empty). JSON {rows:{id:string,amount:number}[],total:number}. Use loadPage and forward the signal.",
  ],
};
const version =
  agent === "preview"
    ? "preview"
    : spawnSync(agent, ["--version"], { encoding: "utf8" }).stdout?.trim();
if (!version) throw Error("Missing agent CLI");
const work = mkdtempSync(join(tmpdir(), "sabled-prompt-"));
try {
  for (const task of cases) {
    const [names, contract] = fixtures[task.id];
    const instructions =
      "Synthetic UI benchmark. Do not use any tools or access files. Output only one complete TSX file, default export a React function component. Imports from react and sabled only. TypeScript strict, react-jsx, no any or suppressed errors. Use the specified English accessible labels for the test harness. " +
      contract;
    let context = "";
    if (arm !== "none") {
      const skill =
        arm === "current"
          ? readFileSync("skills/sabled/SKILL.md", "utf8")
          : spawnSync("git", ["show", "sabled@" + pilot.baseline + ":skills/sabled/SKILL.md"], {
              encoding: "utf8",
            }).stdout;
      if (!skill) throw Error("Missing baseline tag");
      const entries = names.split(" ").map((name) => {
        const result = spawnSync(process.execPath, [cli, "api", name, "--json"], {
          encoding: "utf8",
        });
        if (result.status !== 0) throw Error(result.stderr);
        const ref = JSON.parse(result.stdout);
        if (ref.version !== api.version) throw Error("Stale reference");
        return {
          name,
          props: ref.props,
          example: ref.example,
          signatures: ref.signatures,
          declaration: ref.declaration,
        };
      });
      context =
        "Reference only, lookup already performed. Ignore setup commands.\n" +
        skill +
        "\n" +
        JSON.stringify(entries);
    }
    const prompt = [context, instructions, task[language]].join("\n");
    const key = [agent, arm, language, task.id].join("-");
    const record = {
      key,
      agent,
      version,
      arm,
      language,
      task: task.id,
      sabled: api.version,
      promptSha256: createHash("sha256").update(prompt).digest("hex"),
    };
    if (agent === "preview") {
      console.log(record);
      continue;
    }
    mkdirSync("dist/agent-results", { recursive: true });
    const out = mkdtempSync("dist/agent-results/" + key + "-");
    const args =
      agent === "codex"
        ? [
            "exec",
            "--ephemeral",
            "--skip-git-repo-check",
            "--sandbox",
            "read-only",
            "--ignore-user-config",
            "--color",
            "never",
            "-",
          ]
        : [
            "-p",
            "--tools",
            "",
            "--no-session-persistence",
            "--strict-mcp-config",
            "--output-format",
            "text",
          ];
    const start = Date.now();
    const result = spawnSync(agent, args, {
      cwd: work,
      input: prompt,
      encoding: "utf8",
      timeout: 150000,
      maxBuffer: 2000000,
    });
    const source =
      result.stdout
        ?.trim()
        .replace(/^```(?:tsx|typescript|jsx)?\s*/i, "")
        .replace(/\s*```$/, "") ?? "";
    record.durationMs = Date.now() - start;
    record.status = result.status === 0 && source ? "generated" : "unavailable";
    record.model = result.stderr?.match(/^model:\s*(.+)$/m)?.[1] ?? null;
    writeFileSync(join(out, "result.json"), JSON.stringify(record, null, 2));
    console.log(out, record.status);
    if (record.status !== "generated") {
      console.error(
        result.error?.code ?? "Check CLI login, permissions or quota.",
        "Exit",
        result.status,
      );
      process.exitCode = 1;
      break;
    }
    writeFileSync(join(out, "answer.txt"), source);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
