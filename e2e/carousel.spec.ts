import { expect, test, type Locator, type Page } from "@playwright/test";
import { openDocs } from "./helpers";

// The slide effect scrolls natively (scroll snap, smooth scrolling, scrollend),
// which jsdom can't lay out, so the moving parts are checked here.

const carousel = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const track = (c: Locator) => c.locator(".sb-carousel-track");
const current = (c: Locator) => c.locator("[data-slide][data-current]").getAttribute("aria-label");
const scrollPos = (c: Locator, axis: "scrollLeft" | "scrollTop" = "scrollLeft") =>
  track(c).evaluate((el, a) => Math.abs(el[a as "scrollLeft"]), axis);

/** The current slide sits at the track's start once a glide settles. */
async function settled(c: Locator, label: string) {
  await expect.poll(() => current(c)).toBe(label);
  await expect
    .poll(() =>
      track(c).evaluate((t) => {
        const s = t.querySelector<HTMLElement>("[data-slide][data-current]")!;
        const pad = parseFloat(getComputedStyle(t).paddingLeft || "0");
        return Math.round(
          Math.abs(s.getBoundingClientRect().left - t.getBoundingClientRect().left - pad),
        );
      }),
    )
    .toBeLessThanOrEqual(2);
}

test.beforeEach(async ({ page }) => {
  // the carousel page is among the first opened in a three-browser run, while the
  // dev server is still cold: leave room for openDocs to wait it out
  test.setTimeout(60_000);
  await openDocs(page, "carousel");
});

test("arrows, dots and keys glide to a slide and keep it at rest", async ({ page }) => {
  const c = carousel(page, "Landscapes");
  await c.scrollIntoViewIfNeeded();
  const prev = c.getByRole("button", { name: "Previous slide" });
  const next = c.getByRole("button", { name: "Next slide" });
  const count = await c.locator("[data-slide]").count();
  await expect(prev).toBeDisabled();
  expect(await current(c)).toBe("1 of " + count);

  await next.click();
  await settled(c, "2 of " + count);
  expect(await scrollPos(c)).toBeGreaterThan(0);
  await expect(prev).toBeEnabled();
  await expect(c.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute(
    "aria-current",
    "true",
  );

  await c.getByRole("button", { name: "Go to slide 3" }).click();
  await settled(c, "3 of " + count);

  await track(c).focus();
  await page.keyboard.press("End");
  await settled(c, count + " of " + count);
  await expect(next).toBeDisabled();
  await page.keyboard.press("ArrowLeft");
  await settled(c, count - 1 + " of " + count);
  await page.keyboard.press("Home");
  await settled(c, "1 of " + count);
  // settled() allows 2px, and Firefox's smooth scroll can still be finishing
  // its last pixel then: wait for the rest position instead of reading once
  await expect.poll(() => scrollPos(c)).toBeLessThanOrEqual(1);
});

/**
 * Send the track a scrollend halfway through its next glide, as a glide that
 * just ended does. Set before the key press: a slow machine may only get to the
 * page again when the glide is over.
 */
const lateScrollEnd = (c: Locator, andThen?: "jump to 3") =>
  track(c).evaluate((t, then) => {
    const from = t.scrollLeft;
    const step = t.querySelector<HTMLElement>("[data-slide]")!.offsetWidth;
    const halfway = () => {
      if (Math.abs(t.scrollLeft - from) < step / 2) return;
      t.removeEventListener("scroll", halfway);
      t.dispatchEvent(new Event("scrollend"));
      if (then) {
        const third = t.querySelectorAll<HTMLElement>("[data-slide]")[2];
        const by = third.getBoundingClientRect().left - t.getBoundingClientRect().left;
        t.scrollTo({ left: t.scrollLeft + by, behavior: "instant" });
      }
    };
    t.addEventListener("scroll", halfway);
  }, andThen);

test("the end of an earlier glide doesn't stop the next one on the way", async ({ page }) => {
  const c = carousel(page, "Landscapes");
  await c.scrollIntoViewIfNeeded();
  const count = await c.locator("[data-slide]").count();
  await track(c).focus();
  for (const [key, label] of [
    ["End", `${count} of ${count}`],
    ["Home", `1 of ${count}`],
  ]) {
    await lateScrollEnd(c);
    await page.keyboard.press(key);
    await settled(c, label);
  }
});

test("a glide the user takes over ends where they leave it", async ({ page }) => {
  const c = carousel(page, "Landscapes");
  await c.scrollIntoViewIfNeeded();
  const count = await c.locator("[data-slide]").count();
  await track(c).focus();
  await lateScrollEnd(c, "jump to 3");
  await page.keyboard.press("End");
  await settled(c, `3 of ${count}`);
});

test("a quick scroll over several slides is never pulled back to one it passed", async ({
  page,
}) => {
  const c = carousel(page, "Landscapes");
  await c.scrollIntoViewIfNeeded();
  const count = await c.locator("[data-slide]").count();
  // reach the fourth slide in the moment after React drew the third as current
  // and before its effects ran, which a busy page makes likely
  await track(c).evaluate((t) => {
    const slides = t.querySelectorAll<HTMLElement>("[data-slide]");
    const show = (i: number) => {
      const by = slides[i].getBoundingClientRect().left - t.getBoundingClientRect().left;
      t.scrollTo({ left: t.scrollLeft + by, behavior: "instant" });
    };
    const seen = new MutationObserver(() => {
      if (!slides[2].hasAttribute("data-current")) return;
      seen.disconnect();
      show(3);
      t.dispatchEvent(new Event("scrollend"));
    });
    seen.observe(t, { attributes: true, subtree: true, attributeFilter: ["data-current"] });
    show(2);
  });
  await settled(c, `4 of ${count}`);
  // a pull back would start on the next frames and glide for a while
  const places = await track(c).evaluate(async (t) => {
    const seen: number[] = [];
    for (const from = performance.now(); performance.now() - from < 1000;) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      seen.push(t.scrollLeft);
    }
    return Math.max(...seen) - Math.min(...seen);
  });
  expect(places).toBeLessThanOrEqual(1);
  await settled(c, `4 of ${count}`);
});

test("a track that comes back before React draws where it was keeps its own slide", async ({
  page,
}) => {
  const c = carousel(page, "Landscapes");
  await c.scrollIntoViewIfNeeded();
  const count = await c.locator("[data-slide]").count();
  // a busy page sees both stops before React draws the first, and nothing after:
  // the browser's own events are held back, as they would put it right again
  await track(c).evaluate(async (t) => {
    for (const type of ["scroll", "scrollend"])
      window.addEventListener(type, (e) => e.isTrusted && e.stopImmediatePropagation(), true);
    const second = t.querySelectorAll<HTMLElement>("[data-slide]")[1];
    for (const left of [second.offsetLeft, 0]) {
      t.scrollTo({ left, behavior: "instant" });
      t.dispatchEvent(new Event("scrollend"));
    }
    // React has drawn by the second frame
    for (let i = 0; i < 2; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
  });
  await settled(c, `1 of ${count}`);
  expect(await scrollPos(c)).toBeLessThanOrEqual(1);
});

test("scrolling the track by hand moves the index and the dots", async ({ page }) => {
  const c = carousel(page, "Landscapes");
  await c.scrollIntoViewIfNeeded();
  const count = await c.locator("[data-slide]").count();
  await track(c).evaluate((t) => {
    const third = t.querySelectorAll<HTMLElement>("[data-slide]")[2];
    t.scrollBy({ left: third.getBoundingClientRect().left - t.getBoundingClientRect().left });
  });
  await settled(c, "3 of " + count);
  await expect(c.getByRole("button", { name: "Go to slide 3" })).toHaveAttribute(
    "aria-current",
    "true",
  );
});

test("a mouse drag pages to the next slide and snaps back into place", async ({ page }) => {
  const c = carousel(page, "Landscapes");
  await c.scrollIntoViewIfNeeded();
  const count = await c.locator("[data-slide]").count();
  const box = (await track(c).boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.8, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(box.x + box.width * (0.8 - i * 0.07), y);
  await page.mouse.up();
  await settled(c, "2 of " + count);
});

test("looping glides on past the last slide instead of rewinding", async ({ page }) => {
  const c = carousel(page, "Coverflow");
  await c.scrollIntoViewIfNeeded();
  const count = await c.locator("[data-slide]").count();
  const next = c.getByRole("button", { name: "Next slide" });
  // stacked effects keep a single current slide and no copies
  expect(await c.locator("[data-clone]").count()).toBe(0);
  for (let i = 0; i < count; i++) await next.click();
  await expect.poll(() => current(c)).toBe("1 of " + count);
  await expect(next).toBeEnabled();
  await c.getByRole("button", { name: "Previous slide" }).click();
  await expect.poll(() => current(c)).toBe(count + " of " + count);
});

test("a looping slide track wraps through its copies onto the real first slide", async ({
  page,
}) => {
  const c = carousel(page, "Highlights");
  await c.scrollIntoViewIfNeeded();
  await c.getByRole("button", { name: "Pause slides" }).click();
  const count = await c.locator("[data-slide]").count();
  expect(await c.locator("[data-clone]").count()).toBeGreaterThan(0);
  await track(c).focus();
  await page.keyboard.press("End");
  await settled(c, count + " of " + count);
  await c.getByRole("button", { name: "Next slide" }).click();
  await settled(c, "1 of " + count);
  // at rest on the real slide, not on a copy
  const onCopy = await track(c).evaluate((t) => {
    const r = t.getBoundingClientRect();
    return [...t.querySelectorAll<HTMLElement>("[data-clone]")].some(
      (el) =>
        Math.abs(
          el.getBoundingClientRect().left -
            r.left -
            parseFloat(getComputedStyle(t).paddingLeft || "0"),
        ) < 2,
    );
  });
  expect(onCopy).toBe(false);
  await c.getByRole("button", { name: "Previous slide" }).click();
  await settled(c, count + " of " + count);
});

test("fade and cards effects show one slide and hide the rest from assistive tech", async ({
  page,
}) => {
  for (const name of ["Fade", "Cards"]) {
    const c = carousel(page, name);
    await c.scrollIntoViewIfNeeded();
    await expect(c).toHaveAttribute("data-effect", name.toLowerCase());
    const count = await c.locator("[data-slide]").count();
    await expect(c.locator("[data-slide]:not([aria-hidden])")).toHaveCount(1);
    await c.getByRole("button", { name: "Next slide" }).click();
    await expect.poll(() => current(c)).toBe("2 of " + count);
    await expect(c.locator('[data-slide][aria-hidden="true"]')).toHaveCount(count - 1);
  }
  // cards show "n / total"
  await expect(carousel(page, "Cards")).toContainText("2 / ");
});

test("fraction and progress pagination follow the index", async ({ page }) => {
  const fraction = carousel(page, "Fraction");
  await fraction.scrollIntoViewIfNeeded();
  const total = await fraction.locator("[data-slide]").count();
  await expect(fraction).toContainText("1 / " + total);
  await fraction.hover();
  await fraction.getByRole("button", { name: "Next slide" }).click();
  await expect(fraction).toContainText("2 / " + total);

  const progress = carousel(page, "Progress");
  await progress.scrollIntoViewIfNeeded();
  const bar = progress.getByRole("progressbar", { name: "Slide" });
  await expect(bar).toHaveAttribute("aria-valuenow", "1");
  await progress.hover();
  await progress.getByRole("button", { name: "Next slide" }).click();
  await expect(bar).toHaveAttribute("aria-valuenow", "2");
});

test("arrows='hover' stays hidden until the pointer or focus arrives", async ({ page }) => {
  const c = carousel(page, "Dynamic");
  await c.scrollIntoViewIfNeeded();
  const next = c.getByRole("button", { name: "Next slide" });
  await page.mouse.move(0, 0);
  await expect.poll(() => next.evaluate((b) => getComputedStyle(b).opacity)).toBe("0");
  await c.hover();
  await expect.poll(() => next.evaluate((b) => getComputedStyle(b).opacity)).toBe("1");
});

test("vertical carousels move with up and down keys", async ({ page }) => {
  const c = carousel(page, "Stories");
  await c.scrollIntoViewIfNeeded();
  const total = await c.locator("[data-slide]").count();
  await track(c).focus();
  await page.keyboard.press("ArrowDown");
  await expect(c).toContainText("2 / " + total);
  await expect.poll(() => scrollPos(c, "scrollTop")).toBeGreaterThan(0);
  await page.keyboard.press("ArrowRight"); // the other axis does nothing
  await page.keyboard.press("ArrowUp");
  await expect(c).toContainText("1 / " + total);
});

test("autoplay advances, pauses on request and hands control back", async ({ page }) => {
  const c = carousel(page, "Highlights");
  await c.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0); // hovering pauses autoplay
  const bar = c.getByRole("progressbar", { name: "Slide" });
  await expect(track(c)).toHaveAttribute("aria-live", "off");
  await expect(bar).toHaveAttribute("aria-valuenow", "2", { timeout: 6000 });
  await c.getByRole("button", { name: "Pause slides" }).click();
  await page.mouse.move(0, 0);
  const at = await bar.getAttribute("aria-valuenow");
  await expect(c.getByRole("button", { name: "Play slides" })).toBeVisible();
  await expect(track(c)).toHaveAttribute("aria-live", "polite");
  // longer than the autoplay interval: proves no slide change, so a fixed wait
  // eslint-disable-next-line no-restricted-syntax -- autoplay must not have moved in this time
  await page.waitForTimeout(4000);
  await expect(bar).toHaveAttribute("aria-valuenow", at!);
});

test("with reduced motion a step lands at once, without a smooth glide", async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await openDocs(page, "carousel");
  const c = carousel(page, "Landscapes");
  await c.scrollIntoViewIfNeeded();
  const count = await c.locator("[data-slide]").count();
  const before = await scrollPos(c);
  await c.getByRole("button", { name: "Next slide" }).click();
  // read in the same frame as the click: no smooth scroll in between
  expect(await scrollPos(c)).toBeGreaterThan(before);
  await settled(c, "2 of " + count);
  await page.close();
});
