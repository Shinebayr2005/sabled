import { expect, test, type Page } from "@playwright/test";
import { openDocs, settled } from "./helpers";

const files = (page: Page) => page.getByRole("tablist", { name: "Open files" });
const months = (page: Page) => page.getByRole("tablist", { name: "Month" });
const cross = (page: Page, name: string) =>
  files(page).locator('[role="presentation"]', { hasText: name }).locator("button[aria-hidden]");
const add = (page: Page) => page.getByRole("button", { name: "Add tab" });

/** How far the sliding cursor is from the selected tab. */
const cursorOff = (page: Page) =>
  files(page).evaluate((list) => {
    const a = list.querySelector("span[aria-hidden]")!.getBoundingClientRect();
    const b = list.querySelector('[aria-selected="true"]')!.getBoundingClientRect();
    return Math.max(Math.abs(a.left - b.left), Math.abs(a.width - b.width));
  });

test("tabs are added, closed with the button, and the cursor follows", async ({ page }) => {
  await openDocs(page, "tabs");
  await add(page).click();
  const added = files(page).getByRole("tab", { name: "untitled-1.js" });
  await expect(added).toHaveAttribute("aria-selected", "true");
  await settled(page);
  expect(await cursorOff(page)).toBeLessThan(1);
  await cross(page, "styles.css").click();
  await expect(files(page).getByRole("tab", { name: "styles.css" })).toHaveCount(0);
  await expect(added).toHaveAttribute("aria-selected", "true");
  await settled(page);
  expect(await cursorOff(page)).toBeLessThan(1);
  await cross(page, "untitled-1.js").click();
  await expect(files(page).getByRole("tab", { name: "app.js" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await settled(page);
  expect(await cursorOff(page)).toBeLessThan(1);
});

test("Delete closes tabs one after another and the focus stays in the list", async ({ page }) => {
  await openDocs(page, "tabs");
  await files(page).getByRole("tab", { name: "styles.css" }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Delete");
  await expect(files(page).getByRole("tab", { name: "app.js" })).toBeFocused();
  await page.keyboard.press("Delete");
  const first = files(page).getByRole("tab", { name: "index.html" });
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Delete"); // not closable
  await expect(files(page).getByRole("tab")).toHaveCount(1);
});

/** Movements that start on the list's tabs right after a tab closes. */
const movesOnClose = (page: Page) =>
  cross(page, "styles.css").evaluate(async (el: HTMLButtonElement) => {
    const list = el.closest('[role="tablist"]')!;
    el.click();
    await Promise.resolve();
    return list
      .getAnimations({ subtree: true })
      .filter((a) => !(a instanceof CSSTransition) && !(a instanceof CSSAnimation)).length;
  });

test("the tabs after a closed one slide over", async ({ page }) => {
  await openDocs(page, "tabs");
  expect(await movesOnClose(page)).toBe(1);
});

test("with reduced motion they stand in place at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDocs(page, "tabs");
  expect(await movesOnClose(page)).toBe(0);
});

test("tabs that don't fit are in a menu, and the chosen one scrolls into view", async ({
  page,
}) => {
  await openDocs(page, "tabs");
  const more = page.getByRole("button", { name: "More tabs" });
  await more.scrollIntoViewIfNeeded();
  await more.click();
  const menu = page.getByRole("menu", { name: "More tabs" });
  await expect(menu.getByRole("menuitem", { name: "January" })).toHaveCount(0);
  // closed and opened again halfway
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("data-state", "open");
  const y = await page.evaluate(() => scrollY);
  await menu.getByRole("menuitem", { name: "December" }).click();
  const last = months(page).getByRole("tab", { name: "December" });
  await expect(last).toHaveAttribute("aria-selected", "true");
  await expect
    .poll(async () => {
      const list = (await months(page).boundingBox())!;
      const tab = (await last.boundingBox())!;
      return tab.x >= list.x - 1 && tab.x + tab.width <= list.x + list.width + 1;
    })
    .toBe(true);
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await more.click();
  await expect(menu.getByRole("menuitem", { name: "January" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "December" })).toHaveCount(0);
});

test("an own accordion icon changes with its item, and a button beside the title is separate", async ({
  page,
}) => {
  await openDocs(page, "accordion");
  const section = page.locator("section", {
    has: page.getByRole("heading", { name: "Your own icon" }),
  });
  const title = section.getByRole("button", { name: "Can I return an item?" });
  const path = title.first().locator("svg path");
  await expect(path).toHaveAttribute("d", "M8 3.5v9M3.5 8h9");
  await title.first().click();
  await expect(path).toHaveAttribute("d", "M3.5 8h9");
  // at the start, before the title
  const icon = (await title.nth(1).locator("svg").boundingBox())!;
  const text = (await title.nth(1).getByText("Can I return an item?").boundingBox())!;
  expect(icon.x + icon.width).toBeLessThan(text.x);

  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await expect(page.getByRole("button", { name: "Billing" }).first()).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});
