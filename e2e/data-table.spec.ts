import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const touch of [false, true]) {
  test.describe(touch ? "touch" : "keyboard", () => {
    test.use({
      hasTouch: touch,
      viewport: { width: touch ? 320 : 900, height: 760 },
      reducedMotion: touch ? "reduce" : "no-preference",
    });
    for (const theme of ["light", "dark"]) {
      test("Order form returns focus in " + theme, async ({ page }) => {
        await page.goto("/plain.html?orders&" + theme);
        const opener = page.getByRole("button", { name: "Edit order" });
        if (touch) await opener.tap();
        else await opener.press("Enter");
        const dialog = page.getByRole("dialog", { name: "Edit order" });
        const status = dialog.getByRole("combobox", { name: "Status" });
        if (touch) await status.tap();
        else await status.press("Enter");
        const paid = page.getByRole("option", { name: "Paid" });
        await expect(paid).toBeVisible();
        if (touch) await paid.tap();
        else {
          await page.keyboard.press("End");
          await expect(status).toHaveAttribute(
            "aria-activedescendant",
            (await paid.getAttribute("id"))!,
          );
          await page.keyboard.press("Enter");
        }
        await expect(status).toContainText("Paid");
        await expect(dialog).toHaveScreenshot(
          "form-" + (touch ? "touch-" : "keyboard-") + theme + ".png",
          { animations: "disabled", maxDiffPixelRatio: 0.01 },
        );
        expect(
          (await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations,
        ).toEqual([]);
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
        await expect(opener).toBeFocused();
      });
      test("DataTable sorting and selection in " + theme, async ({ page }) => {
        await page.goto("/plain.html?orders&" + theme);
        const table = page.getByRole("table", { name: "Orders" });
        const sort = table.getByRole("button", { name: "Total" });
        await expect(table.getByText("A12")).toBeVisible();
        await expect(sort).toHaveCSS("border-top-width", "0px");
        if (touch) {
          expect((await sort.boundingBox())!.height).toBeGreaterThanOrEqual(32);
          await sort.tap();
        } else {
          await table.getByRole("button", { name: "Order", exact: true }).focus();
          await page.keyboard.press("Tab");
          await expect(sort).toBeFocused();
          await page.keyboard.press("Enter");
          await expect(sort).toBeFocused();
          await expect(sort).toHaveCSS("outline-style", "solid");
        }
        await expect(table.locator("tbody tr").first()).toContainText("B24");
        const row = table.getByRole("checkbox", { name: "Select B24" });
        if (touch) await row.tap();
        else {
          await page.keyboard.press("Tab");
          await expect(row).toBeFocused();
          await expect(row).toHaveCSS("outline-style", "solid");
          await page.keyboard.press("Space");
        }
        await expect(row).toBeChecked();
        await expect(table.locator("[aria-sort]")).toHaveCount(1);
        await expect(table.locator("[aria-sort]")).toHaveAttribute("aria-sort", "ascending");
        await expect(table).toHaveScreenshot(
          "orders-" + (touch ? "touch-" : "keyboard-") + theme + ".png",
          { animations: "disabled", maxDiffPixelRatio: 0.01 },
        );
        expect(
          (await new AxeBuilder({ page }).include(".sb-data-table").analyze()).violations,
        ).toEqual([]);
        const search = page.getByRole("textbox");
        await search.fill("C36");
        await expect(table.locator("tbody tr")).toHaveCount(1);
        await expect(table.getByText("C36")).toBeVisible();
        await expect(search).toBeFocused();
        await search.fill("");
        await expect(row).toBeChecked();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          touch ? 320 : 900,
        );
      });
    }
  });
}

test("sorting responds to presses and rapid reversal, including reduced motion", async ({
  page,
}) => {
  await page.goto("/plain.html?orders");
  const sort = page.getByRole("button", { name: "Total" });
  const first = page.locator("tbody tr").first();
  await expect(first).toContainText("A12");
  await sort.hover();
  await page.mouse.down();
  await expect(sort).toHaveCSS("scale", "0.93");
  await page.mouse.up();
  await expect(first).toContainText("B24");
  await sort.click();
  await expect(first).toContainText("A12");
  await expect(sort).toHaveCSS("scale", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await sort.hover();
  await page.mouse.down();
  await expect(sort).toHaveCSS("scale", "none");
  await page.mouse.up();
  await expect(first).toContainText("B24");
});
