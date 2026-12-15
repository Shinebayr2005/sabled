import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
  existsSync,
  cpSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
const root = mkdtempSync(join(tmpdir(), "sabled-cli-"));
const app = join(root, "apps/shop");
const cwd = join(app, "src/app");
const cli = resolve("packages/sabled/bin/sabled.mjs");
const pkg = JSON.parse(readFileSync("packages/sabled/package.json", "utf8"));
function run(args, expected = 0) {
  const result = spawnSync(process.execPath, [cli, ...args, "--json"], { cwd, encoding: "utf8" });
  assert.equal(result.status, expected, args.join(" ") + " " + result.stderr);
  const data = JSON.parse(result.stdout || result.stderr);
  assert.equal(data.schemaVersion, 1);
  return data;
}
function put(file, value) {
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, JSON.stringify(value));
}
try {
  mkdirSync(cwd, { recursive: true });
  put(join(app, "package.json"), { dependencies: { next: "16" } });
  put(join(app, "tsconfig.json"), {});
  assert.equal(run(["info"]).sabled, null);
  assert.equal(run(["skill", "doctor"], 1).ok, false);
  const local = join(root, "node_modules/sabled");
  put(join(local, "package.json"), pkg);
  cpSync("packages/sabled/skill", join(local, "skill"), { recursive: true });
  const info = run(["info"]);
  assert.equal(info.framework, "nextjs");
  assert.equal(info.typescript, true);
  assert.deepEqual(info.routers, ["app"]);
  assert.equal(info.sabled, pkg.version);
  const dry = run([
    "skill",
    "--dry-run",
    "--agent",
    "cursor,gemini,opencode,copilot,devin,windsurf,codex",
  ]);
  assert.equal(dry.skills.length, 1);
  assert(!existsSync(join(app, ".agents")));
  assert.equal(run(["skill"]).skills.length, 2);
  assert(run(["skill", "doctor"]).ok);
  assert(run(["skill"]).skills.every((s) => s.action === "unchanged"));
  const custom = join(app, ".agents/skills/sabled/SKILL.md");
  writeFileSync(custom, "local edits");
  assert.equal(run(["skill", "doctor", "--agent", "cursor"], 1).skills[0].status, "modified");
  run(["skill"], 1);
  assert.equal(readFileSync(custom, "utf8"), "local edits");
  const replacement = run(["skill", "--agent", "codex", "--force"]).skills[0];
  assert.equal(readFileSync(join(replacement.backup, "SKILL.md"), "utf8"), "local edits");
  run(["skill", "--agent", "__proto__"], 1);
  const table = run(["api", "DataTable"]);
  assert(table.required.includes("loadPage"));
  assert(table.relatedTypes.includes("DataQuery"));
  assert.equal(table.source, "installed");
  assert.match(run(["api", "ThemeOptions"]).declaration, /ThemeOptions/);
  assert.equal(run(["api", "ThemeProvider"], 1).error.code, "UNKNOWN_EXPORT");
  for (const [query, expected] of Object.entries({
    хүснэгт: "DataTable",
    "order approval": "confirm",
    батлах: "confirm",
    "dark mode": "ThemeToggle",
    "олон сонголт": "Select",
    "date range": "DateRangePicker",
    "data-table": "DataTable",
    "хажуу цэс": "Sidebar",
    "notification message": "message",
    "олон сонголттой талбар": "Select",
    "multi select": "Select",
    "огнооны интервал": "DateRangePicker",
    "харанхуй горим": "ThemeToggle",
    "side navigation": "Sidebar",
    мэдэгдэл: "message",
    хайлт: "SearchInput",
    "search input": "SearchInput",
    нэвтрэх: "Form",
    "login form": "Form",
    "харилцах цонх": "Modal",
    dialog: "Modal",
    график: "LineChart",
    "line chart": "LineChart",
    хуудаслалт: "Pagination",
    "page navigation": "Pagination",
    "файл оруулах": "Upload",
    "file upload": "Upload",
    цэс: "Menu",
    "navigation menu": "Menu",
    "ачаалж байна": "Skeleton",
    "loading state": "Skeleton",
    алдаа: "ErrorBoundary",
    "error boundary": "ErrorBoundary",
    "засварлах мөр": "DataTable",
    "editable rows": "DataTable",
    хадгалах: "Button",
    "save button": "Button",
    унтраалга: "Switch",
    "toggle setting": "Switch",
    зөвшөөрөх: "confirm",
    "confirm deletion": "confirm",
  })) {
    assert(run(["search", query]).top.includes(expected), query);
  }
  put(join(app, "node_modules/sabled/package.json"), { ...pkg, version: "0.8.0" });
  assert.equal(run(["skill", "doctor"], 1).sabled, "0.8.0");
  assert(run(["api", "Select"]).notes.length);
  const frames = [
    {
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-11-25",
        clientInfo: { name: "workspace", version: "1" },
        capabilities: {},
      },
    },
    { method: "notifications/initialized" },
    { id: 2, method: "tools/call", params: { name: "sabled_api", arguments: { name: "Select" } } },
  ];
  const mismatch = spawnSync(process.execPath, [cli, "mcp"], {
    cwd,
    encoding: "utf8",
    input: frames.map((frame) => JSON.stringify({ jsonrpc: "2.0", ...frame })).join("\n") + "\n",
    timeout: 10000,
  });
  assert.equal(mismatch.status, 0, mismatch.stderr);
  const reply = JSON.parse(mismatch.stdout.trim().split("\n").at(-1)).result;
  assert.equal(reply.isError, true);
  assert.equal(JSON.parse(reply.content[0].text).code, "VERSION_MISMATCH");
  console.log(
    "CLI, workspace versions, offline lookup, bilingual search and safe reinstall passed",
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}
