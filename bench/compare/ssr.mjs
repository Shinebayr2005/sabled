// Server rendering and hydration of sabled next to antd, Mantine, HeroUI and MUI.
//
// The page is a settings form: 100 Buttons, 50 Inputs and 20 Selects, written
// the way each library's docs show (scenes.mjs).
//   server   renderToString in Node, React production, median of RUNS after
//            a warm-up (the HTML size is reported too)
//   hydrate  a fresh Chromium page gets that HTML and the library's CSS, then
//            hydrateRoot runs; the time is until the last layout effect of the
//            tree fires. Hydration mismatches React reports are counted.
//
// Run from the repository root after `npm run build` and
// `npm install --prefix bench/compare`:
//   node bench/compare/ssr.mjs [--json apps/docs/src/ssr-compare.json]
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "vite";
import { bundleEntry, cleanEntries } from "./build.mjs";
import { LIBS } from "./scenes.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const RUNS = Number(process.env.RUNS ?? 9);
const COUNTS = { button: 100, input: 50, select: 20 };

const app = (lib) => {
  const l = LIBS[lib];
  const parts = Object.entries(COUNTS)
    .map(
      ([s, n]) =>
        `{Array.from({ length: ${n} }, (_, i) => <React.Fragment key={"${s}" + i}>{(() => { const k = 0; return (${l[s]}); })()}</React.Fragment>)}`,
    )
    .join("\n      ");
  return `${l.head}

const OPTIONS = ["Apple", "Banana", "Cherry", "Grape", "Lemon", "Mango", "Orange", "Peach", "Pear", "Plum"].map(
  (label) => ({ value: label.toLowerCase(), label }),
);
const wrap = ${l.wrap};

function Done({ onDone }) {
  React.useLayoutEffect(() => onDone?.(), [onDone]);
  return null;
}

export function App({ onDone }) {
  return wrap(
    <div>
      ${parts}
      <Done onDone={onDone} />
    </div>,
  );
}
`;
};

const serverEntry = (lib) => `import * as React from "react";
import { renderToString } from "react-dom/server";
${app(lib)}
export const render = () => renderToString(<App />);
`;

const clientEntry = (lib) => `import * as React from "react";
import { hydrateRoot } from "react-dom/client";
${app(lib)}
window.HYDRATE = () =>
  new Promise((resolve) => {
    const mismatches = [];
    const t0 = performance.now();
    hydrateRoot(document.getElementById("root"), <App onDone={() => resolve({ ms: performance.now() - t0, mismatches })} />, {
      onRecoverableError: (e) => mismatches.push(String(e?.message ?? e).slice(0, 200)),
    });
  });
`;

const serverBundle = async (lib) => {
  const dir = join(here, ".ssr");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const entry = join(dir, "server.jsx");
  writeFileSync(entry, serverEntry(lib));
  writeFileSync(join(dir, "heroui.css"), "");
  await build({
    configFile: false,
    root: here,
    logLevel: "error",
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    ssr: { noExternal: true },
    resolve: { dedupe: ["react", "react-dom"] },
    build: { ssr: entry, outDir: join(dir, "out"), rollupOptions: { output: { format: "esm" } } },
  });
  const mod = await import(pathToFileURL(join(dir, "out", "server.js")).href + "?" + lib);
  return { render: mod.render, clean: () => rmSync(dir, { recursive: true, force: true }) };
};

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return Math.round(s[s.length >> 1] * 10) / 10;
};

const only = process.env.LIBS?.split(",");
const browser = await chromium.launch();
const rows = [];
try {
  for (const lib of Object.keys(LIBS).filter((l) => !only || only.includes(l))) {
    const server = await serverBundle(lib);
    let html = "";
    for (let i = 0; i < 5; i++) html = server.render();
    const serverTimes = [];
    for (let r = 0; r < RUNS; r++) {
      const t0 = performance.now();
      html = server.render();
      serverTimes.push(performance.now() - t0);
    }
    server.clean();
    // Each library must really render the whole page on the server.
    const tags = (t) => html.split("<" + t).length - 1;
    if (tags("button") < COUNTS.button || tags("input") < COUNTS.input)
      throw new Error(`${lib}: server HTML has ${tags("button")} buttons, ${tags("input")} inputs`);

    const { js, css } = await bundleEntry(clientEntry(lib), lib === "heroui");
    const hydrate = [];
    const mismatches = new Set();
    for (let r = 0; r < RUNS; r++) {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setContent(
        `<!doctype html><html><head></head><body><div id="root">${html}</div></body></html>`,
      );
      if (css) await page.addStyleTag({ content: css });
      await page.addScriptTag({ content: js });
      const t = await page.evaluate(() => window.HYDRATE());
      await page.close();
      if (errors.length) throw new Error(`${lib}: ${errors[0]}`);
      hydrate.push(t.ms);
      for (const m of t.mismatches) mismatches.add(m);
    }
    const row = {
      lib,
      serverMs: median(serverTimes),
      htmlKB: Math.round(Buffer.byteLength(html) / 100) / 10,
      hydrateMs: median(hydrate),
      mismatches: mismatches.size,
    };
    rows.push(row);
    console.log(
      lib.padEnd(8),
      `server ${row.serverMs} ms, ${row.htmlKB} kB HTML, hydrate ${row.hydrateMs} ms, ${row.mismatches} mismatches`,
    );
    for (const m of mismatches) console.log("   ", m);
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
        method: `${COUNTS.button} Buttons, ${COUNTS.input} Inputs and ${COUNTS.select} Selects. renderToString in Node, then hydrateRoot in a fresh headless Chromium page until the last layout effect, React production, median of ${RUNS} runs.`,
        rows,
      },
      null,
      2,
    ) + "\n",
  );
