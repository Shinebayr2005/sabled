import { expect, test } from "@playwright/test";

// Chrome and Edge have no Mongolian data in Intl; Firefox and Safari do.
// The fields must read the same in all of them.
test("Mongolian dates read the same in every browser", async ({ page }) => {
  await page.goto("/components/date-picker");
  for (const [label, text] of [
    ["Огноо", /^\d{4} оны \d{1,2}-р сарын \d{1,2}$/],
    ["Цэгтэй", /^\d{4}\.\d{2}\.\d{2}$/],
    ["Ташуу зураастай", /^\d{4}\/\d{2}\/\d{2}$/],
    ["Гарагтай", /^\d{4} оны \d{1,2} сарын \d{1,2}, (Ням|Даваа|Мягмар|Лхагва|Пүрэв|Баасан|Бямба)$/],
  ] as const)
    await expect(page.getByRole("button", { name: new RegExp(`^${label} \\d`) })).toHaveText(text);

  await page.getByRole("button", { name: /^Огноо \d/ }).click();
  const dialog = page
    .getByRole("application")
    .filter({ has: page.getByRole("columnheader", { name: "Лх" }) });
  // one line, between the arrows
  await expect(dialog.getByRole("heading")).toHaveText(/^\d{4} оны \d{1,2}-р сар$/);
  await dialog.getByRole("button", { name: /сарын 15, .+ гараг/ }).click();
  await expect(page.getByRole("button", { name: /^Огноо \d/ })).toHaveText(/-р сарын 15$/);
});

test("a date can be typed, corrected and picked from the keyboard", async ({ page }) => {
  await page.goto("/components/date-picker");
  const field = page.getByRole("textbox", { name: "Төрсөн өдөр" });
  await field.click();
  await page.keyboard.type("1995 оны 3 сарын 7");
  await page.keyboard.press("Enter");
  await expect(field).toHaveValue("1995.03.07");

  await field.fill("1995.02.30");
  await page.keyboard.press("Tab");
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText(/^Огноог ингэж бичнэ үү: \d{4}\.\d{2}\.\d{2}$/)).toBeVisible();

  await field.fill("95/3/8");
  await page.keyboard.press("ArrowDown");
  const day = page.getByRole("button", { name: /1995 оны .+ сарын 8, лхагва гараг/ });
  await expect(day).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("1995.03.09");
  // the closing calendar stays visible but can't take the next key
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(field).toBeFocused();
});

test("tugriks read the same in every browser", async ({ page }) => {
  await page.goto("/components/number-formatter");
  await expect(page.getByText(/^₮\s1,250,000\.00$/)).toBeVisible();
  await expect(page.getByText(/^₮\s2\.5\sсая$/)).toBeVisible();
});
