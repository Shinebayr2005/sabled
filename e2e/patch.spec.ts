import { test, expect } from "@playwright/test";

test("static utility spacing resolves on the element after deduplication", async ({ page }) => {
  await page.setContent(
    '<div class="sb flex gap-4"></div><section style="--sb-spacing: 6px; --sb-density: 0.5"><div class="sb flex gap-4"></div></section>',
  );
  await page.addStyleTag({ path: "packages/sabled/dist/styles.css" });
  const rows = page.locator(".gap-4");
  await expect(rows.first()).toHaveCSS("gap", "16px");
  await expect(rows.last()).toHaveCSS("gap", "12px");
  await rows.last().evaluate((el) => (el as HTMLElement).style.setProperty("--sb-density", "1"));
  await expect(rows.last()).toHaveCSS("gap", "24px");
});
test("static styles preserve motion, nested chart themes and mobile focus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.setContent(
    '<main data-theme="dark" style="--color-primary:#fa9"><div class="sb sb-chart sb-plot"><div class="sb-plot-body" tabindex="0">Chart</div></div><div data-theme="light"><div class="sb sb-chart">Light</div></div><div class="sb-float" data-state="open">Open</div></main>',
  );
  await page.addStyleTag({ path: "packages/sabled/dist/styles.css" });
  const charts = page.locator(".sb-chart");
  const palette = () =>
    charts.evaluateAll((nodes) =>
      nodes.map((el) => getComputedStyle(el).getPropertyValue("--sb-series-1").trim()),
    );
  expect(await palette()).toEqual(["#338ced", "#257de0"]);
  await page.keyboard.press("Tab");
  await expect(page.locator(".sb-plot-body")).toHaveCSS("outline-color", "rgb(255, 170, 153)");
  await expect(page.locator(".sb-float")).toHaveCSS("animation-name", "sb-float-in");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".sb-float")).toHaveCSS("animation-name", "none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("icon buttons keep square targets in static CSS", async ({ page }) => {
  await page.setContent('<button class="sb sb-button size-10" aria-label="Settings"></button>');
  await page.addStyleTag({ path: "packages/sabled/dist/styles.css" });
  const btn = page.getByRole("button", { name: "Settings" });
  await expect(btn).toHaveCSS("width", "40px");
  await expect(btn).toHaveCSS("height", "40px");
});
