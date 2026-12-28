import { expect, test, type Page } from "@playwright/test";
import { openDocs, settled } from "./helpers";

const table = (page: Page) => page.getByRole("table", { name: "Orders with items" });
const button = (page: Page, order: string) =>
  table(page).getByRole("button", { name: `Details of ${order}` });

test("details open and close from the keyboard, and only rows that have them get a button", async ({
  page,
}) => {
  await openDocs(page, "table");
  await expect(table(page).getByRole("button", { name: /^Details of/ })).toHaveCount(2);
  const toggle = button(page, "A-1042");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(table(page).getByText("1 × Standing desk")).toBeVisible();
  await settled(page);
  const id = (await toggle.getAttribute("aria-controls"))!;
  const row = (await page.locator(`[id="${id}"]`).boundingBox())!;
  expect(row.height).toBeGreaterThan(50);
  expect(row.width).toBeCloseTo((await table(page).boundingBox())!.width, 0);
  await page.keyboard.press("Space");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
  await expect(table(page).getByText("1 × Standing desk")).toHaveCount(0);
});

test("details closed halfway turn around without a jump", async ({ page }) => {
  await openDocs(page, "table");
  // slower, so a busy browser still draws frames in between
  await page.addStyleTag({ content: ".sb-table-details { transition-duration: 1s !important }" });
  const toggle = button(page, "A-1042");
  await toggle.scrollIntoViewIfNeeded();
  const seen = await toggle.evaluate(async (el: HTMLButtonElement) => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const panel = () => document.querySelector<HTMLElement>(".sb-table-details")!;
    const height = () => panel().getBoundingClientRect().height;
    el.click();
    await frame();
    const start = height();
    while (height() < 25) await frame();
    const half = height();
    el.click();
    // once React has drawn it, not a frame later: a slow frame closes much of it
    await Promise.resolve();
    const reversed = height();
    const inert = panel().closest("tr")!.hasAttribute("inert");
    return { start, half, reversed, inert };
  });
  expect(seen.start).toBeLessThan(15); // not one frame at full height
  expect(seen.half).toBeLessThan(60);
  // it turns around where it was, neither shut nor fully open
  expect(seen.reversed).toBeGreaterThan(10);
  expect(seen.reversed).toBeLessThan(seen.half + 12);
  expect(seen.inert).toBe(true);
  await expect(page.locator(".sb-table-details")).toHaveCount(0);
});

test("with reduced motion details open and leave at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDocs(page, "table");
  const left = await button(page, "A-1042").evaluate(async (el: HTMLButtonElement) => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    el.click();
    await frame();
    const longest = Math.max(
      0,
      ...document
        .querySelector(".sb-table-details")!
        .getAnimations()
        .map((a) => Number(a.effect!.getComputedTiming().duration)),
    );
    el.click();
    await frame();
    return { instant: longest < 1, panels: document.querySelectorAll(".sb-table-details").length };
  });
  expect(left).toEqual({ instant: true, panels: 0 });
});

test("totals line up with their column, and a hidden header takes no room", async ({ page }) => {
  await openDocs(page, "table");
  const totals = page.getByRole("table", { name: "Orders with a total" });
  const right = (el: Element) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect().right;
  };
  const sum = totals.getByRole("cell", { name: "$810" });
  const cell = totals.getByRole("cell", { name: "$550" });
  expect(await sum.evaluate(right)).toBeCloseTo(await cell.evaluate(right), 0);

  const plain = page.getByRole("table", { name: "Newest orders" });
  await expect(plain.getByRole("columnheader", { name: "Customer" })).toHaveCount(1);
  expect(await plain.locator("thead").evaluate((el) => el.getBoundingClientRect().height)).toBe(0);
});
