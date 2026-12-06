import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openDocs } from "./helpers";

// The docs chrome itself: header, sidebar, page header, example frames, TOC.
// Demos are excluded here; theme.spec.ts covers sabled's own elements.
for (const theme of ["light", "dark"] as const) {
  test(`docs shell passes axe in ${theme} mode`, async ({ page }) => {
    await openDocs(page, "button", theme);
    const results = await new AxeBuilder({ page }).exclude(".sb").analyze();
    const report = results.violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
    );
    expect(report).toEqual([]);
  });
}

test("skip link moves focus into the page", async ({ page }) => {
  await openDocs(page, "input");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#content")).toBeFocused();
});

test("search opens with / and goes to a section", async ({ page }) => {
  await openDocs(page, "button");
  await page.keyboard.press("/");
  const box = page.getByRole("combobox", { name: "Search" });
  await expect(box).toBeFocused();
  await box.fill("clearable");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/components\/input#clearable$/);
});
