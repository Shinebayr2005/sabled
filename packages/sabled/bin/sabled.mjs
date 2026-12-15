#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { project } from "./project.mjs";
import { install, inspect } from "./install.mjs";
import { homedir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const source = fileURLToPath(new URL("../skill/", import.meta.url));
const [command, ...rest] = process.argv.slice(2);

// Each agent reads skills from one of these folders. OpenCode reads both.
const AGENTS = {
  cursor: { label: "Cursor", dir: ".agents/skills" },
  copilot: { label: "GitHub Copilot", dir: ".agents/skills" },
  gemini: { label: "Gemini CLI", dir: ".agents/skills" },
  windsurf: { label: "Windsurf", dir: ".agents/skills" },
  devin: { label: "Devin", dir: ".agents/skills" },
  claude: { label: "Claude Code", dir: ".claude/skills" },
  codex: { label: "Codex", dir: ".agents/skills" },
  opencode: { label: "OpenCode", dir: ".agents/skills" },
};

const help = `sabled ${pkg.version}

Usage
  npx sabled mcp             Serve read-only MCP tools over stdio
  npx sabled info [--json]   Inspect the consuming project
  npx sabled api <name> [--json]
  npx sabled search <query> [--json]
  npx sabled skill doctor [--json] [--agent names]
  npx sabled skill [options]   Install the Sabled skill for your coding agents

Options
  -g, --global          Install for every project (in your home folder)
  -a, --agent <names>   Comma-separated: ${Object.keys(AGENTS).join(", ")} (default: all)
  --force               Back up a modified or unmanaged skill before replacing it
  --dry-run             Show where it would install without writing
  -h, --help            Show this help

After installing, start a new agent session and type /sabled (Claude Code)
or $sabled (Codex), or just mention Sabled in your request.`;

const json = rest.includes("--json");
if (json) rest.splice(rest.indexOf("--json"), 1);
function fail(message) {
  if (json) {
    console.error(
      JSON.stringify({ schemaVersion: 1, error: { code: "INVALID_ARGUMENT", message } }),
    );
    process.exit(1);
  }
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
async function main() {
  if (command === "mcp") {
    if (rest.length || json) fail("Expected sabled mcp without options");
    const { serve } = await import("./mcp.mjs");
    await serve(pkg.version);
  } else if (command === "info") {
    if (rest.length) fail("Unexpected info argument");
    console.log(JSON.stringify(project(process.cwd(), pkg.version), null, 2));
    process.exitCode = 0;
  } else if (command === "api" || command === "search") {
    if (
      !rest.length ||
      rest.some((a) => a.startsWith("-")) ||
      (command === "api" && rest.length !== 1)
    )
      fail("Expected " + command + " input");
    const { runLookup } = await import("../skill/scripts/lookup.mjs");
    runLookup(command === "search" ? ["--search", rest.join(" ")] : rest, json);
  } else {
    if (command !== "skill") fail("unknown command " + command);

    const doctor = rest[0] === "doctor";
    if (doctor) rest.shift();
    let force = false;
    let global = false;
    let dryRun = false;
    let agents = Object.keys(AGENTS);
    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i];
      if (arg === "-g" || arg === "--global") global = true;
      else if (arg === "--force") force = true;
      else if (arg === "--dry-run") dryRun = true;
      else if (arg === "-h" || arg === "--help") {
        console.log(help);
        process.exit(0);
      } else if (arg === "-a" || arg === "--agent" || arg.startsWith("--agent=")) {
        const value = arg.includes("=") ? arg.slice(arg.indexOf("=") + 1) : rest[++i];
        if (!value) fail("expected agent names after " + arg);
        agents = value.split(",").map((a) => a.trim().toLowerCase());
        const unknown = agents.filter((a) => !Object.hasOwn(AGENTS, a));
        if (unknown.length) fail("unknown agent " + unknown.join(", "));
      } else fail("unknown option " + arg);
    }

    if (!existsSync(join(source, "SKILL.md")))
      fail("this sabled package has no bundled skill; reinstall sabled");

    const app = project(process.cwd(), pkg.version);
    const base = global ? homedir() : app.root;
    if (!json && !global && !existsSync(join(base, "package.json")))
      console.warn("note: no package.json here. Run this in your project root, or use --global.");

    // Several agents can share one folder; install each folder once.
    const targets = new Map();
    for (const agent of agents) {
      const dir = join(base, AGENTS[agent].dir, "sabled");
      targets.set(dir, [...(targets.get(dir) ?? []), AGENTS[agent].label]);
    }

    const checks = [...targets].map(([dir, labels]) => ({
      dir,
      agents: labels,
      ...inspect(dir, pkg.version),
    }));
    if (doctor) {
      const ok = app.sabled === pkg.version && checks.every((c) => c.status === "ready");
      console.log(JSON.stringify({ ...app, ok, skills: checks }, null, 2));
      if (!ok) process.exitCode = 1;
    } else {
      for (const { dir, status } of checks) {
        if (["redirected", "blocked"].includes(status)) fail("Unsafe destination " + dir);
        if (!force && !dryRun && ["modified", "unmanaged"].includes(status))
          fail(
            "Local skill at " + dir + " needs review. Use --force to retain a backup and replace.",
          );
      }
      for (const check of checks) {
        const { dir, status, agents } = check;
        const shown = (global ? "~/" : "") + relative(base, dir).replaceAll("\\", "/");
        const action = status === "ready" ? "unchanged" : dryRun ? "would install" : "installed";
        if (!dryRun && status !== "ready") check.backup = install(dir, source, pkg.version);
        check.action = action;
        if (!json)
          console.log(
            action +
              " " +
              shown +
              " (" +
              agents.join(", ") +
              ")" +
              (check.backup ? " backup " + check.backup : ""),
          );
      }
      if (json)
        console.log(JSON.stringify({ schemaVersion: 1, version: pkg.version, skills: checks }));
      else if (!dryRun)
        console.log(
          "Sabled skill " +
            pkg.version +
            " ready. Open a new session and use /sabled (Claude Code) or $sabled (Codex).",
        );
    }
  }
}
main().catch((error) => fail(error.message));
