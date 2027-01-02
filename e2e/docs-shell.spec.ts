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

test("search on a Mongolian page finds Mongolian and English words", async ({ page }) => {
  await page.goto("/mn/components/button");
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Control+k");
  const box = page.getByRole("combobox");
  await expect(box).toBeFocused();
  const first = page.getByRole("option").first();
  // "өнгө" is also typed without its own letters
  for (const [word, name] of [
    ["товч", "Button"],
    ["хүснэгт", "Table"],
    ["цэс", "Menu"],
    ["огноо", "DatePicker"],
  ]) {
    await box.fill(word);
    await expect(first).toContainText(name);
  }
  await box.fill("өнгө");
  const found = await page.getByRole("option").allInnerTexts();
  expect(found.length).toBeGreaterThan(3);
  await box.fill("онго");
  await expect.poll(() => page.getByRole("option").allInnerTexts()).toEqual(found);
  await box.fill("clearable");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/mn\/components\/input#clearable$/);
});

for (const reducedMotion of ["no-preference", "reduce"] as const)
  test.describe(`phone menu, motion ${reducedMotion}`, () => {
    test.use({ viewport: { width: 390, height: 800 }, reducedMotion });

    test("opens at the current page, holds focus and gives it back", async ({ page }) => {
      await openDocs(page, "tooltip");
      const button = page.getByRole("button", { name: "Open navigation" });
      const menu = page.locator("#docs-sidebar");
      // a visit that never opens the menu doesn't pay for its links
      await expect(menu.locator("nav a")).toHaveCount(0);

      await button.focus();
      await page.keyboard.press("Enter");
      const current = menu.locator("[aria-current=page]");
      await expect(current).toBeFocused();
      await expect(current).toBeInViewport();
      await expect.poll(async () => (await menu.boundingBox())!.x).toBe(0);

      // Tab goes round inside the menu
      await menu.getByRole("link").first().focus();
      await page.keyboard.press("Shift+Tab");
      await expect(menu.locator("nav a").last()).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(menu.getByRole("link").first()).toBeFocused();

      // closing and opening again at once ends open, with focus inside
      await page.keyboard.press("Escape");
      await expect(button).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(current).toBeFocused();
      await expect.poll(async () => (await menu.boundingBox())!.x).toBe(0);

      await page.keyboard.press("Escape");
      await expect(button).toBeFocused();
      await expect(menu).not.toBeInViewport();
      await expect(menu).toHaveAttribute("inert", "");
    });

    test("closes when the page grows to the desktop layout", async ({ page }) => {
      await openDocs(page, "tooltip");
      await page.getByRole("button", { name: "Open navigation" }).click();
      await expect(page.locator("body")).toHaveCSS("overflow-y", "hidden");
      await page.setViewportSize({ width: 1280, height: 800 });
      await expect(page.locator("body")).not.toHaveCSS("overflow-y", "hidden");
    });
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

test("a component page shows its measured size", async ({ page }) => {
  const { rows } = JSON.parse(readFileSync("apps/docs/src/component-sizes.json", "utf8")) as {
    rows: { name: string; total: number }[];
  };
  for (const [id, name] of [
    ["button", "Button"],
    ["confirm", "confirm"],
  ]) {
    await openDocs(page, id);
    const kb = (rows.find((r) => r.name === name)!.total / 1000).toFixed(1);
    await expect(page.locator("main header")).toContainText(`${kb} kB with its styles`);
  }
});

test("the guide has four pages and every merged page leads to its section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs");
  const guide = page.locator("aside[aria-label=Sidebar] a:not([href^='/components/'])");
  await expect(guide).toHaveText(["Getting started", "Theming and language", "Examples", "Help"]);
  const moved = JSON.parse(readFileSync("apps/docs/src/moved.json", "utf8")) as Record<
    string,
    string
  >;
  for (const [from, to] of Object.entries(moved))
    for (const prefix of ["", "/mn"]) {
      await page.goto(prefix + from);
      await expect(page).toHaveURL(new RegExp(`${prefix}${to}$`));
      await expect(page.locator(to.slice(to.indexOf("#")))).toBeInViewport();
    }
});
