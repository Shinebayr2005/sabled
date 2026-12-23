import { test, expect } from "@playwright/test";
import { settled } from "./helpers";

// The examples on /integrations and the two integration blocks on /blocks:
// Sabled with React Hook Form + Zod, TanStack Query and Tailwind CSS.

test.describe("React Hook Form + Zod", () => {
  test("shows each schema error, focuses the first and submits typed values", async ({ page }) => {
    await page.goto("/integrations");
    const form = page.getByRole("form", { name: "Invite" });
    await form.getByRole("button", { name: "Send invite" }).click();
    const name = form.getByRole("textbox", { name: "Name" });
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    for (const error of [
      "Enter at least 2 characters",
      "Choose a role",
      "Pick a start date",
      "Accept the terms to continue",
    ])
      await expect(form.getByText(error)).toBeVisible();

    await name.fill("Ada");
    await expect(form.getByText("Enter at least 2 characters")).toBeHidden();
    await form.getByRole("combobox", { name: "Role" }).click();
    await page.getByRole("option", { name: "Editor" }).click();
    await expect(form.getByText("Choose a role")).toBeHidden();
    const seats = form.getByRole("spinbutton", { name: "Seats" });
    await seats.fill("80");
    await seats.blur();
    await form.getByRole("button", { name: /^Start date/ }).click();
    const calendar = page.getByRole("dialog");
    await expect(calendar).toBeVisible();
    await settled(page);
    await page.keyboard.press("Enter");
    await expect(calendar).toBeHidden();
    await form.getByRole("checkbox", { name: "I accept the terms" }).check();
    await form.getByRole("button", { name: "Send invite" }).click();
    // NumberInput clamps to max on blur, so the schema's max never fires
    await expect(page.getByRole("status")).toHaveText(
      /^Invited Ada as editor with 50 seats from \d{4}-\d{2}-\d{2}$/,
    );
    await page.getByRole("button", { name: "Invite another" }).click();
    await expect(
      page.getByRole("form", { name: "Invite" }).getByRole("textbox", { name: "Name" }),
    ).toHaveValue("");
  });
});

test.describe("TanStack Query", () => {
  test("loads options and rows, retries a failed request and rolls back a refused update", async ({
    page,
  }) => {
    await page.goto("/integrations");
    const table = page.getByRole("table", { name: "Members" });
    await expect(table.getByRole("row", { name: /Ada/ })).toBeVisible();
    await expect(table.getByRole("row", { name: /Sara/ })).toBeVisible();

    const team = page.getByRole("combobox", { name: "Team" });
    await team.click();
    await page.getByRole("option", { name: "Ops" }).click();
    const failed = page.getByRole("alert").filter({ hasText: "Could not load members" });
    await expect(failed).toBeVisible();
    await failed.getByRole("button", { name: "Retry" }).click();
    await expect(table.getByRole("row", { name: /Noor/ })).toBeVisible();

    await team.click();
    await page.getByRole("option", { name: "Engineering" }).click();
    const lin = table.getByRole("switch", { name: "Lin active" });
    const sam = table.getByRole("switch", { name: "Sam active" });
    await expect(sam).toBeChecked();
    await sam.press("Space");
    // optimistic: off at once, then back on when the server refuses
    await expect(sam).not.toBeChecked();
    await expect(page.getByText("Not saved: Locked account")).toBeVisible();
    await expect(sam).toBeChecked();
    await lin.press("Space");
    await expect(lin).not.toBeChecked();
    // the server kept it: still off after loading the team again
    await team.click();
    await page.getByRole("option", { name: "Design" }).click();
    await expect(table.getByRole("row", { name: /Ada/ })).toBeVisible();
    await team.click();
    await page.getByRole("option", { name: "Engineering" }).click();
    await expect(lin).not.toBeChecked();
    await expect(sam).toBeChecked();
  });
  test("TanStack Query switches teams inside a wrapping Tailwind layout", async ({ page }) => {
    await page.goto("/blocks");
    const button = page.getByRole("button", { name: "Switch team", exact: true });
    const row = button.locator("..");
    await expect(row).toHaveCSS("display", "flex");
    await expect(row).toHaveCSS("flex-wrap", "wrap");
    await expect(row.locator("output")).toHaveText("Design · Ada, Sara");
    await button.focus();
    await button.press("Enter");
    await expect(row.locator("output")).toHaveText("Engineering · Lin, Sam");
    await button.click();
    await expect(row.locator("output")).toHaveText("Design · Ada, Sara");
  });
});

test.describe("Blocks", () => {
  test("wizard handles server rejection and retry", async ({ page }) => {
    await page.goto("/blocks");
    const form = page.locator("form").filter({ hasText: /1\/2 Email|2\/2 Name/ });
    await form.locator("input").fill("invalid");
    await form.getByText("Next").click();
    await expect(form).toContainText("Check this field");
    await form.locator("input").fill("taken@example.com");
    await form.getByText("Next").click();
    await form.locator("input").fill("Ada");
    await form.getByText("Save").click();
    await expect(form.getByRole("alert")).toBeVisible();
    await form.getByText("Back").click();
    await form.locator("input").fill("ada@example.com");
    await form.getByText("Next").click();
    await form.getByText("Save").click();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  });
});

test.describe("Tailwind CSS", () => {
  test("props and important utilities restyle; a dark ancestor switches tokens", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/integrations");
    await page.evaluate(() => {
      document.documentElement.classList.remove("dark");
      document.documentElement.removeAttribute("data-theme");
    });
    const light = page.getByLabel("Light panel");
    const dark = page.getByLabel("Dark panel");
    const radius = await light
      .getByRole("button", { name: "Pill" })
      .evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius));
    expect(radius).toBeGreaterThan(100);
    await expect(light.getByRole("button", { name: "Brand" })).toHaveCSS(
      "background-color",
      /^(rgb\(0, 150, 105\)|oklch\(0\.596 0\.145 163)/,
    );
    await expect(light.getByText("Beta")).toHaveCSS("text-transform", "uppercase");
    const background = (panel: typeof light) =>
      panel.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await background(light)).not.toBe(await background(dark));
  });
});
