import { expect, test, type Locator } from "@playwright/test";

// Every interactive chart is one focusable slider over its data points: the
// same keys, pointer and selection rules hold across shapes.

const valueNow = (plot: Locator) => plot.getAttribute("aria-valuenow").then((v) => Number(v));
const valueMax = (plot: Locator) => plot.getAttribute("aria-valuemax").then((v) => Number(v));

const charts = [
  "line-chart",
  "area-chart",
  "bar-chart",
  "stacked-bar-chart",
  "composite-chart",
  "funnel-chart",
  "scatter-chart",
  "radar-chart",
  "heatmap",
];

for (const chart of charts)
  test(
    chart + ": keys walk the points, Escape clears and the tooltip names the point",
    async ({ page }) => {
      await page.goto("/components/" + chart);
      const plot = page.locator(".sb-plot-body[role=slider]").first();
      await plot.scrollIntoViewIfNeeded();
      const max = await valueMax(plot);
      expect(max).toBeGreaterThan(1);
      await plot.focus();
      const tip = plot.locator(".sb-plot-tip");
      await expect(tip).toBeVisible();
      await plot.press("End");
      expect(await valueNow(plot)).toBe(max);
      await plot.press("ArrowRight"); // clamped at the last point
      expect(await valueNow(plot)).toBe(max);
      await plot.press("ArrowLeft");
      expect(await valueNow(plot)).toBe(max - 1);
      await plot.press("Home");
      expect(await valueNow(plot)).toBe(1);
      await plot.press("ArrowLeft"); // clamped at the first point
      expect(await valueNow(plot)).toBe(1);
      // the tooltip shows the point the slider reports
      const text = (await plot.getAttribute("aria-valuetext"))!.split(" · ")[0];
      const first = text.split(" ").slice(1).join(" ");
      await expect(tip).toContainText(first);
      await plot.press("Escape");
      await expect(tip).toHaveCount(0);
      // other keys pass through to the page
      await plot.press("a");
      await expect(tip).toHaveCount(0);
    },
  );

test("heatmap arrows move by row vertically and by cell horizontally", async ({ page }) => {
  await page.goto("/components/heatmap");
  const plot = page.locator(".sb-plot-body[role=slider]").first();
  await plot.scrollIntoViewIfNeeded();
  await plot.focus();
  await plot.press("Home");
  await plot.press("ArrowRight");
  expect(await valueNow(plot)).toBe(2);
  await plot.press("ArrowDown");
  const below = await valueNow(plot);
  const columns = below - 2;
  expect(columns).toBeGreaterThan(1);
  await plot.press("ArrowUp");
  expect(await valueNow(plot)).toBe(2);
  await plot.press("ArrowUp"); // already in the top row
  expect(await valueNow(plot)).toBe(1);
  await plot.press("End");
  await plot.press("ArrowDown"); // already in the bottom row
  expect(await valueNow(plot)).toBe(await valueMax(plot));
});

test("clicking a point focuses the plot and selects it; empty space keeps the selection", async ({
  page,
}) => {
  await page.goto("/components/scatter-chart");
  const plot = page.locator(".sb-plot-body[role=slider]").first();
  await plot.scrollIntoViewIfNeeded();
  // scatter dots are marks of their own (line and bar charts pick by x position)
  const marks = plot.locator("[data-point]");
  const third = marks.nth(2);
  const index = Number(await third.getAttribute("data-point"));
  await third.click();
  await expect(plot).toBeFocused();
  expect(await valueNow(plot)).toBe(index + 1);
  await expect(plot.locator(".sb-plot-tip")).toBeVisible();
  await plot.click({ position: { x: 2, y: 2 } });
  expect(await valueNow(plot)).toBe(index + 1);
});

test("the pointer leaving a line chart hides its tooltip at once", async ({ page }) => {
  await page.goto("/components/line-chart");
  const plot = page.locator(".sb-plot-body[role=slider]").first();
  await plot.scrollIntoViewIfNeeded();
  // line charts pick the nearest x position, so any point over the plot shows a tooltip
  await plot.hover();
  const tip = plot.locator(".sb-plot-tip");
  await expect(tip).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(tip).toHaveCount(0);
});

// The longest entrance animation inside a chart, in ms.
const longest = (chart: Locator) =>
  chart.evaluate((root) =>
    Math.max(
      0,
      ...[root, ...root.querySelectorAll("*")].map((el) => {
        const css = getComputedStyle(el);
        if (css.animationName === "none") return 0;
        return Math.max(
          ...css.animationDuration
            .split(",")
            .map((t) => parseFloat(t) * (t.endsWith("ms") ? 1 : 1000)),
        );
      }),
    ),
  );

test("chart entrance animations collapse under reduced motion", async ({ browser }) => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    const page = await browser.newPage({ reducedMotion });
    for (const chart of ["line-chart", "bar-chart", "funnel-chart"]) {
      await page.goto("/components/" + chart);
      const root = page.locator("main .sb-chart").first();
      await root.scrollIntoViewIfNeeded();
      await expect(root.locator("svg").first()).toBeVisible();
      const ms = await longest(root);
      // the check bites: with motion allowed the same charts do animate
      if (reducedMotion === "reduce") expect(ms, chart).toBeLessThanOrEqual(1);
      else expect(ms, chart).toBeGreaterThan(100);
    }
    await page.close();
  }
});
