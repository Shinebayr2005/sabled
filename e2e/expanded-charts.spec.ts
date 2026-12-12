import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const charts = [
  "line-chart",
  "area-chart",
  "bar-chart",
  "composite-chart",
  "stacked-bar-chart",
  "scatter-chart",
  "heatmap",
  "radar-chart",
  "gauge-chart",
  "funnel-chart",
  "sparkline",
  "bar-list",
  "donut-chart",
];
for (const chart of charts)
  test(chart + " responsive chart themes", async ({ page }) => {
    await page.goto("/components/" + chart, { waitUntil: "domcontentloaded" });
    await page.locator("main .sb-chart").first().waitFor();
    for (const width of [320, 360, 768, 1440]) {
      await page.setViewportSize({ width, height: 820 });
      for (const theme of ["light", "dark"]) {
        await page.evaluate((theme) => {
          document.documentElement.classList.toggle("dark", theme === "dark");
          document.documentElement.dataset.theme = theme;
        }, theme);
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
        );
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        );
        const plot = page.locator("main .sb-plot").first();
        if (await plot.count()) {
          await expect(plot.locator("table caption")).not.toBeEmpty();
          expect(await plot.locator("svg").evaluate((el) => el.outerHTML)).not.toMatch(
            /NaN|Infinity/,
          );
        }
      }
    }
  });
test("range, hidden series, keyboard reset and SVG or PNG export", async ({ page }) => {
  await page.goto("/components/stacked-bar-chart");
  const plot = page.locator(".sb-plot").first();
  await plot.getByRole("button", { name: "Store" }).click();
  const start = plot.getByLabel("Range start");
  await start.press("ArrowRight");
  await expect(plot.locator("tbody tr")).toHaveCount(5);
  await expect(plot.locator("thead th")).toHaveCount(3);
  const table = await plot.getByRole("table").ariaSnapshot();
  expect(table).toContain("Feb");
  expect(table).toContain("22");
  expect(table).not.toContain("Store");
  const fill = await plot
    .locator("svg rect")
    .first()
    .evaluate((el) => getComputedStyle(el).fill);
  for (const kind of ["SVG", "PNG"]) {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page
        .getByRole("button", { name: "Save " + kind })
        .first()
        .click(),
    ]);
    const bytes = readFileSync(await download.path());
    if (kind === "SVG") {
      expect(bytes.toString()).not.toContain("var(--");
      expect(bytes.toString()).not.toContain(">Jan<");
      expect(bytes.toString()).toContain(">Feb<");
      expect(bytes.toString()).toContain('fill="' + fill + '"');
      expect(bytes.toString().match(/<rect/g)).toHaveLength(10);
    } else {
      expect(bytes.subarray(1, 4).toString()).toBe("PNG");
      expect(bytes.readUInt32BE(16)).toBeGreaterThan(0);
      const matches = await plot
        .locator("svg rect")
        .first()
        .evaluate(async (rect, encoded) => {
          const img = new Image();
          img.src = "data:image/png;base64," + encoded;
          await img.decode();
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const context = canvas.getContext("2d")!;
          context.drawImage(img, 0, 0);
          const bar = rect.getBoundingClientRect(),
            plot = rect.closest("svg")!.getBoundingClientRect();
          const x = ((bar.x - plot.x + bar.width / 2) * img.width) / plot.width,
            y = ((bar.y - plot.y + bar.height / 2) * img.height) / plot.height;
          const actual = context.getImageData(x, y, 1, 1).data;
          context.fillStyle = getComputedStyle(rect).fill;
          context.fillRect(0, 0, 1, 1);
          const expected = context.getImageData(0, 0, 1, 1).data;
          return actual.every((v, i) => Math.abs(v - expected[i]) <= 2);
        }, bytes.toString("base64"));
      expect(matches).toBe(true);
    }
  }
  await plot.getByRole("button", { name: "Reset" }).click();
  await expect(plot.locator("tbody tr")).toHaveCount(6);
});

test("long Mongolian legends wrap and chart data stays accessible", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/components/scatter-chart", { waitUntil: "domcontentloaded" });
  const plot = page.locator(".sb-plot").first();
  await plot
    .locator(".sb-plot-key span")
    .first()
    .evaluate((node) =>
      node.append(" Улаанбаатар хотын салбарын борлуулалтын дэлгэрэнгүй үзүүлэлт"),
    );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expect(plot.getByRole("table", { name: "Price and sales" })).toBeAttached();
  await expect(plot.getByRole("columnheader")).toHaveCount(3);
  const slider = plot.getByRole("slider", { name: "Price and sales" });
  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuenow", "17");
  await slider.press("Home");
  await expect(slider).toHaveAttribute("aria-valuenow", "1");
});

test("chart loading uses a motion-safe skeleton and prevents placeholder downloads", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/funnel-chart");
  const controls = page.getByRole("form", { name: "Playground controls" });
  await controls.getByText("loading", { exact: true }).click();
  const skeleton = page.locator(".sb-plot-skeleton");
  await expect(skeleton).toBeVisible();
  await expect(skeleton).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("button", { name: "Save SVG" })).toBeDisabled();
  await controls.getByText("loading", { exact: true }).click();
  await expect(skeleton).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Save SVG" })).toBeEnabled();
});
