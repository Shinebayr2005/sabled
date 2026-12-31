import { expect, test, type Locator, type Page } from "@playwright/test";
import { openDocs, settled } from "./helpers";

// Runs in the "pixel" (Chromium, Pixel 7) and "iphone" (WebKit, iPhone 15)
// projects: a real phone viewport, touch, a mobile user agent and isMobile.

/** The element's box lies inside the visible viewport. */
async function onScreen(page: Page, target: Locator) {
  const box = (await target.boundingBox())!;
  const { width, height } = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(-1);
  expect(box.y).toBeGreaterThanOrEqual(-1);
  expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
  expect(box.y + box.height).toBeLessThanOrEqual(height + 1);
}

test.describe("phone", () => {
  test("text fields are 16px or larger, so iOS does not zoom in on focus", async ({ page }) => {
    for (const id of ["input", "textarea", "select", "number-input", "date-picker", "form"]) {
      await openDocs(page, id);
      const small = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll<HTMLElement>(
            "main article .sb input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]):not([type=file]):not([type=color]), main article .sb textarea, main article .sb select",
          ),
        )
          .filter((el) => el.getClientRects().length && !el.closest("[aria-hidden=true]"))
          .map((el) => ({
            size: parseFloat(getComputedStyle(el).fontSize),
            name: el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.id,
          }))
          .filter((f) => f.size < 16),
      );
      expect(small, id).toEqual([]);
    }
  });

  test("number and code fields ask for a numeric keyboard", async ({ page }) => {
    await openDocs(page, "number-input");
    const number = page.locator("main article .sb input").first();
    await expect(number).toHaveAttribute("inputmode", /^(numeric|decimal)$/);
    await openDocs(page, "pin-input");
    const cell = page.locator("main article .sb input").first();
    await expect(cell).toHaveAttribute("inputmode", "numeric");
    await expect(cell).toHaveAttribute("autocomplete", "one-time-code");
  });

  test("Select opens, picks and closes by tap", async ({ page }) => {
    await openDocs(page, "select");
    const combo = page.getByRole("combobox").first();
    await combo.tap();
    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible();
    await onScreen(page, listbox);
    const option = listbox.getByRole("option").nth(1);
    const label = (await option.textContent())!.trim();
    await option.tap();
    await expect(listbox).toBeHidden();
    await expect(combo).toContainText(label);
  });

  test("Dropdown and Popover open by tap and close on a tap outside", async ({ page }) => {
    await openDocs(page, "dropdown");
    await page.getByRole("button", { name: "Actions" }).tap();
    const menu = page.getByRole("menu", { name: "Actions" });
    await expect(menu).toBeVisible();
    await onScreen(page, menu);
    await page.locator("main h1").tap();
    await expect(menu).toBeHidden();

    await openDocs(page, "popover");
    await page.getByRole("button", { name: "Details" }).tap();
    const popover = page.getByRole("dialog", { name: "Storage" });
    await expect(popover).toBeVisible();
    await onScreen(page, popover);
    await page.locator("main h1").tap();
    await expect(popover).toBeHidden();
  });

  test("Drawer opens by tap, fits the screen and closes on the backdrop", async ({ page }) => {
    await openDocs(page, "drawer");
    await page.getByRole("button", { name: "Filters", exact: true }).tap();
    const drawer = page.getByRole("dialog", { name: "Filters" });
    await expect(drawer).toBeVisible();
    // measure once the slide-in has settled: CI WebKit can still be mid-transform
    // after a fixed wait, and may not have started the transition yet when the
    // dialog first becomes visible
    const { width } = page.viewportSize()!;
    await expect
      .poll(async () => {
        const box = (await drawer.boundingBox())!;
        return box.x + box.width;
      })
      .toBeLessThanOrEqual(width + 1);
    await onScreen(page, drawer);
    // tap the uncovered strip of backdrop beside the panel
    const box = (await drawer.boundingBox())!;
    const { height } = page.viewportSize()!;
    const x = box.x > 20 ? box.x / 2 : (box.x + box.width + width) / 2;
    await page.touchscreen.tap(x, height / 2);
    await expect(drawer).toBeHidden();
  });

  test("an open Modal still fits when the on-screen keyboard takes half the screen", async ({
    page,
  }) => {
    await openDocs(page, "modal");
    await page.getByRole("button", { name: "Open Modal with Footer" }).tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await settled(page);
    const { width, height } = page.viewportSize()!;
    // Android resizes the layout viewport when the keyboard opens
    await page.setViewportSize({ width, height: Math.round(height / 2) });
    await settled(page);
    const box = (await dialog.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(-1);
    expect(box.y + box.height).toBeLessThanOrEqual(Math.round(height / 2) + 1);
    // its actions stay reachable, scrolling inside the dialog if they must
    const last = dialog.getByRole("button").last();
    await last.scrollIntoViewIfNeeded();
    await onScreen(page, last);
  });

  test("what scrolls sideways keeps the width of the grid it is in", async ({ page }) => {
    for (const name of ["carousel", "table", "tabs", "marquee"]) {
      await openDocs(page, name);
      // a grid item is as wide as its content unless it says otherwise
      await page.addStyleTag({
        content: ".preview-canvas > div:last-child { display: grid !important }",
      });
      await settled(page);
      const wide = () =>
        page
          .locator(".preview-canvas > div:last-child > .sb")
          .evaluateAll((items) =>
            items
              .filter((el) => el.clientWidth > el.parentElement!.clientWidth + 1)
              .map((el) => `${el.className} ${el.clientWidth}`),
          );
      await expect.poll(wide, name).toEqual([]);
    }
  });

  // tap beside what is drawn: `dx`, `dy` from the centre of the control
  const tapBeside = async (page: Page, target: Locator, dx: number, dy: number) => {
    await target.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const box = (await target.boundingBox())!;
    expect(Math.abs(dx) > box.width / 2 || Math.abs(dy) > box.height / 2).toBe(true);
    await page.touchscreen.tap(box.x + box.width / 2 + dx, box.y + box.height / 2 + dy);
  };

  test("small controls answer to a finger that lands beside them", async ({ page }) => {
    await openDocs(page, "checkbox");
    const box = page.locator("main section .sb-checkbox input:enabled").nth(1);
    const before = await box.isChecked();
    await tapBeside(page, box, -14, 0);
    await expect(box).toBeChecked({ checked: !before });

    await openDocs(page, "pill");
    const remove = page.getByRole("button", { name: "Remove Vite" });
    await tapBeside(page, remove, 0, 12);
    await expect(remove).toHaveCount(0);

    await openDocs(page, "carousel");
    const dots = page.locator('main [data-kind="dots"]').first().getByRole("button");
    await tapBeside(page, dots.nth(2), 0, 14);
    await expect(dots.nth(2)).toHaveAttribute("aria-current", "true");
  });

  test("the larger touch area adds no scrolling and stays off with a mouse", async ({
    page,
    browser,
  }) => {
    await openDocs(page, "tabs");
    const scrolls = await page.evaluate(
      () =>
        [...document.querySelectorAll('main [role="tablist"]')].filter(
          (list) => list.scrollHeight > list.clientHeight + 1,
        ).length,
    );
    expect(scrolls).toBe(0);
    const context = await browser.newContext({ hasTouch: false, isMobile: false });
    const desktop = await context.newPage();
    await openDocs(desktop, "pill");
    const area = await desktop
      .getByRole("button", { name: "Remove Vite" })
      .evaluate((el) => getComputedStyle(el, "::before").content);
    expect(area).toBe("none");
    await context.close();
  });

  test("the buttons of NumberInput are wide enough for a finger", async ({ page }) => {
    await openDocs(page, "number-input");
    const up = page.getByRole("button", { name: "Increase" }).first();
    expect((await up.boundingBox())!.width).toBeGreaterThanOrEqual(43);
  });
});
