// Counts the React components that re-render for one user action and checks
// that the count stays within a budget and does not grow with the number of
// items (fields, options, rows). Runs the production build in Chromium.
//
// Run after `npm run build`:  npm run check:renders
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { build } from "vite";

const SMALL = 10;
const LARGE = 100;

// Components rendered by one action at LARGE size. Each budget is the
// measured count with a little room; raise it only with a reason.
const SCENARIOS = [
  {
    name: "Form: type one character in the first of N fields",
    scene: "form",
    budget: 2,
    ready: (page) => page.locator("input").first().focus(),
    act: (page) => page.keyboard.type("a"),
  },
  {
    name: "Select: move the highlight one option down in N options",
    scene: "select",
    budget: 4,
    ready: async (page) => {
      await page.getByRole("combobox").click();
      await page.getByRole("option").first().waitFor();
      await page.keyboard.press("ArrowDown");
    },
    act: (page) => page.keyboard.press("ArrowDown"),
  },
  {
    name: "DataTable: select one of N rows",
    scene: "table",
    budget: 8,
    ready: (page) => page.locator("tbody tr").first().waitFor(),
    act: (page) => page.locator('tbody input[type="checkbox"]').nth(1).click(),
  },
];

const [out] = await build({
  configFile: false,
  logLevel: "error",
  resolve: { alias: { sabled: resolve("packages/sabled/dist/browser/index.js") } },
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    write: false,
    minify: false,
    cssCodeSplit: false,
    lib: {
      entry: resolve("scripts/renders-entry.jsx"),
      formats: ["iife"],
      name: "Renders",
      fileName: "renders",
    },
  },
});
const js = out.output.find((o) => o.type === "chunk").code;
const css = out.output
  .filter((o) => o.fileName.endsWith(".css"))
  .map((o) => o.source)
  .join("");

const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 50))),
      ),
  );

const browser = await chromium.launch();
let failed = false;
try {
  for (const s of SCENARIOS) {
    const counts = {};
    for (const n of [SMALL, LARGE]) {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setContent("<!doctype html><html><head></head><body></body></html>");
      await page.addStyleTag({ content: css });
      await page.addScriptTag({ content: js });
      await page.evaluate(([scene, size]) => window.SCENES.mount(scene, size), [s.scene, n]);
      await s.ready(page);
      await settle(page);
      await page.evaluate(() => window.RENDERS.reset());
      await s.act(page);
      await settle(page);
      const byName = await page.evaluate(() => window.RENDERS.read());
      await page.close();
      if (errors.length) throw new Error(`${s.name}: ${errors[0]}`);
      counts[n] = { total: Object.values(byName).reduce((a, b) => a + b, 0), byName };
    }
    const small = counts[SMALL].total;
    const large = counts[LARGE].total;
    const problems = [];
    if (large > s.budget) problems.push(`over budget ${s.budget}`);
    if (large > small) problems.push(`grows with N (${small} at ${SMALL}, ${large} at ${LARGE})`);
    console.log(
      `${problems.length ? "✗" : "✓"} ${s.name}: ${large} renders at N=${LARGE}` +
        (problems.length
          ? `  ${problems.join("; ")}\n    ${JSON.stringify(counts[LARGE].byName)}`
          : ""),
    );
    if (process.env.VERBOSE) console.log("   ", JSON.stringify(counts[LARGE].byName));
    if (problems.length) failed = true;
  }
} finally {
  await browser.close();
}
if (failed) process.exit(1);
