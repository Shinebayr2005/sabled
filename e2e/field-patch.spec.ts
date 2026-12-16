import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 320, height: 820 }, hasTouch: true });

test("keyboard focus follows the visible field", async ({ page }) => {
  await page.goto("/plain.html?fields");
  await expect(page.getByLabel("Order", { exact: true })).toHaveAccessibleDescription(
    "Use work details Order number",
  );
  await page.getByRole("link").focus();
  for (const name of ["Order", "Notes", "Amount", "City", "Native city", "Region"]) {
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveAccessibleName(name);
    const field = page.locator(".sb-field-focus:is(:focus-visible,:has(:focus-visible))");
    await expect(field).toHaveCSS("outline-style", "solid");
    await expect(field).toHaveCSS("outline-width", "2px");
    await expect(field).toHaveCSS("outline-offset", "2px");
  }
  await expect(
    page.getByRole("switch", { name: "Email", exact: true }),
  ).toHaveAccessibleDescription("Send a receipt");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("touch and keyboard can reverse a closing select", async ({ page }) => {
  await page.goto("/plain.html?fields");
  const region = page.getByRole("combobox", { name: "Region" });
  await region.tap();
  await expect(page.getByRole("listbox", { name: "Region" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("ArrowDown");
  await expect(region).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(region).toBeFocused();
  await expect(page.getByRole("listbox")).toHaveCount(0);
});
