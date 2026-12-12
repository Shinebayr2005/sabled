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
test("wizard handles server rejection and retry", async ({ page }) => {
  await page.goto("/blocks");
  const form = page.locator("form").filter({ hasText: /1\/2 Email|2\/2 Name/ });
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
