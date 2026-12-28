import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("setLocale puts every text on the page in Mongolian, live and back", async ({ page }) => {
  await page.goto("/languages");
  const demo = page.locator(".preview-canvas").first();
  const next = demo.getByRole("button", { name: "Дараагийн хуудас" });
  await expect(next).toBeVisible();
  await expect(demo.getByRole("button", { name: "Хасах: React" })).toBeVisible();
  await expect(demo).toContainText("₮");

  // a panel opened in Mongolian
  await demo.getByRole("combobox", { name: "City" }).click();
  await expect(page.getByText("Сонголт олдсонгүй")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Сонголт олдсонгүй")).toBeHidden();
  const { violations } = await new AxeBuilder({ page }).include(".preview-canvas").analyze();
  expect(violations).toEqual([]);

  await demo.getByRole("radio", { name: "English" }).click();
  await expect(demo.getByRole("button", { name: "Next page" })).toBeVisible();
  await expect(demo.getByRole("button", { name: "Remove React" })).toBeVisible();
  await expect(next).toHaveCount(0);

  // the example gives the page back to English when it leaves
  await demo.getByRole("radio", { name: "Монгол" }).click();
  await expect(next).toBeVisible();
  await page.locator('nav a[href="/components/pagination"]').first().click();
  await expect(page.getByRole("button", { name: "Next page" }).first()).toBeVisible();
  await expect(next).toHaveCount(0);
});
