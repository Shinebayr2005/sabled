import { expect, test, type Locator, type Page } from "@playwright/test";
import { openDocs, settled } from "./helpers";

const main = (page: Page) => page.locator("main");
const slider = (page: Page, name: string) => main(page).getByRole("slider", { name, exact: true });
const now = async (thumb: Locator) => Number(await thumb.getAttribute("aria-valuenow"));
const center = async (el: Locator) => {
  const b = (await el.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

test("a vertical slider follows the pointer up and down, and lets go back at the start", async ({
  page,
}) => {
  await openDocs(page, "slider");
  const thumb = slider(page, "Bass");
  await thumb.scrollIntoViewIfNeeded();
  const track = (await thumb.locator("xpath=..").boundingBox())!;
  const from = await center(thumb);
  expect(await now(thumb)).toBe(60);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x, track.y + track.height * 0.1);
  await expect.poll(() => now(thumb)).toBeGreaterThan(87);
  await page.mouse.move(from.x, track.y + track.height * 0.9);
  await expect.poll(() => now(thumb)).toBeLessThan(13);
  await page.mouse.move(from.x, from.y);
  await expect.poll(async () => Math.abs((await now(thumb)) - 60)).toBeLessThan(2);
  await page.mouse.up();
  await expect(thumb).not.toHaveAttribute("data-dragging");
  // the thumb sits where its value is
  const value = await now(thumb);
  await expect
    .poll(async () => {
      const y = (await center(thumb)).y;
      return Math.abs((track.y + track.height - y) / track.height - value / 100);
    })
    .toBeLessThan(0.02);
  await page.keyboard.press("ArrowUp");
  await expect.poll(() => now(thumb)).toBe(value + 1);
});

test("a reversed slider has its smallest value at the top", async ({ page }) => {
  await openDocs(page, "slider");
  const thumb = slider(page, "Depth");
  await thumb.focus();
  await page.keyboard.press("Home");
  const track = (await thumb.locator("xpath=..").boundingBox())!;
  expect(Math.abs((await center(thumb)).y - track.y)).toBeLessThan(3);
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => now(thumb)).toBe(1);
});

test("a slider with restrictToMarks stops only at its marks", async ({ page }) => {
  await openDocs(page, "slider");
  const thumb = slider(page, "Storage");
  await thumb.scrollIntoViewIfNeeded();
  const track = (await thumb.locator("xpath=..").boundingBox())!;
  await page.mouse.click(track.x + track.width * 0.85, track.y + track.height / 2);
  await expect.poll(() => now(thumb)).toBe(512);
  await page.keyboard.press("ArrowLeft");
  await expect.poll(() => now(thumb)).toBe(256);
});

test("a rating takes quarters, from the left and from the right", async ({ page }) => {
  await openDocs(page, "rating");
  const rating = slider(page, "Quality");
  for (const dir of ["ltr", "rtl"]) {
    await page.evaluate((d) => (document.documentElement.dir = d), dir);
    const star = rating.locator(":scope > span").nth(1);
    await star.scrollIntoViewIfNeeded();
    // a star under the pointer grows: measure it at rest
    await page.mouse.move(0, 0);
    await settled(page);
    const b = (await star.boundingBox())!;
    const share = dir === "ltr" ? 0.6 : 0.4;
    await star.click({ position: { x: b.width * share, y: b.height / 2 } });
    await expect.poll(() => now(rating)).toBe(1.75);
    await rating.press("Home");
    await expect.poll(() => now(rating)).toBe(0);
  }
});

test("steps cut the bar in gaps, and a finished part ends in one", async ({ page }) => {
  await openDocs(page, "progress");
  const bar = main(page).getByRole("progressbar", { name: "Setup" });
  const mask = await bar
    .locator(":scope > div")
    .last()
    .evaluate((el) => {
      const css = getComputedStyle(el);
      return css.maskImage || css.webkitMaskImage;
    });
  expect(mask).toContain("repeating-linear-gradient");
});

/** The indeterminate bar's piece: its running animations and where it is. */
const run = (page: Page) =>
  main(page)
    .locator(".sb-progress-run")
    .first()
    .evaluate((el) => ({
      names: el.getAnimations().map((a) => (a as CSSAnimation).animationName),
      share: el.getBoundingClientRect().width / el.parentElement!.getBoundingClientRect().width,
    }));

test("an indeterminate bar runs, also right to left, and only fades with reduced motion", async ({
  page,
}) => {
  await openDocs(page, "progress");
  expect((await run(page)).names).toEqual(["sb-progress-run"]);
  expect((await run(page)).share).toBeCloseTo(0.4, 1);
  await page.evaluate(() => (document.documentElement.dir = "rtl"));
  await expect.poll(async () => (await run(page)).names).toEqual(["sb-progress-run-rtl"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(async () => (await run(page)).names).toEqual(["sb-progress-fade"]);
  expect((await run(page)).share).toBeCloseTo(1, 1);
  await expect(main(page).locator(".sb-progress-stripes").first()).toBeVisible();
});
