import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("blocks use local data, filter, and save changes", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto("/blocks");
  await page.getByLabel("Search customers").fill("Altai");
  await expect(page.getByRole("cell", { name: "Altai", exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Orkhon", exact: true })).toHaveCount(0);
  await page.getByLabel("Email", { exact: true }).fill("user@example.com");
  await page.getByLabel("Password", { exact: true }).fill("demo-example");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByText("Demo complete. No data sent.", { exact: true })).toBeVisible();
  await page.getByText("Weekly summary", { exact: true }).click();
  const save = page.getByRole("button", { name: "Save", exact: true });
  await save.click();
  await expect(save).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
test("landing fits small screens in both languages", async ({ page }) => {
  for (const lang of ["en", "mn"]) {
    await page.goto(lang === "mn" ? "/mn" : "/");
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await page.locator("footer").waitFor();
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 820 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    }
  }
});
test("theme picker updates the preview and both downloads on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/theming");
  await expect(page.locator('input[type="color"]')).toHaveCount(0);
  for (const name of ["Primary", "Secondary", "Success", "Warning", "Danger"]) {
    const trigger = page.getByRole("combobox", { name });
    await trigger.click();
    const picker = page.getByRole("dialog", { name: "Choose colour" });
    await expect(picker).toBeVisible();
    await picker.getByLabel("Hex colour").fill("#2672c9");
    await expect(page.getByTestId("theme-preview")).toHaveCSS(
      "--color-" + name.toLowerCase(),
      "#2672c9",
    );
    await page.keyboard.press("Escape");
    await expect(picker).toBeHidden();
  }
  for (const format of ["json", "ts"]) {
    const url = await page.locator(`a[download="sabled-theme.${format}"]`).getAttribute("href");
    expect(decodeURIComponent(url!).match(/#2672c9/g)).toHaveLength(5);
  }
});
test("theme export tracks edits and reset", async ({ page }) => {
  await page.goto("/theming");
  const json = page.locator("a[download='sabled-theme.json']");
  const original = await json.getAttribute("href");
  await page.getByRole("button", { name: "Forest", exact: true }).click();
  await expect(json).not.toHaveAttribute("href", original!);
  await page.getByRole("button", { name: "Reset theme" }).click();
  await expect(json).toHaveAttribute("href", original!);
});
test("responsive sandbox updates code and resets", async ({ page }) => {
  await page.goto("/components/checkbox-card");
  const preview = page.locator("main .preview-canvas").first();
  await page.getByRole("switch", { name: "320 px" }).press("Space");
  await page.getByRole("switch", { name: "RTL" }).press("Space");
  await expect(preview.locator('[dir="rtl"]').first()).toBeVisible();
  await expect(page.locator("main pre").first()).toContainText("maxWidth: 320");
  await page.getByRole("button", { name: "Reset", exact: true }).first().click();
  await expect(page.getByLabel("RTL")).not.toBeChecked();
});
test("API metadata covers public components, hooks and imperative calls", async ({ request }) => {
  const api = await (await request.get("/sabled-api.json")).json();
  for (const name of api.exports.filter((key: string) => /^[A-Z]/.test(key)))
    expect(api.props[name]).toBeDefined();
  for (const name of ["confirm(", "message.success(", "useDisclosure("])
    expect(api.signatures.join("\n")).toContain(name);
  expect(api.examples.length).toBeGreaterThanOrEqual(140);
});
for (const theme of ["light", "dark"]) {
  test("DataTable and blocks are accessible in " + theme, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("sabled-docs-theme", t), theme);
    for (const path of ["/components/data-table", "/blocks"]) {
      await page.goto(path);
      await page.getByRole("cell", { name: "Orkhon", exact: true }).waitFor();
      const result = await new AxeBuilder({ page }).include("main").analyze();
      expect(
        result.violations.map((v) => v.id + ": " + v.nodes.map((n) => n.target.join(" "))),
      ).toEqual([]);
    }
  });
}

test("playground inputs, switch and chips update the snippet and reset", async ({ page }) => {
  await page.goto("/components/button");
  const panel = page.locator("main form").first();
  const code = page.locator("main pre").first();
  await panel.getByRole("textbox", { name: "children" }).fill("Publish");
  await expect(code).toContainText("Publish");
  await panel.getByRole("switch", { name: "loading" }).press("Space");
  await expect(code).toContainText("loading");
  await panel.getByRole("group", { name: "color" }).getByRole("button", { name: "danger" }).click();
  await expect(code).toContainText('color="danger"');
  await panel.getByRole("button", { name: "Reset" }).click();
  await expect(code).not.toContainText("Publish");
  await expect(panel.getByRole("switch", { name: "loading" })).not.toBeChecked();
});

test("playground controls sit beside the preview and stack on mobile", async ({ page }) => {
  for (const id of ["bar-list", "donut-chart", "checkbox-card", "button"]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/components/" + id);
    const controls = page.getByRole("form", { name: "Playground controls" }).first();
    await expect(controls).toBeVisible();
    const preview = page.locator("main .preview-canvas").first();
    const box = await preview.boundingBox();
    expect((await controls.boundingBox())!.x).toBeGreaterThanOrEqual(box!.x + box!.width - 1);
    await page.setViewportSize({ width: 390, height: 844 });
    const mobile = await preview.boundingBox();
    expect((await controls.boundingBox())!.y).toBeGreaterThanOrEqual(
      mobile!.y + mobile!.height - 1,
    );
  }
});

test("layout switches preserve the public prop types", async ({ page }) => {
  for (const [id, vertical, expected] of [
    ["flex", false, "vertical"],
    ["stack", true, 'direction="horizontal"'],
    ["space", false, 'direction="vertical"'],
    ["divider", false, 'orientation="vertical"'],
  ] as const) {
    await page.goto("/components/" + id);
    const controls = page.getByRole("form", { name: "Playground controls" }).first();
    await expect(controls.getByRole("combobox")).toHaveCount(0);
    const toggle = controls.getByRole("switch", { name: "vertical", exact: true });
    await expect(toggle).toBeChecked({ checked: vertical });
    await toggle.press("Space");
    await expect(page.locator("main pre").first()).toContainText(expected);
    await controls.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(toggle).toBeChecked({ checked: vertical });
  }
});

test("language links preserve section and localized navigation", async ({ page }) => {
  await page.goto("/components/button?demo=1#variants");
  await page.getByRole("link", { name: /Монгол хэл рүү/ }).click();
  await expect(page).toHaveURL(/\/mn\/components\/button\?demo=1#variants$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "mn");
  await page.locator('a[href="/mn/components/input"]:visible').first().click();
  await expect(page).toHaveURL(/\/mn\/components\/input$/);
  await page.getByRole("link", { name: /Switch to English/ }).click();
  await expect(page).toHaveURL(/\/components\/input$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
