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
    await expect(page.getByRole("status").filter({ hasText: "Invited" })).toHaveText(
      /^Invited Ada as editor with 50 seats from \d{4}-\d{2}-\d{2}$/,
    );
    await page.getByRole("button", { name: "Invite another" }).click();
    await expect(
      page.getByRole("form", { name: "Invite" }).getByRole("textbox", { name: "Name" }),
    ).toHaveValue("");
  });

  test("Upload is a form value: missing, running and failed files block the submit", async ({
    page,
  }) => {
    await page.goto("/integrations");
    const form = page.getByRole("form", { name: "Report" });
    const send = form.getByRole("button", { name: "Send report" });
    const file = (name: string) => ({ name, mimeType: "text/plain", buffer: Buffer.from("x") });
    await form.getByRole("textbox", { name: "Title" }).fill("Q4");
    await send.click();
    await expect(form.getByRole("alert")).toHaveText("Attach at least one file");
    await form.locator("input[type=file]").setInputFiles(file("fail.txt"));
    await expect(form.getByText("Server refused the file", { exact: true })).toBeVisible();
    await send.click();
    await expect(form.getByRole("alert")).toHaveText("Remove or retry the failed file");
    await form.getByRole("button", { name: /Remove fail\.txt/ }).click();
    await form.locator("input[type=file]").setInputFiles(file("notes.txt"));
    await expect(form.getByRole("alert")).toHaveCount(0);
    await send.click();
    await expect(form.getByRole("status").filter({ hasText: "Sent" })).toHaveText(
      "Sent Q4 with notes.txt",
    );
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
  test("DataTable pages, sorts and searches on the server and reuses cached pages", async ({
    page,
  }) => {
    await page.goto("/integrations");
    const table = page.getByRole("table", { name: "Orders" });
    const requests = page.getByLabel("Server requests");
    await expect(table.getByRole("cell", { name: "Ada 1", exact: true })).toBeVisible();
    const pages = page.locator(".sb-data-table").getByRole("navigation");
    await pages.getByRole("button", { name: /\b2$/ }).click();
    await expect(table.getByRole("cell", { name: "Farah 6", exact: true })).toBeVisible();
    const seen = await requests.textContent();
    await pages.getByRole("button", { name: /\b1$/ }).click();
    await expect(table.getByRole("cell", { name: "Ada 1", exact: true })).toBeVisible();
    await expect(requests).toHaveText(seen!);
    await table.getByRole("button", { name: "Total" }).click();
    await expect(table.getByRole("row").nth(1)).toContainText("10");
    await page.locator(".sb-data-table").getByRole("textbox", { name: "Search" }).fill("dulma");
    await expect(table.getByRole("row")).toHaveCount(5);
    await expect(table.getByRole("cell", { name: "Dulma 4", exact: true })).toBeVisible();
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
  test("plain utilities restyle, hover included; a dark ancestor switches tokens", async ({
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
    // our hover:bg-primary/90 is gone too, so the app's hover colour shows
    if (await page.evaluate(() => matchMedia("(hover: hover)").matches)) {
      await light.getByRole("button", { name: "Brand" }).hover();
      await expect(light.getByRole("button", { name: "Brand" })).toHaveCSS(
        "background-color",
        /^(rgb\(0, 122, 85\)|oklch\(0\.508 0\.118 165)/,
      );
    }
    await expect(light.getByText("Beta")).toHaveCSS("text-transform", "uppercase");
    const background = (panel: typeof light) =>
      panel.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await background(light)).not.toBe(await background(dark));
  });
});
