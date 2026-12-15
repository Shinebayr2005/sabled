import { chromium } from "@playwright/test";
import { build } from "vite";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";

const browser = await chromium.launch();
try {
  for (const dir of process.argv.slice(2).concat("packages/sabled")) {
    const { version, exports: entries } = JSON.parse(
      readFileSync(resolve(dir, "package.json"), "utf8"),
    );
    const [bundle] = await build({
      configFile: false,
      logLevel: "error",
      resolve: { alias: { sabled: resolve(dir, entries["."].browser ?? entries["."].import) } },
      define: { "process.env.NODE_ENV": '"production"' },
      build: {
        write: false,
        lib: {
          entry: resolve("apps/docs/scripts/data-table-bench.jsx"),
          formats: ["iife"],
          name: "Bench",
          fileName: "bench",
        },
      },
    });
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      reducedMotion: "reduce",
    });
    await page.setContent("<!doctype html><main></main>");
    for (const item of bundle.output)
      if (item.fileName.endsWith(".css")) await page.addStyleTag({ content: item.source });
    await page.addScriptTag({ content: bundle.output.find((item) => item.isEntry).code });
    for (const count of [1000, 10000]) {
      const samples = await page.evaluate(async (n) => {
        const values = [];
        for (let i = 0; i < 12; i++) values.push(await window.measure(n));
        return values.slice(2);
      }, count);
      const medians = Object.fromEntries(
        Object.keys(samples[0]).map((key) => {
          const values = samples.map((row) => row[key]).sort((a, b) => a - b);
          return [key, Number(((values[4] + values[5]) / 2).toFixed(2))];
        }),
      );
      console.log(version, count, "rows, median ms (10 runs)", medians);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
