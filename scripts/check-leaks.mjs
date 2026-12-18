// Opens and closes each floating part of Sabled UI many times in Chromium and
// checks that nothing is left behind: no extra DOM elements, no extra window
// or document listeners, and no heap growth beyond a small allowance.
//
// Run after `npm run build`:  npm run check:leaks
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { build } from "vite";

const WARMUP = 5;
const CYCLES = Number(process.env.CYCLES ?? 40);
// Heap may wobble by JIT and allocator noise; a real leak grows per cycle.
const HEAP_ALLOWANCE = 512 * 1024;

const [out] = await build({
  configFile: false,
  logLevel: "error",
  resolve: { alias: { sabled: resolve("packages/sabled/dist/browser/index.js") } },
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    write: false,
    cssCodeSplit: false,
    lib: {
      entry: resolve("scripts/leaks-entry.jsx"),
      formats: ["iife"],
      name: "Leaks",
      fileName: "leaks",
    },
  },
});
const js = out.output.find((o) => o.type === "chunk").code;
const css = out.output
  .filter((o) => o.fileName.endsWith(".css"))
  .map((o) => o.source)
  .join("");

const browser = await chromium.launch();
const failures = [];
try {
  const probe = await browser.newPage();
  await probe.setContent("<!doctype html><html><head></head><body></body></html>");
  await probe.addScriptTag({ content: js });
  const names = await probe.evaluate(() => window.LEAKS.names);
  await probe.close();

  for (const name of names) {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setContent("<!doctype html><html><head></head><body></body></html>");
    if (css) await page.addStyleTag({ content: css });
    await page.addScriptTag({ content: js });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Performance.enable");
    const listeners = async (expression) => {
      const { result } = await cdp.send("Runtime.evaluate", { expression });
      const { listeners } = await cdp.send("DOMDebugger.getEventListeners", {
        objectId: result.objectId,
      });
      return listeners.length;
    };
    const snapshot = async () => {
      await cdp.send("HeapProfiler.collectGarbage");
      const { metrics } = await cdp.send("Performance.getMetrics");
      return {
        heap: metrics.find((m) => m.name === "JSHeapUsedSize").value,
        elements: await page.evaluate(() => document.getElementsByTagName("*").length),
        listeners: (await listeners("window")) + (await listeners("document")),
      };
    };
    const run = (n) =>
      page.evaluate(
        async ({ name, n }) => {
          for (let i = 0; i < n; i++) await window.LEAKS.cycle(name);
        },
        { name, n },
      );

    await run(WARMUP);
    const before = await snapshot();
    await run(CYCLES);
    const after = await snapshot();
    await page.close();

    const growth = after.heap - before.heap;
    const problems = [];
    if (errors.length) problems.push(errors[0]);
    if (after.elements !== before.elements)
      problems.push(`${after.elements - before.elements} elements left`);
    if (after.listeners !== before.listeners)
      problems.push(`${after.listeners - before.listeners} window/document listeners left`);
    if (growth > HEAP_ALLOWANCE) problems.push(`heap grew ${(growth / 1024).toFixed(0)} KB`);
    console.log(
      `${problems.length ? "✗" : "✓"} ${name.padEnd(13)} ${CYCLES} cycles, heap ${(growth / 1024).toFixed(0).padStart(5)} KB, ` +
        `${before.listeners} listeners, ${before.elements} elements` +
        (problems.length ? `  ${problems.join("; ")}` : ""),
    );
    if (problems.length) failures.push(name);
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.error(`Leaks in ${failures.join(", ")}`);
  process.exit(1);
}
