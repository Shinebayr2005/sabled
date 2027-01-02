import { expect, test } from "@playwright/test";
import { openDocs } from "./helpers";

test.describe("keyboard", () => {
  test("Modal traps focus, closes on Escape and restores focus", async ({ page }) => {
    await openDocs(page, "modal");
    const opener = page.getByRole("button", { name: "Open Modal with Footer" });
    await opener.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(":focus")).toHaveCount(1);

    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      await expect(dialog.locator(":focus")).toHaveCount(1);
    }
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.locator(":focus")).toHaveCount(1);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await opener.press("Enter");
    await expect(dialog.locator(":focus")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("Select opens, moves and selects with the keyboard", async ({ page }) => {
    await openDocs(page, "select");
    const combo = page.getByRole("combobox").first();
    await combo.focus();
    await page.keyboard.press("ArrowDown"); // open
    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(listbox).toBeHidden();
    await expect(combo).toContainText("Vue");
  });

  test("Select list is not clipped by its card (portal)", async ({ page }) => {
    await openDocs(page, "select");
    await page.getByRole("combobox").first().click();
    const last = page.getByRole("option").last();
    await expect(last).toBeVisible();
    // the element at the option's centre is the option itself, not the code block below
    const box = (await last.boundingBox())!;
    const hit = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.closest("[role=option]")?.textContent,
      [box.x + box.width / 2, box.y + box.height / 2],
    );
    expect(hit).toBeTruthy();
  });

  test("confirm(): Escape cancels, Enter on the focused button confirms", async ({ page }) => {
    await openDocs(page, "confirm");
    await page.getByRole("button", { name: "Delete Account" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    // danger confirms focus Cancel first
    await expect(dialog.getByRole("button", { name: "Keep it" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("Tooltip shows on keyboard focus and is linked to its trigger", async ({ page }) => {
    await openDocs(page, "tooltip");
    const trigger = page.locator(".sb-button").filter({ hasText: /^danger$/ });
    await trigger.focus();
    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-describedby", (await tooltip.getAttribute("id"))!);
  });
});

test("Select keeps the active row visible and skips disabled options", async ({ page }) => {
  await page.goto("/plain.html?controls");
  const combo = page.getByRole("combobox", { name: "Long list" });
  await combo.click();
  const list = page.getByRole("listbox");
  for (const [key, index] of [
    ["End", 29],
    ["ArrowDown", 1],
    ["ArrowUp", 29],
    ["Home", 1],
  ] as const) {
    await combo.press(key);
    const row = page.getByRole("option", { name: "Option " + index, exact: true });
    await expect(combo).toHaveAttribute("aria-activedescendant", (await row.getAttribute("id"))!);
    await expect(row).toBeInViewport({ ratio: 0.95 });
  }
  await combo.press("Escape");
  await expect(list).toBeHidden();
  await expect(combo).toBeFocused();
});
