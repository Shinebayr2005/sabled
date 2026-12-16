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

    test("drawer traps focus, passes axe and closes with Escape", async ({ page }) => {
      await openDocs(page, "drawer", theme);
      const trigger = page.getByRole("button", { name: "Filters", exact: true });
      await trigger.click();
      const dialog = page.getByRole("dialog", { name: "Filters" });
      await expect(dialog).toBeVisible();
      await page.waitForTimeout(300); // slide-in
      const box = (await dialog.boundingBox())!;
      expect(Math.round(box.x + box.width)).toBe(page.viewportSize()!.width);
      for (let i = 0; i < 12; i++) await page.keyboard.press("Tab");
      expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
      expect(await axe(page)).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test("notification shows, passes axe and closes", async ({ page }) => {
      await openDocs(page, "notification", theme);
      await page.getByRole("button", { name: "Delete file" }).click();
      const region = page.getByRole("region", { name: "Notifications" });
      await expect(region.getByText("File deleted")).toBeVisible();
      expect(await axe(page)).toEqual([]);
      await region.getByRole("button", { name: "Undo" }).click();
      await expect(region.getByText("File deleted")).toBeHidden();
    });

    test("date picker calendar passes axe and picks with the keyboard", async ({ page }) => {
      await openDocs(page, "date-picker", theme);
      const trigger = page.getByRole("button", { name: /^Due date/ });
      await trigger.click();
      const dialog = page.getByRole("dialog", { name: "Choose due date" });
      await expect(dialog).toBeVisible();
      const focused = dialog.locator("button:focus");
      await expect(focused).toHaveAttribute("aria-current", "date");
      // The grid fades in separately from its dialog. Measure the settled colors.
      await expect(dialog).toHaveCSS("opacity", "1");
      await expect(dialog.getByRole("grid")).toHaveCSS("opacity", "1");
      expect(await axe(page)).toEqual([]);
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Enter");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(trigger).not.toContainText("Select a date");
    });

    test("form shows field errors and focuses the first", async ({ page }) => {
      await openDocs(page, "form", theme);
      await page.getByRole("button", { name: "Create account" }).click();
      const name = page.getByRole("textbox", { name: /Full name/ });
      await expect(name).toBeFocused();
      await expect(name).toHaveAttribute("aria-invalid", "true");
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

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(
    "dropdown restores focus and reverses a closing menu with " + reducedMotion,
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await openDocs(page, "dropdown");
      const trigger = page.getByRole("button", { name: "Actions" });
      await trigger.press("ArrowDown");
      const menu = page.getByRole("menu", { name: "Actions" });
      await expect(menu).toBeVisible();
      const first = page.getByRole("menuitem", { name: /New file/ });
      await expect(first).toBeFocused();
      const result = await first.evaluate(async (el) => {
        const popup = el.closest('[role="menu"]');
        el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await Promise.resolve();
        const state = { connected: popup?.isConnected, inert: popup?.hasAttribute("inert") };
        document.activeElement?.dispatchEvent(
          new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
        );
        return state;
      });
      if (reducedMotion === "reduce") expect(result.connected).toBe(false);
      else expect(result).toEqual({ connected: true, inert: true });
      await expect(first).toBeFocused();
      await expect(menu).toHaveAttribute("data-state", "open");
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await expect(page.locator('[role="menu"][data-state="closed"]')).toHaveCount(0);
    },
  );
}

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test("drawer reopens while closing and keeps focus with " + reducedMotion, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await openDocs(page, "drawer");
    const trigger = page.getByRole("button", { name: "Filters", exact: true });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Filters" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    if (reducedMotion === "no-preference") {
      // the exit stays visible but cannot be clicked or focused
      await expect(page.locator('[data-state="closed"][inert]')).toHaveCount(1);
    }
    await trigger.click();
    await expect(dialog).toBeVisible();
    await expect(page.locator('[data-state="open"]')).toHaveCount(1);
    await expect.poll(() => dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}
