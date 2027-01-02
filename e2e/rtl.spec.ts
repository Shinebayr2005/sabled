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

  for (const from of ["the first render", "a switch of language"])
    test(`Input keeps its width and clears its icon after ${from}`, async ({ page }) => {
      if (from === "the first render")
        await page.addInitScript(() =>
          document.addEventListener(
            "readystatechange",
            () => (document.documentElement.dir = "rtl"),
          ),
        );
      await openDocs(page, "input");
      await page.evaluate(() => (document.documentElement.dir = "rtl"));
      const field = page.locator("main input:has(~ .end-3), main .start-3 ~ input").first();
      const before = (await field.boundingBox())!.width;
      // another size makes the field measure its icon again
      await page.setViewportSize({ width: 700, height: 800 });
      await page.setViewportSize({ width: 1280, height: 720 });
      await expect.poll(async () => (await field.boundingBox())!.width).toBeCloseTo(before, 0);
      const overlaps = await page.locator("main .start-3").evaluateAll((icons) =>
        icons.flatMap((icon) => {
          const input = icon.parentElement!.querySelector("input");
          if (!input) return [];
          const text =
            input.getBoundingClientRect().right -
            parseFloat(getComputedStyle(input).paddingInlineStart);
          const gap = icon.getBoundingClientRect().left - text;
          return gap >= 0 && gap < 16 ? [] : [gap];
        }),
      );
      expect(overlaps).toEqual([]);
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
