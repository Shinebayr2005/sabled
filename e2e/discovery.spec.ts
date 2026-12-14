import { expect, test } from "@playwright/test";

for (const prefix of ["", "/mn"]) {
  const mn = Boolean(prefix);
  test(
    "discover components from the " + (mn ? "Mongolian" : "English") + " homepage",
    async ({ page }) => {
      await page.setViewportSize({ width: mn ? 320 : 1280, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(prefix || "/");
      await expect(page).toHaveTitle(mn ? /компонентын сан/ : /React UI library/);
      await expect(page.locator("h1")).toContainText(mn ? "React UI сан" : "React UI library");
      await page.locator('main a[href="' + prefix + '/docs#components"]').click();
      const field = page.getByRole("searchbox", {
        name: mn ? "React компонент хайх" : "Find a React component",
      });
      await expect(field).toBeInViewport();
      await field.fill("zznone");
      await expect(page.getByText(mn ? /Олдсонгүй\. Өөр/ : /No matches\. Try/)).toBeVisible();
      await field.fill(mn ? "огноо" : "date picker");
      const catalog = page.locator("section").filter({ has: field });
      await catalog.locator('a[href="' + prefix + '/components/date-picker"]').click();
      await expect(page).toHaveTitle(mn ? /огноо сонгогч/ : /React Date Picker/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        page.viewportSize()!.width + 1,
      );
    },
  );
}
