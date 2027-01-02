import { expect, test, type Page } from "@playwright/test";
import { openDocs, settled } from "./helpers";

const table = (page: Page) => page.getByRole("table", { name: "Visits" });
const box = (page: Page) => page.getByRole("region", { name: "Visits" });

/** Row numbers in view, whether they leave a gap, and how many are drawn. */
const look = (page: Page) =>
  box(page).evaluate((el) => {
    const view = el.getBoundingClientRect();
    const head = el.querySelector("thead")!.getBoundingClientRect().bottom;
    const rows = [...el.querySelectorAll("tbody > tr[aria-rowindex]")];
    const seen = rows.filter((row) => {
      const r = row.getBoundingClientRect();
      return r.bottom > head + 1 && r.top < view.bottom - 1;
    });
    return {
      drawn: rows.length,
      first: Number(seen[0]?.getAttribute("aria-rowindex")) - 1,
      last: Number(seen[seen.length - 1]?.getAttribute("aria-rowindex")) - 1,
      covered:
        seen.length > 0 &&
        seen[0].getBoundingClientRect().top <= head + 1 &&
        seen[seen.length - 1].getBoundingClientRect().bottom >= view.bottom - 2,
    };
  });

test("100,000 rows: any place is filled, up to the last row and back", async ({ page }) => {
  await openDocs(page, "table");
  await box(page).scrollIntoViewIfNeeded();
  await expect(table(page)).toHaveAttribute("aria-rowcount", "100001");
  for (const part of [0.5, 0.9, 0.1, 1, 0]) {
    await box(page).evaluate((el, p) => (el.scrollTop = p * el.scrollHeight), part);
    await expect.poll(async () => (await look(page)).covered).toBe(true);
    const { drawn, first, last } = await look(page);
    expect(drawn).toBeLessThan(60);
    if (part === 1) expect(last).toBe(100_000);
    else expect(Math.abs(first - part * 100_000)).toBeLessThan(20);
  }
});

test("scrolling in steps moves steadily and columns keep their widths", async ({
  page,
  isMobile,
}) => {
  await openDocs(page, "table");
  await box(page).scrollIntoViewIfNeeded();
  await box(page).hover();
  const widths = () =>
    table(page).evaluate((el) =>
      [...el.querySelectorAll("th")].map((th) => Math.round(th.getBoundingClientRect().width)),
    );
  const before = await widths();
  let top = 0;
  for (let i = 0; i < 12; i++) {
    // phones have no wheel
    if (isMobile) await box(page).evaluate((el) => el.scrollBy(0, 400));
    else await page.mouse.wheel(0, 400);
    await expect.poll(() => box(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(top);
    top = await box(page).evaluate((el) => el.scrollTop);
  }
  await expect.poll(async () => (await look(page)).covered).toBe(true);
  expect(await widths()).toEqual(before);
});

test("the keyboard reaches the end, and selecting all covers rows that aren't drawn", async ({
  page,
}) => {
  await openDocs(page, "table");
  const all = table(page).getByRole("checkbox", { name: "Select all rows" });
  await all.scrollIntoViewIfNeeded();
  await all.check();
  await box(page).focus();
  await page.keyboard.press("End");
  const last = table(page).getByRole("checkbox", { name: "Select 100000", exact: true });
  await expect(last).toBeVisible({ timeout: 15_000 });
  await expect(last).toBeChecked();
  // a focused row that scrolls away leaves the focus on the table
  await last.focus();
  // Safari scrolls to what was focused in a later task, on any page: one that
  // ran after the next line would undo it. Timers run in the order they were set.
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve)));
  await box(page).evaluate((el) => (el.scrollTop = 0));
  await expect(last).toHaveCount(0);
  await expect(box(page)).toBeFocused();
});

test("rows of other heights don't move what you are looking at", async ({ page }) => {
  await openDocs(page, "table");
  await box(page).scrollIntoViewIfNeeded();
  // every third row is taller
  await page.addStyleTag({
    content: `[aria-label="Visits"] tr[aria-rowindex$="3"] td, [aria-label="Visits"] tr[aria-rowindex$="7"] td { height: 110px }`,
  });
  await box(page).evaluate((el) => (el.scrollTop = 200_000));
  await expect.poll(async () => (await look(page)).covered).toBe(true);
  await settled(page);
  // up, in steps: each moves the rows in view by exactly that much
  const off = await box(page).evaluate(async (el) => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    let worst = 0;
    for (let i = 0; i < 40; i++) {
      const head = el.querySelector("thead")!.getBoundingClientRect().bottom;
      const row = [...el.querySelectorAll("tbody > tr[aria-rowindex]")].find(
        (r) => r.getBoundingClientRect().top >= head,
      )!;
      const top = row.getBoundingClientRect().top;
      el.scrollTop -= 90;
      await frame();
      await frame();
      if (row.isConnected)
        worst = Math.max(worst, Math.abs(row.getBoundingClientRect().top - top - 90));
    }
    return worst;
  });
  expect(off).toBeLessThan(2);
});

test("scrolling right after the box is resized goes where it was sent", async ({ page }) => {
  await openDocs(page, "table");
  await box(page).scrollIntoViewIfNeeded();
  await box(page).evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect.poll(async () => (await look(page)).last).toBe(100_000);
  await settled(page);
  await box(page).evaluate(
    (el) =>
      new Promise<void>((resolve) => {
        let first = true;
        // told after the table itself, and before it has drawn the rows that are missing
        new ResizeObserver((_, observer) => {
          if (first) return void (first = false);
          observer.disconnect();
          el.scrollTop = 0;
          resolve();
        }).observe(el);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            for (
              let up: HTMLElement | null = el;
              up && up.tagName !== "MAIN";
              up = up.parentElement
            )
              up.style.maxHeight = "none";
            el.style.height = "1400px";
          }),
        );
      }),
  );
  await expect.poll(async () => (await look(page)).first).toBe(1);
  await settled(page);
  expect(await box(page).evaluate((el) => el.scrollTop)).toBe(0);
});
