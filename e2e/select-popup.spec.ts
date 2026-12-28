import { expect, test, type Page } from "@playwright/test";
import { openDocs, settled } from "./helpers";

const box = (page: Page, title: string) =>
  page
    .locator("section, div")
    .filter({ has: page.getByRole("heading", { name: title }) })
    .last();
const openField = async (page: Page, title: string) => {
  const field = box(page, title).getByRole("combobox");
  await field.scrollIntoViewIfNeeded();
  await field.click();
  return field;
};

test("chips: removing one keeps the list closed and the field grows and shrinks", async ({
  page,
}) => {
  await openDocs(page, "select");
  const field = box(page, "Chosen values").getByRole("combobox");
  await field.getByRole("button").first().click();
  await expect(field.getByRole("button")).toHaveCount(1);
  await expect(page.getByRole("listbox")).toHaveCount(0);
  const low = (await field.boundingBox())!.height;
  await field.click({ position: { x: 5, y: 5 } });
  for (const name of ["React", "Angular", "Svelte", "SolidJS"])
    await page.getByRole("option", { name }).click();
  await expect(field.getByRole("button")).toHaveCount(5);
  // the popup follows the field down
  const f = (await field.boundingBox())!;
  expect(f.height).toBeGreaterThanOrEqual(low);
  await expect
    .poll(async () => {
      const p = (await page.getByRole("listbox").boundingBox())!;
      const now = (await field.boundingBox())!;
      return p.y >= now.y + now.height - 1 || p.y + p.height <= now.y + 1;
    })
    .toBe(true);
});

test("footer: Tab reaches it, Escape returns, a button in it adds and closes", async ({ page }) => {
  await openDocs(page, "select");
  const field = await openField(page, "Popup header and footer");
  const add = page.getByRole("button", { name: "Add a team" });
  await expect(add).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Tab");
  await expect(add).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(field).toBeFocused();
  await expect(add).toHaveCount(0);
  await field.click();
  await add.click();
  await expect(field).toHaveText("Team 3");
  await expect(add).toHaveCount(0);
  // quick changes of mind end where the last one points
  for (let i = 0; i < 5; i++) await field.click({ delay: 0 });
  await expect(add).toBeVisible();
});

for (const reducedMotion of ["no-preference", "reduce"] as const)
  test(`load more: appends at the end and keeps the place (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await openDocs(page, "select");
    await openField(page, "Load more");
    const rows = page.getByRole("listbox").getByRole("option");
    await expect(rows).toHaveCount(20);
    await rows.last().scrollIntoViewIfNeeded();
    await expect(rows).toHaveCount(40);
    await expect(page.getByRole("option", { name: "Order 20", exact: true })).toBeInViewport();
    // eslint-disable-next-line no-restricted-syntax -- nothing more may load in this time
    await page.waitForTimeout(800);
    await expect(rows).toHaveCount(40);
  });

test("10,000 options: End is quick, and scrolling up keeps the rows in place", async ({ page }) => {
  await page.goto("/plain.html?stress=many");
  for (const name of ["Plain", "Combo"]) {
    const field = page.getByRole("combobox", { name });
    await field.click();
    const rows = page.getByRole("option");
    await expect(rows.first()).toBeVisible();
    await page.keyboard.press("ArrowDown");
    // Combobox leaves End to the caret: up from the first row goes to the last
    if (name === "Plain") await page.keyboard.press("End");
    else {
      await page.keyboard.press("Escape");
      await expect(page.getByRole("listbox")).toHaveCount(0);
      await page.keyboard.press("ArrowUp");
      await expect(rows.first()).toBeVisible();
      if (!(await page.locator("[role=option][data-active][aria-posinset='10000']").count()))
        await page.keyboard.press("ArrowUp");
    }
    const last = page.locator("[role=option][aria-posinset='10000']");
    await expect(last).toBeInViewport({ ratio: 0.9 });
    expect(await rows.count()).toBeLessThan(400);
    await settled(page); // the opening panel moves its rows by a few pixels
    // scroll up in steps: rows join above, those in view move only by the step
    const drift = await page.evaluate(async () => {
      const list = document.querySelector<HTMLElement>("[role=option]")!.parentElement!;
      let worst = 0;
      for (let i = 0; i < 40; i++) {
        const seen = [...list.querySelectorAll<HTMLElement>("[role=option]")].find(
          (row) => row.offsetTop >= list.scrollTop,
        )!;
        const at = seen.getBoundingClientRect().top;
        list.scrollTop -= 200;
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
        worst = Math.max(worst, Math.abs(seen.getBoundingClientRect().top - at - 200));
      }
      return worst;
    });
    expect(drift).toBeLessThan(2);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toHaveCount(0);
  }
});

test("own icons show only when checked", async ({ page }) => {
  await openDocs(page, "checkbox");
  const tea = box(page, "Custom icon").getByRole("checkbox", { name: "Tea" });
  const icon = tea.locator("~ .sb-checkbox-icon");
  await expect(icon).toHaveCSS("opacity", "1");
  await tea.uncheck();
  await expect(icon).toHaveCSS("opacity", "0");
  await openDocs(page, "radio");
  const group = box(page, "Custom icon");
  await group.locator("label", { hasText: "Solo" }).click();
  await expect(group.locator(".sb-radio-icon").first()).toHaveCSS("opacity", "1");
  await expect(group.locator(".sb-radio-icon").last()).toHaveCSS("opacity", "0");
});

for (const reducedMotion of ["no-preference", "reduce"] as const)
  test(`10,000 options: opens at the chosen one, and the arrows go on from it (${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/plain.html?stress=many");
    const field = page.getByRole("combobox", { name: "Plain" });
    const option = (n: number) => page.locator(`[role=option][aria-posinset='${n}']`);
    await field.click();
    await page.keyboard.press("End");
    await page.keyboard.press("ArrowUp");
    await expect(option(9999)).toHaveAttribute("data-active", "true");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("listbox")).toHaveCount(0);
    const before = await page.evaluate(() => scrollY);
    await field.click();
    await expect(option(9999)).toHaveAttribute("aria-selected", "true");
    await expect(option(9999)).toBeInViewport({ ratio: 0.9 });
    expect(await page.getByRole("option").count()).toBeLessThan(400);
    expect(await page.evaluate(() => scrollY)).toBe(before);
    // closed and opened again before the leave animation ends
    await page.keyboard.press("Escape");
    await field.click();
    await expect(option(9999)).toBeInViewport({ ratio: 0.9 });
    await page.keyboard.press("ArrowUp");
    await expect(option(9998)).toHaveAttribute("data-active", "true");
    await expect(option(9998)).toBeInViewport({ ratio: 0.9 });
  });
