import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openDocs } from "./helpers";

const axe = async (page: import("@playwright/test").Page) => {
  const results = await new AxeBuilder({ page }).include(".sb").analyze();
  return results.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
  );
};

for (const theme of ["light", "dark"] as const) {
  test.describe(`${theme} mode`, () => {
    test("open dropdown passes axe and works with the keyboard", async ({ page }) => {
      await openDocs(page, "dropdown", theme);
      const trigger = page.getByRole("button", { name: "Actions" });
      await trigger.focus();
      await page.keyboard.press("ArrowDown");
      const menu = page.getByRole("menu", { name: "Actions" });
      await expect(menu).toBeVisible();
      await expect(page.getByRole("menuitem", { name: /New file/ })).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("menuitem", { name: /Copy link/ })).toBeFocused();
      expect(await axe(page)).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test("open popover passes axe and stays on screen", async ({ page }) => {
      await openDocs(page, "popover", theme);
      await page.getByRole("button", { name: "Details" }).click();
      const dialog = page.getByRole("dialog", { name: "Storage" });
      await expect(dialog).toBeVisible();
      const box = (await dialog.boundingBox())!;
      const vw = page.viewportSize()!.width;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(vw);
      expect(await axe(page)).toEqual([]);
    });

    test("tabs cursor follows the selection", async ({ page }) => {
      await openDocs(page, "tabs", theme);
      const list = page.getByRole("tablist", { name: "Dashboard" });
      await list.getByRole("tab", { name: "Reports" }).click();
      await page.waitForTimeout(350);
      const [tab, cursor] = await list.evaluate((el) => {
        const t = el.querySelector('[aria-selected="true"]')!.getBoundingClientRect();
        const c = el.querySelector("span[aria-hidden]")!.getBoundingClientRect();
        return [t.left, c.left];
      });
      expect(Math.abs(tab - cursor)).toBeLessThan(1);
    });
  });
}
