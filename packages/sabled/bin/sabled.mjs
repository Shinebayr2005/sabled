#!/usr/bin/env node
// npx sabled skill  -> install the Sabled agent skill for Claude Code, Codex and OpenCode.
import { cpSync, existsSync, readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const source = fileURLToPath(new URL("../skill/", import.meta.url));
const [command, ...rest] = process.argv.slice(2);

// Each agent reads skills from one of these folders. OpenCode reads both.
const AGENTS = {
  claude: { label: "Claude Code", dir: ".claude/skills" },
  codex: { label: "Codex", dir: ".agents/skills" },
  opencode: { label: "OpenCode", dir: ".agents/skills" },
};

const help = `sabled ${pkg.version}

Usage
  npx sabled skill [options]   Install the Sabled skill for your coding agents

Options
  -g, --global          Install for every project (in your home folder)
  -a, --agent <names>   Comma-separated: ${Object.keys(AGENTS).join(", ")} (default: all)
  --dry-run             Show where it would install without writing
  -h, --help            Show this help

After installing, start a new agent session and type /sabled (Claude Code)
or $sabled (Codex), or just mention Sabled in your request.`;

function fail(message) {
  console.error("sabled: " + message + "\n\n" + help);
  process.exit(1);
}

if (!command || command === "help" || command === "-h" || command === "--help") {
  console.log(help);
  process.exit(0);
}
if (command === "-v" || command === "--version") {
  console.log(pkg.version);
  process.exit(0);
}
if (command !== "skill") fail("unknown command " + command);

let global = false;
let dryRun = false;
let agents = Object.keys(AGENTS);
for (let i = 0; i < rest.length; i++) {
  const arg = rest[i];
  if (arg === "-g" || arg === "--global") global = true;
  else if (arg === "--dry-run") dryRun = true;
  else if (arg === "-h" || arg === "--help") {
    console.log(help);
    process.exit(0);
  } else if (arg === "-a" || arg === "--agent" || arg.startsWith("--agent=")) {
    const value = arg.includes("=") ? arg.slice(arg.indexOf("=") + 1) : rest[++i];
    if (!value) fail("expected agent names after " + arg);
    agents = value.split(",").map((a) => a.trim().toLowerCase());
    const unknown = agents.filter((a) => !AGENTS[a]);
    if (unknown.length) fail("unknown agent " + unknown.join(", "));
  } else fail("unknown option " + arg);
}

if (!existsSync(join(source, "SKILL.md")))
  fail("this sabled package has no bundled skill; reinstall sabled");

const base = global ? homedir() : process.cwd();
if (!global && !existsSync(join(base, "package.json")))
  console.warn("note: no package.json here. Run this in your project root, or use --global.");

// Several agents can share one folder; install each folder once.
const targets = new Map();
for (const agent of agents) {
  const dir = join(base, AGENTS[agent].dir, "sabled");
  targets.set(dir, [...(targets.get(dir) ?? []), AGENTS[agent].label]);
}

for (const [dir, labels] of targets) {
  const shown = global ? "~/" + relative(base, dir) : relative(base, dir) || ".";
  if (!dryRun) {
    rmSync(dir, { recursive: true, force: true });
    cpSync(source, dir, { recursive: true });
  }
  console.log(
    (dryRun ? "would install " : "installed ") +
      shown.replaceAll("\\", "/") +
      "  (" +
      labels.join(", ") +
      ")",
  );
}
if (!dryRun)
  console.log(
    `\nSabled skill ${pkg.version} is ready. Start a new agent session and type /sabled (Claude Code) or $sabled (Codex).`,
  );
