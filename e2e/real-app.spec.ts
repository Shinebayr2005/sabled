import { expect, test } from "@playwright/test";
import AxeBuilder from "./axe";

// What building examples/orders on the published package turned up.
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto("/plain.html?realapp");
});

const top = async (locator: import("@playwright/test").Locator) => (await locator.boundingBox())!;

test("picker fields are as tall as an Input", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Name" }).locator("..");
  await expect(input).toBeVisible();
  const height = (await top(input)).height;
  for (const name of ["Period", "Time"]) {
    const box = page.getByRole("combobox", { name });
    await expect(box).toBeVisible();
    expect((await top(box)).height, name).toBeLessThanOrEqual(height);
  }
});

for (const reducedMotion of ["no-preference", "reduce"] as const)
  test(`a message never covers a notification (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.getByRole("button", { name: "Notify" }).click();
    const note = page.getByText("Deleted", { exact: true });
    await expect(note).toBeVisible();
    const rest = (await top(note)).y;
    await page.getByRole("button", { name: "Message" }).click();
    const said = page.getByText("Saved", { exact: true });
    await expect(said).toBeVisible();
    await expect
      .poll(async () => {
        const [a, b] = [await top(said), await top(note)];
        return a.y + a.height <= b.y || b.y + b.height <= a.y;
      })
      .toBe(true);
    // the notification returns to its place once the message is gone
    await page
      .getByRole("button", { name: "Close message" })
      .filter({ visible: true })
      .first()
      .click();
    await expect.poll(async () => Math.abs((await top(note)).y - rest)).toBeLessThan(2);
  });

test("a wide table's empty message stays on a phone's screen", async ({ page }) => {
  const text = page.getByText("Nothing found");
  await text.scrollIntoViewIfNeeded();
  const box = await top(text);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
});

test("a click opens a row and its checkbox selects it", async ({ page }) => {
  const row = page.getByRole("row").filter({ hasText: "First" });
  await row.getByText("First").click();
  await expect(page.getByTestId("opened")).toHaveText("a");
  await expect(row.getByRole("checkbox")).not.toBeChecked();
  await row.getByRole("checkbox").press("Space");
  await expect(row.getByRole("checkbox")).toBeChecked();
});

test("a save that fails says so in red, and Escape asks before it drops the text", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Edit" }).click();
  const drawer = page.getByRole("dialog", { name: "Edit order" });
  await drawer.getByRole("textbox", { name: "Note" }).fill("urgent");
  await drawer.getByRole("button", { name: "Save" }).click();
  await expect(drawer.getByRole("alert")).toHaveClass(/text-danger-600/);
  expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations).toEqual(
    [],
  );
  await page.keyboard.press("Escape");
  const question = page.getByRole("dialog").or(page.getByRole("alertdialog")).last();
  await expect(question).toContainText("Discard");
  await page.keyboard.press("Escape");
  await expect(question).toHaveCount(1);
  await expect(drawer.getByRole("textbox", { name: "Note" })).toHaveValue("urgent");
});
