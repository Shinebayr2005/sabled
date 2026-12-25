import { expect, test, type Page } from "@playwright/test";

/** What sticks out of `root`, unless a scrolling or clipping ancestor inside it holds it. */
const sticksOut = (page: Page, root: string) =>
  page.evaluate((selector) => {
    const out: string[] = [];
    const SLACK = 7; // Editable's hover area is 6px wider than its text
    for (const box of document.querySelectorAll<HTMLElement>(selector)) {
      const edge = box.getBoundingClientRect();
      const wide = [...box.querySelectorAll<HTMLElement>("*")].find((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || (r.right <= edge.right + SLACK && r.left >= edge.left - SLACK))
          return false;
        for (let p = el.parentElement; p && box.contains(p); p = p.parentElement)
          if (getComputedStyle(p).overflowX !== "visible") return false;
        return getComputedStyle(el).position !== "fixed" && !el.closest("[class*=sr-only]");
      });
      const text = [...box.querySelectorAll<HTMLElement>("*")].find(
        (el) =>
          el.scrollWidth > el.clientWidth + 1 &&
          el.clientWidth > 1 &&
          !el.matches("input, textarea") &&
          getComputedStyle(el).overflowX === "visible" &&
          getComputedStyle(el).display !== "inline" &&
          el.getBoundingClientRect().left + el.scrollWidth > edge.right + SLACK,
      );
      const el = wide ?? text;
      if (el)
        out.push(
          `${box.dataset.box ?? selector}: <${el.tagName.toLowerCase()}> ${el.className} ${Math.round(el.scrollWidth)}`,
        );
    }
    return out;
  }, root);

test("long words stay inside a 300px box", async ({ page }) => {
  await page.setViewportSize({ width: 340, height: 800 });
  await page.goto("/plain.html?stress=text");
  await expect(page.locator("[data-box]").first()).toBeVisible();
  expect(await sticksOut(page, "[data-box]")).toEqual([]);
});

test("long words stay inside dialogs and messages on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/plain.html?stress=overlay");
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await sticksOut(page, "[role=dialog]")).toEqual([]);

  await page.goto("/plain.html?stress=text");
  await page.getByRole("button", { name: "message", exact: true }).click();
  const box = (await page.getByRole("alert").last().boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  await page.getByRole("button", { name: "confirm", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect
    .poll(async () => {
      const b = (await dialog.boundingBox())!;
      return b.x >= 0 && b.x + b.width <= 320;
    })
    .toBe(true);
  expect(await sticksOut(page, "[role=dialog]")).toEqual([]);
});

test("lists of 10,000 options open, search and close", async ({ page }) => {
  await page.goto("/plain.html?stress=many");
  for (const name of ["Plain", "Searchable", "Combo"]) {
    const field = page.getByRole("combobox", { name });
    await field.click();
    await expect(page.getByRole("option").first()).toBeVisible();
    // only the first rows are drawn; the rest come with scrolling and the keyboard
    const rows = page.getByRole("option");
    expect(await rows.count()).toBeLessThan(500);
    const before = await rows.count();
    await rows.last().scrollIntoViewIfNeeded();
    await expect.poll(() => rows.count()).toBeGreaterThan(before);
    await page.keyboard.press("ArrowUp");
    await expect(page.locator("[role=option][data-active]")).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toHaveCount(0);
  }
});

test("the keyboard's option stays in view", async ({ page }) => {
  await page.goto("/plain.html?stress=many");
  for (const name of ["Plain", "Combo"]) {
    await page.getByRole("combobox", { name }).click();
    const active = page.locator("[role=option][data-active]");
    for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowDown");
    await expect(active).toBeInViewport({ ratio: 0.9 });
    const y = await page.evaluate(() => scrollY);
    for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowUp");
    await expect(active).toBeInViewport({ ratio: 0.9 });
    expect(await page.evaluate(() => scrollY)).toBe(y);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toHaveCount(0);
  }
});
