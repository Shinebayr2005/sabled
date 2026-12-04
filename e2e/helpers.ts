import { expect, type Page } from "@playwright/test";

/** Open a docs page by hash, with the docs theme forced to light or dark. */
export async function openDocs(page: Page, hash: string, theme: "light" | "dark" = "light") {
  await page.addInitScript((t) => localStorage.setItem("sabled-docs-theme", t), theme);
  await page.goto(`/#${hash}`);
  await expect(page.locator("main h1")).toBeVisible();
  // let the page-enter animation finish
  await page.waitForTimeout(400);
}
