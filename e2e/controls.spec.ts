import AxeBuilder from "./axe";
import { pixels } from "./pixels";
import { expect, test } from "@playwright/test";

for (const theme of ["light", "dark"]) {
  test("control appearance and keyboard focus in " + theme, async ({ page }) => {
    await page.goto("/plain.html?controls&" + theme);
    const controls = page.getByRole("region", { name: "Controls" });
    await pixels(controls, "controls-" + theme + ".png", {
      animations: "disabled",
      maxDiffPixels: 30,
    });
    await expect(page.getByRole("searchbox", { name: "Unavailable" })).toBeDisabled();
    const buttons = controls.getByRole("button", { name: "Search", exact: true });
    await expect(buttons.last()).toBeDisabled();
    const search = buttons.first();
    await page.getByRole("searchbox", { name: "Find" }).focus();
    await page.keyboard.press("Tab");
    await expect(search).toBeFocused();
    await expect(search).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Tab");
    const rating = controls.getByRole("slider");
    await expect(rating).toBeFocused();
    await rating.locator(":scope > span").first().hover();
    await page.keyboard.press("ArrowRight");
    await expect(rating).toHaveAttribute("aria-valuenow", "4");
    await expect(rating.locator(":scope > span").nth(3).locator("span")).toHaveAttribute(
      "style",
      /width: 100%/,
    );
    await page.keyboard.press("Tab");
    const toggle = controls.getByRole("button", { name: "Favorite" });
    await expect(toggle).toBeFocused();
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await page.mouse.move(0, 0);
    await pixels(controls, "keyboard-selection-" + theme + ".png", {
      animations: "disabled",
      maxDiffPixels: 30,
    });
  });
}

test("search button responds to hover and press, then returns to rest", async ({ page }) => {
  await page.goto("/plain.html?controls");
  const search = page.getByRole("button", { name: "Search", exact: true }).first();
  await search.hover();
  await expect(search).toHaveCSS("opacity", "0.9");
  await page.mouse.down();
  await expect(search).toHaveCSS("scale", "0.97");
  await page.mouse.up();
  await page.mouse.move(0, 0);
  await expect(search).toHaveCSS("opacity", "1");
  await expect(search).toHaveCSS("scale", "none");
});

test("reduced motion leaves the search target steady while held", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/plain.html?controls");
  const search = page.getByRole("button", { name: "Search", exact: true }).first();
  await search.hover();
  await page.mouse.down();
  await expect(search).toHaveCSS("scale", "none");
  await page.mouse.up();
});

test.describe("small touch screens", () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });
  for (const theme of ["light", "dark"]) {
    test("touch controls and wide lists fit in " + theme, async ({ page }) => {
      await page.goto("/plain.html?controls&" + theme);
      const controls = page.getByRole("region", { name: "Controls" });
      const favorite = controls.getByRole("button", { name: "Favorite" });
      await favorite.tap();
      await expect(favorite).toHaveAttribute("aria-pressed", "false");
      await pixels(controls, "touch-selection-" + theme + ".png", {
        animations: "disabled",
        maxDiffPixels: 30,
      });
      const fields = page.getByRole("region", { name: "Touch fields" });
      const clear = fields.getByRole("button", { name: "Clear", exact: true });
      const calendar = fields.getByRole("button", { name: "Clear date" });
      const toggle = fields.getByRole("button", { name: "Show options" });
      for (const target of [clear, calendar, toggle]) {
        const rect = (await target.boundingBox())!;
        // Firefox on Linux reports 31.99998 for a 32px box
        expect(Math.min(rect.width, rect.height)).toBeGreaterThanOrEqual(31.99);
      }
      await clear.tap();
      const city = fields.getByRole("combobox", { name: "City" });
      await expect(city).toBeFocused();
      await expect(city).toHaveValue("");
      await page.keyboard.press("Escape");
      await calendar.tap();
      await expect(fields.getByRole("button", { name: /Date/ })).toBeFocused();
      await fields.getByRole("combobox", { name: "Wide choices" }).tap();
      const list = page.getByRole("listbox");
      await expect(list).toBeVisible();
      await expect(list).toHaveCSS("left", "8px");
      const bounds = (await list.boundingBox())!;
      expect(bounds.x).toBeGreaterThanOrEqual(8);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(312);
      expect(
        await list.getByRole("option").evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1);
      const audit = await new AxeBuilder({ page })
        .include('[aria-label="Touch fields"]')
        .include('[role="listbox"]')
        .analyze();
      expect(audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    });
  }
  test("field actions fit and stay usable with reduced motion", async ({ page }) => {
    await page.goto("/plain.html?controls&dark");
    const input = page.getByRole("searchbox", { name: "Find" });
    await input.tap();
    await input.fill("search term ".repeat(12));
    const clear = page
      .getByRole("region", { name: "Controls" })
      .getByRole("button", { name: "Clear", exact: true });
    const remove = page.getByRole("button", { name: "Remove Sabled" });
    for (const action of [
      clear,
      remove,
      page.getByRole("button", { name: "Search", exact: true }).first(),
    ]) {
      const rect = (await action.boundingBox())!;
      // Firefox on Linux reports 31.99998 for a 32px box
      expect(Math.min(rect.width, rect.height)).toBeGreaterThanOrEqual(31.99);
      expect(
        await action.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration)),
      ).toBeLessThan(0.001);
    }
    await clear.tap();
    await expect(input).toHaveValue("");
    await expect(input).toBeFocused();
    await remove.tap();
    await expect(remove).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Remove Components" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test("Escape dismisses messages with " + reducedMotion, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/plain.html");
    await page.getByRole("button", { name: "message()", exact: true }).click();
    const toast = page.locator("[data-message-element]");
    await expect(toast).toHaveAttribute("data-state", "open");
    await toast.focus();
    const exit = await toast.evaluate((el) => {
      el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      return Promise.resolve().then(() => ({
        connected: el.isConnected,
        inert: el.hasAttribute("inert"),
        state: el.getAttribute("data-state"),
      }));
    });
    if (reducedMotion === "reduce") expect(exit.connected).toBe(false);
    else expect(exit).toEqual({ connected: true, inert: true, state: "closed" });
    await expect(toast).toHaveCount(0);
  });
}
