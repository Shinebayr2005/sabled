// Render time of sabled next to antd, Mantine, HeroUI and MUI.
//
// Each library is bundled with React in production mode, then loaded into a
// fresh Chromium page for every run (so CSS-in-JS caches start cold, as on a
// real first visit). A run mounts many copies of one component in a single
// synchronous React commit and forces layout, so style injection and layout
// count too. The median of RUNS runs is kept.
//
// Run from the repository root after `npm run build` and
// `npm install --prefix bench/compare`:
//   npm run bench:compare   (writes apps/docs/src/render-compare.json)
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { bundleEntry, cleanEntries } from "./build.mjs";
import { LIBS } from "./scenes.mjs";

const RUNS = Number(process.env.RUNS ?? 9);

/** Copies per run. */
const SCENARIOS = { button: 1000, input: 500, select: 200 };

const entry = (lib) => {
  const l = LIBS[lib];
  const scenarios = Object.keys(SCENARIOS)
    .map((s) => `    ${s}: (i, k) => (${l[s]}),`)
    .join("\n");
  return `import * as React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
${l.head}

const OPTIONS = ["Apple", "Banana", "Cherry", "Grape", "Lemon", "Mango", "Orange", "Peach", "Pear", "Plum"].map(
  (label) => ({ value: label.toLowerCase(), label }),
);

window.BENCH = {
  React, createRoot, flushSync,
  wrap: ${l.wrap},
  scenarios: {
${scenarios}
  },
};
`;
};

const bundle = (lib) => bundleEntry(entry(lib), lib === "heroui");

// Runs inside the page.
const run = ({ name, n }) => {
  const { React, createRoot, flushSync, wrap, scenarios } = window.BENCH;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const list = (k) =>
    wrap(
      React.createElement(
        "div",
        null,
        Array.from({ length: n }, (_, i) =>
          React.createElement(React.Fragment, { key: i }, scenarios[name](i, k)),
        ),
      ),
    );
  const t0 = performance.now();
  flushSync(() => root.render(list(0)));
  void document.body.offsetHeight;
  const mount = performance.now() - t0;
  const t1 = performance.now();
  flushSync(() => root.render(list(1)));
  void document.body.offsetHeight;
  const update = performance.now() - t1;
  // DOM elements per copy: shows every copy really rendered, and what each costs.
  const nodes = Math.round((host.querySelectorAll("*").length / n) * 10) / 10;
  return { mount, update, nodes };
};

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return Math.round(s[s.length >> 1] * 10) / 10;
};

const browser = await chromium.launch();
const rows = [];
try {
  for (const lib of Object.keys(LIBS)) {
    const { js, css } = await bundle(lib);
    for (const [name, n] of Object.entries(SCENARIOS)) {
      const mount = [];
      const update = [];
      let nodes = 0;
      let listeners = 0;
      for (let r = 0; r < RUNS; r++) {
        const page = await browser.newPage();
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.setContent("<!doctype html><html><head></head><body></body></html>");
        if (css) await page.addStyleTag({ content: css });
        await page.addScriptTag({ content: js });
        // Native listeners on window, the document and every element, so
        // delegation (React's own) and per-element listeners both show.
        const cdp = await page.context().newCDPSession(page);
        const countListeners = async () => {
          let total = 0;
          for (const expression of ["window", "document"]) {
            const { result } = await cdp.send("Runtime.evaluate", { expression });
            const { listeners } = await cdp.send("DOMDebugger.getEventListeners", {
              objectId: result.objectId,
              depth: expression === "document" ? -1 : 0,
              pierce: true,
            });
            total += listeners.length;
          }
          return total;
        };
        const baseline = r === 0 ? await countListeners() : 0;
        const t = await page.evaluate(run, { name, n });
        if (r === 0) listeners = Math.round((((await countListeners()) - baseline) / n) * 10) / 10;
        await page.close();
        if (errors.length) throw new Error(`${lib} ${name}: ${errors[0]}`);
        mount.push(t.mount);
        update.push(t.update);
        nodes = t.nodes;
      }
      const row = {
        scenario: name,
        copies: n,
        lib,
        mount: median(mount),
        update: median(update),
        nodes,
        listeners,
      };
      rows.push(row);
      console.log(
        name.padEnd(7),
        String(n).padStart(5),
        lib.padEnd(8),
        row.mount,
        "ms mount,",
        row.update,
        "ms update,",
        nodes,
        "nodes,",
        listeners,
        "listeners per copy",
      );
    }
  }
} finally {
  await browser.close();
  cleanEntries();
}

const out = process.argv.indexOf("--json");
if (out > 0)
  writeFileSync(
    process.argv[out + 1],
    JSON.stringify(
      {
        measured: new Date().toISOString().slice(0, 10),
        method: `Fresh headless Chromium page per run, React production, one synchronous commit plus forced layout, median of ${RUNS} runs.`,
        rows,
      },
      null,
      2,
    ) + "\n",
  );
