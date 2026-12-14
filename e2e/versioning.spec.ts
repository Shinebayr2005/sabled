import { expect, test } from "@playwright/test";

for (const lang of ["en", "mn"]) {
  test("versioning and migration tables in " + lang, async ({ page }) => {
    await page.setViewportSize({ width: lang === "mn" ? 320 : 1280, height: 800 });
    await page.goto(lang === "mn" ? "/mn/versioning" : "/versioning");
    await expect(page.getByRole("heading", { name: "0.9 → 1.0" })).toBeVisible();
    await expect(page.getByText("@deprecated", { exact: true })).toBeVisible();
    const table = page.getByRole("table").filter({ hasText: "NativeSelect" });
    await expect(table.getByRole("row").filter({ hasText: "isDisabled" })).toContainText(
      "disabled",
    );
    await expect(table).toContainText("outlined");
    await expect(page.locator('a[href$="/packages/sabled/API.md"]')).toBeVisible();
    await expect(page.locator("pre").first()).toContainText("onValueChange");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize()!.width + 1,
    );
  });
}
