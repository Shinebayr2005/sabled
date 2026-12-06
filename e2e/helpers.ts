import { expect, type Page } from "@playwright/test";

/** Open a component's docs page, with the docs theme forced to light or dark. */
export async function openDocs(page: Page, id: string, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("sabled-docs-theme", t), theme);
  await page.goto(`/components/${id}`);
  await expect(page.locator("main h1")).toBeVisible();
  // let the page-enter animation finish
  await page.waitForTimeout(400);
}
