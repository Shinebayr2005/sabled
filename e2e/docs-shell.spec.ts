import { readFileSync } from "node:fs";
import AxeBuilder from "./axe";
import { expect, test } from "@playwright/test";
import { openDocs } from "./helpers";

// The docs chrome itself: header, sidebar, page header, example frames, TOC.
// Demos are excluded here; theme.spec.ts covers sabled's own elements.
for (const theme of ["light", "dark"] as const) {
  test(`docs shell passes axe in ${theme} mode`, async ({ page }) => {
    await openDocs(page, "button", theme);
    const results = await new AxeBuilder({ page }).exclude(".sb").analyze();
    const report = results.violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
    );
    expect(report).toEqual([]);
  });
}

test("desktop docs show both navigation columns", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openDocs(page, "button", "dark");
  await expect(
    page.locator('aside nav a[href="/components/button"][aria-current="page"]'),
  ).toBeVisible();
  await expect(page.locator('aside[aria-label="On this page"] a').first()).toBeVisible();
});

test("skip link moves focus into the page", async ({ page, browserName }) => {
  await openDocs(page, "input");
  const skip = page.getByRole("link", { name: "Skip to content" });
  // WebKit leaves links out of the Tab order by default (Safari's setting)
  if (browserName === "webkit") await skip.focus();
  else await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#content")).toBeFocused();
});

test("search opens with / and goes to a section", async ({ page }) => {
  await openDocs(page, "button");
  await page.keyboard.press("/");
  const box = page.getByRole("combobox", { name: "Search" });
  await expect(box).toBeFocused();
  await box.fill("clearable");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/components\/input#clearable$/);
});

test.describe("mobile search", () => {
  test.use({ viewport: { width: 390, height: 800 }, hasTouch: true, reducedMotion: "reduce" });

  test("keeps the icon inside the field after rapid reopening", async ({ page }) => {
    await openDocs(page, "button");
    const box = page.getByRole("combobox", { name: "Search" });
    await page.keyboard.press("Control+k");
    await expect(box).toBeFocused();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Control+k");
    await expect(box).toBeFocused();
    const field = (await box.boundingBox())!;
    const icon = (await page.locator(".search-panel svg").first().boundingBox())!;
    const padding = await box.evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft));
    expect(icon.x).toBeGreaterThan(field.x);
    expect(icon.x + icon.width).toBeLessThan(field.x + padding);
    expect(Math.abs(icon.y + icon.height / 2 - field.y - field.height / 2)).toBeLessThan(1);
    await page.keyboard.press("Escape");
    await expect(box).toBeHidden();
  });
});

test("orders can be filtered, cancelled and approved on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/components/table#order-approval");
  await expect(page.locator("#order-approval")).toBeInViewport();
  await page.getByLabel("Order or customer").fill("Orkhon");
  await expect(page.getByRole("button", { name: "Approve SB-106" })).toHaveCount(0);
  const approve = page.getByRole("button", { name: "Approve SB-104" });
  await approve.click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await approve.click();
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await expect(page.getByRole("row").filter({ hasText: "SB-104" })).toContainText("Approved");
});

test("AI reference includes public props and a working example", async ({ request }) => {
  const reference = await (await request.get("/llms-full.txt")).text();
  expect(reference).toContain("## Button");
  expect(reference).toContain("## Table");
  expect(reference).toContain("await confirm(");
  expect(reference).toContain("message.success(");
});

for (const theme of ["light", "dark"] as const) {
  test(`bundle size page lists, filters and sorts every export in ${theme} mode`, async ({
    page,
  }) => {
    await page.addInitScript((t) => localStorage.setItem("sabled-docs-theme", t), theme);
    await page.goto("/bundle-size", { waitUntil: "domcontentloaded" });
    const rows = page.locator("main table tbody tr");
    await expect(rows).toHaveCount(188, { timeout: 20_000 });
    const results = await new AxeBuilder({ page }).include("main").analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await page.getByRole("searchbox", { name: "Filter exports" }).fill("chart");
    // the order comes from the measured sizes, which move by a few bytes each release
    const charts = (
      JSON.parse(readFileSync("apps/docs/src/component-sizes.json", "utf8")) as {
        rows: { name: string; total: number }[];
      }
    ).rows.filter((r) => /chart/i.test(r.name));
    const byName = charts.map((r) => r.name).sort((a, b) => a.localeCompare(b));
    const bySize = [...charts]
      .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
      .map((r) => r.name);
    expect(bySize).not.toEqual(byName);
    await expect(rows.locator("th")).toHaveText(bySize);
    await page.getByRole("radio", { name: "A–Z" }).click();
    await expect(rows.locator("th")).toHaveText(byName);
  });
}
