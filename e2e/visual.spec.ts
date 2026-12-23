import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { settled } from "./helpers";

/**
 * Visual regression for every component: the first example on each component
 * page, in light, dark and right-to-left, compared with a committed screenshot. A change to a
 * component's look shows up here as a diff to review, then accept with
 *   npx playwright test e2e/visual.spec.ts --update-snapshots
 *
 * Chromium only (see playwright.config.ts): fonts render differently in each
 * engine, and the other engines run the behaviour tests.
 * The clock is fixed so dates and countdowns render the same every run, and
 * images (loaded from the network) are masked.
 */

// Pages whose first example moves on its own or depends on the machine; they
// keep their own behaviour tests and are left out of pixel comparison.
// (Left out rather than skipped: check:release accepts only passing tests.)
const moving = new Set([
  "marquee", // scrolls continuously
  "color-picker", // the browser's color support decides the format
]);

const ids = [...readFileSync("apps/docs/src/nav.ts", "utf8").matchAll(/\bc\(\s*"([a-z0-9-]+)"/g)]
  .map((m) => m[1])
  .filter((id) => !moving.has(id));

const FIXED = new Date("2026-03-12T10:30:00Z");

// "rtl" is the light theme with the document set to right-to-left (Arabic, Hebrew)
for (const theme of ["light", "dark", "rtl"] as const) {
  test.describe(theme, () => {
    for (const id of ids) {
      test(id, async ({ page }) => {
        await page.clock.setFixedTime(FIXED);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.addInitScript((t) => {
          localStorage.setItem("sabled-docs-theme", t === "rtl" ? "light" : t);
        }, theme);
        await page.goto("/components/" + id);
        const canvas = page.locator(".preview-canvas").first();
        await canvas.waitFor();
        if (theme === "rtl") await page.evaluate(() => (document.documentElement.dir = "rtl"));
        await page.evaluate(() => document.fonts.ready);
        // let lazy content and entrance transitions settle
        await settled(page);
        // fonts rasterize differently per OS: Windows baselines for local
        // runs, Linux ones for CI
        await expect(canvas).toHaveScreenshot(`${id}-${theme}-${process.platform}.png`, {
          animations: "disabled",
          caret: "hide",
          mask: [canvas.locator("img, video, iframe")],
          maxDiffPixelRatio: 0.01,
        });
      });
    }
  });
}
