import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ viewport: { width: 320, height: 820 }, hasTouch: true });

test("forced colors preserve focus with reduced motion", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/plain.html?fields");
  await page.getByLabel("Order", { exact: true }).focus();
  await expect(page.locator(".sb-field-focus:focus-visible")).toHaveCSS("outline-width", "2px");
  const violations = (await new AxeBuilder({ page }).include("main").analyze()).violations;
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
});
