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
    await expect(page.getByRole("button", { name: new RegExp("^" + label) })).toHaveText(text);

  await page.getByRole("button", { name: /^Огноо/ }).click();
  const dialog = page
    .getByRole("application")
    .filter({ has: page.getByRole("columnheader", { name: "Лх" }) });
  // one line, between the arrows
  await expect(dialog.getByRole("heading")).toHaveText(/^\d{4} оны \d{1,2}-р сар$/);
  await dialog.getByRole("button", { name: /сарын 15, .+ гараг/ }).click();
  await expect(page.getByRole("button", { name: /^Огноо/ })).toHaveText(/-р сарын 15$/);
});
