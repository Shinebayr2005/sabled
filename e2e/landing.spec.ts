import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The front page: real components, so it must pass the same checks as the docs.

async function openLanding(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("sabled-docs-theme", t), theme);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("style");
  await expect(page.locator("main .sb").first()).toBeAttached();
}

for (const theme of ["light", "dark"] as const) {
  test(`landing passes axe in ${theme} mode`, async ({ page }) => {
    await openLanding(page, theme);
    // reveal-on-scroll blocks are shown at once with reduced motion
    const results = await new AxeBuilder({ page }).analyze();
    const report = results.violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
    );
    expect(report).toEqual([]);
  });
}

test("the showcase theme picker recolours the live components", async ({ page }) => {
  await openLanding(page, "light");
  const grid = page
    .locator("#showcase-title")
    .locator("xpath=ancestor::section//div[@style]")
    .first();
  await page.getByRole("radio", { name: "Rose" }).click();
  await expect(page.getByRole("radio", { name: "Rose" })).toHaveAttribute("aria-checked", "true");
  await expect(grid).toHaveAttribute("style", /--color-primary:\s*#e11d48/);
  await page.getByRole("radio", { name: "lg" }).click();
  await expect(page.getByText('radius: "lg"')).toBeVisible();
});

test("the confirm demo asks and reports", async ({ page }) => {
  await openLanding(page, "light");
  await page.getByRole("button", { name: /Try it/ }).click();
  const dialog = page.getByRole("dialog", { name: "Publish this release?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByText("Kept as a draft")).toBeVisible();
});

test("the introduction moved to /docs and the header links there", async ({ page }) => {
  await openLanding(page, "light");
  await page
    .getByRole("navigation", { name: "Documentation" })
    .getByRole("link", { name: "Docs" })
    .click();
  await expect(page).toHaveURL(/\/docs$/);
  await expect(page.locator("main h1")).toHaveText("Introduction");
});

test("the hero field is decorative and a click sends a wave through it", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("sabled-docs-theme", "light"));
  await page.goto("/");
  const field = page.locator(".hero-field");
  await expect(field).toHaveAttribute("aria-hidden", "true");
  const states = () =>
    field
      .locator(".field-raw .field-cell")
      .evaluateAll((cells) => cells.map((c) => (c as HTMLElement).dataset.on).join());
  const before = await states();
  const box = (await page.locator("main section").first().boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.8, box.y + box.height * 0.4);
  await expect.poll(states, { timeout: 3000 }).not.toBe(before);
});
