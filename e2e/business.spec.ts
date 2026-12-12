import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.use({ hasTouch: true });
for (const id of [
  "filter-bar",
  "kanban",
  "saved-views",
  "form-builder",
  "scheduler",
  "drawer-form",
]) {
  test(id + " fits narrow and wide layouts", async ({ page }) => {
    await page.goto("/components/" + id);
    const canvas = page.locator("main .preview-canvas").first();
    await expect(canvas).toBeVisible();
    for (const width of [1920, 1280, 768, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() => canvas.evaluate((el) => el.scrollWidth - el.clientWidth))
        .toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    }
    await page.getByRole("switch", { name: "RTL" }).first().press("Space");
    for (const theme of ["light", "dark"]) {
      await page.evaluate((t) => {
        const panel = document.querySelector(".demo-layout [data-theme]")!;
        panel.classList.toggle("dark", t === "dark");
        panel.setAttribute("data-theme", t);
      }, theme);
      const violations = (await new AxeBuilder({ page }).include(".preview-canvas").analyze())
        .violations;
      expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    }
  });
}
test("mobile filters commit only on Apply", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/components/filter-bar");
  const filters = page.getByRole("button", { name: "Filters", exact: true });
  await filters.tap();
  const dialog = page.getByRole("dialog").first();
  await dialog.getByLabel("Minimum").first().fill("34");
  await dialog.getByText("Cancel").tap();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(/Minimum · 34/)).toHaveCount(0);
  await filters.tap();
  await dialog.getByLabel("Minimum").first().fill("35");
  await dialog.getByText("Apply").tap();
  await expect(page.getByText(/Minimum · 35/)).toBeVisible();
});
test("customer form validates, asks before discarding and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/components/drawer-form");
  const edit = page.getByRole("button", { name: "Edit Ana" });
  await edit.click();
  const name = page.getByRole("textbox", { name: "Name" });
  await name.fill("B");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("dialog").getByText("Use at least 3 characters")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Discard changes?", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(name).toHaveValue("B");
  await name.fill("Bataa");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("button", { name: "Edit Bataa" })).toBeFocused();
});
test("orders can be created and exported", async ({ page }) => {
  await page.goto("/components/table#order-approval");
  await page.getByRole("button", { name: "New order" }).click();
  await page.getByRole("dialog").getByRole("textbox").fill("Шинэ");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Шинэ", { exact: true })).toBeVisible();
  const ready = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export page (CSV)" }).click();
  expect((await ready).suggestedFilename()).toBe("orders.csv");
});
