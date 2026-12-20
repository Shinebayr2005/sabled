import { expect, test, type Page } from "@playwright/test";
import { openDocs } from "./helpers";

// Right-to-left (Arabic, Hebrew): layout mirrors, and arrow keys follow what
// the eye sees. visual.spec.ts compares each component's RTL screenshot.

const rtl = async (page: Page, id: string) => {
  await openDocs(page, id);
  await page.evaluate(() => (document.documentElement.dir = "rtl"));
};

test.describe("right-to-left", () => {
  test("Slider fills from the right and ← raises the value", async ({ page }) => {
    await rtl(page, "slider");
    const thumb = page.locator("main").getByRole("slider").first();
    const track = thumb.locator("xpath=..");
    const value = async () => Number(await thumb.getAttribute("aria-valuenow"));
    const box = (await track.boundingBox())!;
    const knob = (await thumb.boundingBox())!;
    const min = Number(await thumb.getAttribute("aria-valuemin"));
    const max = Number(await thumb.getAttribute("aria-valuemax"));
    // the thumb sits as far from the right edge as the value is from the minimum
    // (within the thumb's own width, which the track pads for)
    const fromRight = (box.x + box.width - (knob.x + knob.width / 2)) / box.width;
    const share = ((await value()) - min) / (max - min);
    expect(Math.abs(fromRight - share)).toBeLessThan(knob.width / box.width + 0.02);

    const before = await value();
    await thumb.focus();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(value).toBeGreaterThan(before);
    await page.keyboard.press("ArrowRight");
    await expect.poll(value).toBe(before);

    // a press near the right edge picks a value near the minimum
    await page.mouse.click(box.x + box.width - 2, box.y + box.height / 2);
    await expect.poll(value).toBeLessThan(min + (max - min) * 0.05);
  });

  test("Tabs: ← selects the next tab", async ({ page }) => {
    await rtl(page, "tabs");
    const tabs = page.locator("main").getByRole("tablist").first().getByRole("tab");
    await tabs.first().click();
    await page.keyboard.press("ArrowLeft");
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  });

  test("Tree: ← opens a folder, → closes it, and the closed arrow points left", async ({
    page,
  }) => {
    await rtl(page, "tree");
    const tree = page.locator("main").getByRole("tree").first();
    // pin the first closed folder: once open it no longer matches [aria-expanded=false]
    await tree
      .locator('[role="treeitem"][aria-expanded="false"]')
      .first()
      .evaluate((el) => el.setAttribute("data-probe", ""));
    const closed = tree.locator("[data-probe]");
    // a closed folder's chevron is turned to point to the inline end (left)
    // (the turn animates once the page switches direction)
    await expect
      .poll(() =>
        closed.locator("svg").evaluateAll((els) => els.map((el) => getComputedStyle(el).rotate)),
      )
      .toContain("180deg");
    await closed.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(closed).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("ArrowRight");
    await expect(closed).toHaveAttribute("aria-expanded", "false");
  });

  test("Pagination arrows are mirrored", async ({ page }) => {
    await rtl(page, "pagination");
    const icon = page.locator("main nav").first().locator("svg").first();
    await expect.poll(() => icon.evaluate((el) => getComputedStyle(el).scale)).toBe("-1 1");
  });

  test("DatePicker calendar: ← moves to the next day", async ({ page }) => {
    await rtl(page, "date-picker");
    await page.locator("main").getByText("Select a date").first().click();
    const grid = page.getByRole("grid").last();
    await expect(grid).toBeVisible();
    await grid.locator('[tabindex="0"]').first().focus();
    // each day's label is its full date
    const day = () =>
      grid
        .locator('[tabindex="0"]')
        .first()
        .getAttribute("aria-label")
        .then((l) => new Date(l!).getTime());
    const before = await day();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(day).toBe(before + 86_400_000);
  });
});
