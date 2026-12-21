import { test, expect } from "@playwright/test";
for (const kind of ["line", "area", "bar", "composite"])
  test(kind + " keyboard chart", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/components/" + kind + "-chart", { waitUntil: "domcontentloaded" });
    const plot = page.locator(".sb-plot-body").first();
    await plot.focus();
    await plot.press("ArrowRight");
    await expect(plot).toHaveAttribute("aria-valuetext", /Feb/);
    await plot.press("End");
    await expect(plot).toHaveAttribute("aria-valuetext", /Jun/);
    await plot.press("Escape");
    await expect(plot.locator(".sb-plot-tip")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      375,
    );
  });
test("mobile column settings and bulk actions", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto("/blocks");
  await page.getByText("Show amount", { exact: true }).click();
  await expect(page.getByRole("columnheader", { name: /Amount/ })).toHaveCount(0);
  await page.getByText("Pin customer", { exact: true }).click();
  await expect(page.locator("th").filter({ hasText: "Customer" }).first()).toHaveCSS(
    "position",
    "sticky",
  );
  await page.getByLabel("Select all rows").press("Space");
  await expect(page.getByRole("link", { name: /Export IDs/ })).toBeVisible();
  await page.getByRole("button", { name: "Clear selection" }).click();
  await expect(page.getByRole("link", { name: /Export IDs/ })).toHaveCount(0);
});
test("theme JSON validates before applying", async ({ page }) => {
  await page.goto("/theming");
  const input = page.locator("input[type=file]").first();
  const link = page.locator('a[download="sabled-theme.json"]');
  const before = await link.getAttribute("href");
  const upload = (data: unknown) =>
    input.setInputFiles({
      name: "theme.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    });
  await upload({ primary: "bad" });
  await expect(page.getByText("Invalid theme JSON")).toBeVisible();
  await expect(link).toHaveAttribute("href", before!);
  await upload({ ...JSON.parse(decodeURIComponent(before!.split(",")[1])), primary: "#abcdef" });
  await expect(link).toHaveAttribute("href", /abcdef/);
});
test("TanStack Query switches teams inside a wrapping Tailwind layout", async ({ page }) => {
  await page.goto("/blocks");
  const button = page.getByRole("button", { name: "Switch team", exact: true });
  const row = button.locator("..");
  await expect(row).toHaveCSS("display", "flex");
  await expect(row).toHaveCSS("flex-wrap", "wrap");
  await expect(row.locator("output")).toHaveText("Design · Ada, Sara");
  await button.focus();
  await button.press("Enter");
  await expect(row.locator("output")).toHaveText("Engineering · Lin, Sam");
  await button.click();
  await expect(row.locator("output")).toHaveText("Design · Ada, Sara");
});

test("wizard handles server rejection and retry", async ({ page }) => {
  await page.goto("/blocks");
  const form = page.locator("form").filter({ hasText: /1\/2 Email|2\/2 Name/ });
  await form.locator("input").fill("invalid");
  await form.getByText("Next").click();
  await expect(form).toContainText("Check this field");
  await form.locator("input").fill("taken@example.com");
  await form.getByText("Next").click();
  await form.locator("input").fill("Ada");
  await form.getByText("Save").click();
  await expect(form.getByRole("alert")).toBeVisible();
  await form.getByText("Back").click();
  await form.locator("input").fill("ada@example.com");
  await form.getByText("Next").click();
  await form.getByText("Save").click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 720 } });
  test("tapping a point keeps its tooltip until focus leaves", async ({ page }) => {
    await page.goto("/components/line-chart");
    const plot = page.locator(".sb-plot-body").first();
    await plot.tap({ position: { x: 100, y: 80 } });
    await expect(plot.locator(".sb-plot-tip")).toBeVisible();
    await plot.press("End");
    await plot.evaluate((node) => (node as HTMLElement).click());
    await expect(plot).toHaveAttribute("aria-valuetext", /Jun/);
    await plot.evaluate((node) => (node as HTMLElement).blur());
    await expect(plot.locator(".sb-plot-tip")).toHaveCount(0);
  });
});

test("tooltip follows the pointer within a single stage and stays inside the plot", async ({
  page,
}) => {
  await page.goto("/components/funnel-chart");
  const plot = page.locator(".sb-plot-body").first();
  const stage = plot.locator("[data-point]").first();
  await stage.scrollIntoViewIfNeeded();
  const tip = plot.locator(".sb-plot-tip");
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + 8, box.y + box.height / 2);
  await expect(tip).toBeVisible();
  const left = (await tip.boundingBox())!.x;
  await page.mouse.move(box.x + box.width - 8, box.y + box.height / 2);
  await expect.poll(async () => (await tip.boundingBox())!.x - left).toBeGreaterThan(40);
  const bounds = (await plot.boundingBox())!;
  const end = (await tip.boundingBox())!;
  expect(end.x + end.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(tip).toHaveCSS("transition-duration", "0s");
});
test("legend previews a series without hiding it", async ({ page }) => {
  await page.goto("/components/stacked-bar-chart");
  const plot = page.locator(".sb-plot").first();
  const key = plot.getByRole("button", { name: "Store" });
  await key.hover();
  await expect(plot.locator('[data-dim="true"]').first()).toBeVisible();
  await expect(key).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(0, 0);
  await expect(plot.locator('[data-dim="true"]')).toHaveCount(0);
  await key.focus();
  await expect(plot.locator('[data-dim="true"]').first()).toBeVisible();
});

test("gauge tooltip tracks the open center of the dial", async ({ page }) => {
  await page.goto("/components/gauge-chart");
  const plot = page.locator(".sb-plot-body").first();
  await plot.hover();
  await expect(plot.locator(".sb-plot-tip")).toContainText("Target");
});

for (const chart of ["heatmap", "funnel-chart", "scatter-chart"]) {
  test(chart + " keeps the tooltip mounted between marks", async ({ page }) => {
    const start = Date.UTC(2026, 0, 1);
    await page.clock.install({ time: start });
    await page.goto("/components/" + chart);
    const plot = page.locator(".sb-plot-body").first();
    await plot.scrollIntoViewIfNeeded();
    const marks = plot.locator("[data-point]");
    const tip = plot.locator(".sb-plot-tip");
    await marks.first().hover();
    await expect(tip).toBeVisible();
    const first = await tip.textContent();
    const original = await tip.elementHandle();
    // A slow browser's hover action can consume the entire 300 ms grace period.
    // Advance page time independently of the driver's round trips.
    await page.clock.pauseAt(start + 60_000);
    await plot.hover({ position: { x: 2, y: 2 } });
    await page.clock.runFor(80);
    await marks.nth(1).hover();
    await expect(tip).not.toHaveText(first!);
    expect(await original!.evaluate((el) => el.isConnected)).toBe(true);
    await page.clock.runFor(320);
    await expect(tip).toBeVisible();
    await page.mouse.move(0, 0);
    await page.clock.runFor(320);
    await expect(tip).toHaveCount(0);
  });
}
test("radar selects each nearby axis away from its line and dots", async ({ page }) => {
  await page.goto("/components/radar-chart");
  const plot = page.locator(".sb-plot-body").first();
  await plot.scrollIntoViewIfNeeded();
  const axes = ["Speed", "Quality", "Support", "Delivery", "Stability"];
  for (const [i, name] of axes.entries()) {
    const position = await plot.locator("svg").evaluate((svg, i) => {
      const angle = (2 * Math.PI * i) / 5 + 0.27;
      const point = new DOMPoint(
        250 + 90 * Math.sin(angle),
        160 - 90 * Math.cos(angle),
      ).matrixTransform(svg.getScreenCTM()!);
      return { x: point.x, y: point.y };
    }, i);
    await page.mouse.move(position.x, position.y);
    await expect(plot.locator(".sb-plot-tip")).toContainText(name);
  }
});
