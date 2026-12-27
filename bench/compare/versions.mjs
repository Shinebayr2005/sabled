// The built library next to a published version of itself, before a release.
//
// Both are bundled with React in production mode. Every run gets a fresh
// Chromium page and the two take turns, so a busy moment of the computer hits
// both. Each scenario mounts in one synchronous commit, then renders again;
// reading the library's style sheets, the same for both, is left out.
//
// Run from the repository root after `npm run build` and
// `npm install --prefix bench/compare`:
//   npm run bench:versions -- 0.9.34 [--runs 15] [--json research/file.json]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync } from "node:zlib";
import { chromium } from "@playwright/test";
import { build } from "vite";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const version = args[0];
if (!/^\d+\.\d+\.\d+$/.test(version ?? ""))
  throw new Error("Usage: npm run bench:versions -- <published version>");
const RUNS = Number(option("--runs") ?? 15);

/** What each copy renders. `i` is the copy, `k` changes on the second render. */
const SCENARIOS = {
  Button: [1000, `<S.Button>Save {i + k}</S.Button>`],
  "Button, own class": [
    1000,
    `<S.Button className="rounded-full px-6 bg-red-500">Save {i + k}</S.Button>`,
  ],
  "Button, a class per copy": [
    1000,
    `<S.Button className={"w-[" + (i + k * 1000) + "px] rounded-full"}>Save</S.Button>`,
  ],
  Input: [500, `<S.Input aria-label="Name" placeholder={"Name " + k} />`],
  Checkbox: [500, `<S.Checkbox>Row {i + k}</S.Checkbox>`],
  "Radio group": [100, `<S.RadioGroup label={"Size " + k} options={OPTIONS} />`],
  Select: [200, `<S.Select aria-label={"Fruit " + k} options={OPTIONS} />`],
  Chip: [1000, `<S.Chip onClose={() => {}}>Tag {i + k}</S.Chip>`],
  Card: [500, `<S.Card className="p-8">Card {i + k}</S.Card>`],
  DatePicker: [
    200,
    `<S.DatePicker aria-label={"Due " + k} defaultValue={new Date(2026, 11, 25)} />`,
  ],
  NumberFormatter: [1000, `<S.NumberFormatter value={1234.5 + i + k} locale="en" decimals={2} />`],
  "Calendar, en": [20, `<S.Calendar locale="en" key={k} defaultValue={new Date(2026, 11, 25)} />`],
  "Calendar, mn": [20, `<S.Calendar locale="mn" key={k} defaultValue={new Date(2026, 11, 25)} />`],
  "Table, 500 rows": [
    1,
    `<S.Table aria-label={"Orders " + k} columns={COLUMNS} data={ROWS} rowKey="id" />`,
  ],
  "Tree, 1,000 items": [1, `<S.Tree aria-label={"Files " + k} data={TREE} />`],
};

const entry = `import * as React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import * as S from "sabled";
const OPTIONS = ["Apple", "Banana", "Cherry", "Grape", "Lemon"].map((label) => ({ value: label, label }));
const COLUMNS = ["id", "name", "city", "total"].map((key) => ({ key, title: key, dataIndex: key, header: key }));
const ROWS = Array.from({ length: 500 }, (_, i) => ({ id: "o" + i, name: "Name " + i, city: "City " + (i % 9), total: i }));
const TREE = Array.from({ length: 1000 }, (_, i) => ({ key: "t" + i, value: "t" + i, id: "t" + i, title: "File " + i, label: "File " + i }));
const MANY = Array.from({ length: 2000 }, (_, i) => ({ value: "v" + i, label: "Option " + i }));
window.BENCH = { React, createRoot, flushSync, S, MANY, scenes: {
${Object.entries(SCENARIOS)
  .map(([name, [, jsx]]) => `  ${JSON.stringify(name)}: (i, k) => (${jsx}),`)
  .join("\n")}
} };
`;

const temp = mkdtempSync(join(tmpdir(), "sabled-versions-"));
const tmp = join(here, ".versions");

const bundle = async (packageDir) => {
  mkdirSync(tmp, { recursive: true });
  writeFileSync(join(tmp, "entry.jsx"), entry);
  const [out] = await build({
    configFile: false,
    root: here,
    logLevel: "error",
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    resolve: {
      dedupe: ["react", "react-dom"],
      alias: [{ find: /^sabled$/, replacement: join(packageDir, "dist/esm/index.js") }],
    },
    build: {
      write: false,
      lib: { entry: join(tmp, "entry.jsx"), name: "Bench", formats: ["iife"], fileName: "bench" },
    },
  });
  return out.output.find((item) => item.type === "chunk").code;
};

// Both run inside the page.
const mountAndUpdate = ({ name, n }) => {
  const { React, createRoot, flushSync, scenes } = window.BENCH;
  // the first layout reads the style sheets of the whole library: not timed
  const warm = createRoot(document.body.appendChild(document.createElement("div")));
  flushSync(() => warm.render(scenes[name](0, 0)));
  void document.body.offsetHeight;
  flushSync(() => warm.unmount());
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const list = (k) =>
    Array.from({ length: n }, (_, i) =>
      React.createElement(React.Fragment, { key: i }, scenes[name](i, k)),
    );
  const time = (k) => {
    const start = performance.now();
    flushSync(() => root.render(list(k)));
    void document.body.offsetHeight;
    return performance.now() - start;
  };
  return { mount: time(0), update: time(1), nodes: host.querySelectorAll("*").length };
};
const openSelect = async () => {
  const { React, createRoot, flushSync, S, MANY } = window.BENCH;
  const host = document.body.appendChild(document.createElement("div"));
  flushSync(() =>
    createRoot(host).render(React.createElement(S.Select, { "aria-label": "Many", options: MANY })),
  );
  const start = performance.now();
  host.querySelector("[role=combobox]").click();
  while (!document.querySelector("[role=option]")) await new Promise(requestAnimationFrame);
  void document.body.offsetHeight;
  return { mount: performance.now() - start, update: 0, nodes: 0 };
};

const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const round = (x) => Math.round(x * 10) / 10;

try {
  execFileSync(
    process.execPath,
    [process.env.npm_execpath, "pack", `sabled@${version}`, "--silent", "--ignore-scripts"],
    { cwd: temp, stdio: "ignore" },
  );
  execFileSync("tar", ["-xzf", `sabled-${version}.tgz`], { cwd: temp });
  const now = resolve("packages/sabled");
  if (!existsSync(join(now, "dist/esm/index.js"))) throw new Error("Run `npm run build` first");
  const code = { before: await bundle(join(temp, "package")), after: await bundle(now) };

  const browser = await chromium.launch();
  const rows = [];
  try {
    const measure = async (scenario, copies, fn) => {
      const times = { before: [], after: [] };
      for (let run = 0; run < RUNS; run++)
        for (const side of run % 2 ? ["after", "before"] : ["before", "after"]) {
          const page = await browser.newPage();
          const errors = [];
          page.on("pageerror", (e) => errors.push(e.message));
          await page.setContent("<!doctype html><html><head></head><body></body></html>");
          await page.addScriptTag({ content: code[side] });
          times[side].push(await page.evaluate(fn, { name: scenario, n: copies }));
          await page.close();
          if (errors.length) throw new Error(`${side} ${scenario}: ${errors[0]}`);
        }
      const of = (side, key) => round(median(times[side].map((t) => t[key])));
      const row = {
        scenario,
        copies,
        mount: [of("before", "mount"), of("after", "mount")],
        update: [of("before", "update"), of("after", "update")],
        nodes: [of("before", "nodes"), of("after", "nodes")],
      };
      rows.push(row);
      const change = ([a, b]) =>
        `${a} → ${b} ms (${b >= a ? "+" : ""}${Math.round((b / a - 1) * 100) || 0}%)`;
      console.log(
        scenario.padEnd(26),
        "mount",
        change(row.mount).padEnd(26),
        "update",
        change(row.update).padEnd(26),
        "nodes",
        row.nodes.join(" → "),
      );
    };
    for (const [name, [copies]] of Object.entries(SCENARIOS))
      await measure(name, copies, mountAndUpdate);
    await measure("Open Select, 2,000 options", 1, openSelect);
  } finally {
    await browser.close();
  }
  const kB = (js) => round(brotliCompressSync(js).length / 1000);
  console.log("Whole library with React, Brotli kB:", kB(code.before), "→", kB(code.after));
  const out = option("--json");
  if (out)
    writeFileSync(
      out,
      JSON.stringify(
        { measured: new Date().toISOString().slice(0, 10), before: version, runs: RUNS, rows },
        null,
        2,
      ) + "\n",
    );
} finally {
  rmSync(temp, { recursive: true, force: true });
  rmSync(tmp, { recursive: true, force: true });
}
