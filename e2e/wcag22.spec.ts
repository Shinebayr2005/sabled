import { expect, test } from "@playwright/test";
import { openDocs } from "./helpers";

// WCAG 2.2 AA success criteria that axe cannot judge. 2.5.8 Target Size is
// axe's "target-size" rule, on for every page in theme.spec.ts.

test.describe("WCAG 2.2", () => {
  test("2.4.11 Focus Not Obscured: Tab never hides focus under the sticky header", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 600 });
    await openDocs(page, "form");
    await page.locator("main h1").focus();
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      // the browser may still be smooth-scrolling the element into view
      const hidden = () =>
        page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || !el.closest("main")) return null;
          const header = document.querySelector("header")!.getBoundingClientRect().bottom;
          const r = el.getBoundingClientRect();
          // at least part of the focused element shows between the header and the fold
          return r.bottom <= header || r.top >= innerHeight
            ? `${el.textContent?.slice(0, 40)} ${el.getAttribute("aria-label")} ${r.top}-${r.bottom} header ${header} vh ${innerHeight}`
            : null;
        });
      await expect.poll(hidden, { timeout: 2000 }).toBeNull();
    }
  });

  test("2.5.7 Dragging Movements: SortableList reorders without dragging", async ({ page }) => {
    await openDocs(page, "sortable-list");
    const item = (i: number) =>
      page.locator(`main [data-sortable-handle="${i}"]`).first().locator("xpath=..").innerText();
    const before = await item(0);
    await page.locator('main [data-sortable-handle="0"]').first().focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Space");
    // the first item moved one place down
    await expect.poll(() => item(1)).toBe(before);
  });

  test("3.3.7 Redundant Entry: a rejected submit keeps every value the user typed", async ({
    page,
  }) => {
    await openDocs(page, "form");
    const form = page.locator("main form").first();
    await form.getByLabel("Full name").fill("Ada Lovelace");
    await form.getByLabel("Email").fill("ada@example.com");
    // team size, plan and terms are still empty: the form refuses to submit
    await form.getByRole("button", { name: "Create account" }).click();
    await expect(form.locator('[aria-invalid="true"]').first()).toBeAttached();
    await expect(form.getByLabel("Full name")).toHaveValue("Ada Lovelace");
    await expect(form.getByLabel("Email")).toHaveValue("ada@example.com");
  });

  test("3.3.8 Accessible Authentication: passwords and codes can be pasted", async ({ page }) => {
    await openDocs(page, "input");
    const password = page.locator('main input[type="password"]').first();
    await expect(password).not.toHaveAttribute("autocomplete", "off");
    const blocked = await password.evaluate((el) => {
      const data = new DataTransfer();
      data.setData("text/plain", "correct horse");
      const paste = new ClipboardEvent("paste", {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      });
      return !el.dispatchEvent(paste);
    });
    expect(blocked).toBe(false); // a password manager or the clipboard can fill it

    await openDocs(page, "pin-input");
    const box = page.locator('main input[autocomplete="one-time-code"]').first();
    // a pasted or SMS-filled code lands in the first box all at once
    await box.fill("123456");
    // and fills the whole code, not just the first box
    const group = box.locator("xpath=..");
    await expect(group.locator("input").nth(1)).not.toHaveValue("");
  });
});
