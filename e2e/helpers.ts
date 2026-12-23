import { expect, type Page } from "@playwright/test";

// Some demos (Carousel, Image) show photos from picsum.photos: answer locally
// so a page's load event never waits on that service.
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

/**
 * Wait until the page's transitions and entrance animations have finished, in
 * place of a fixed timeout that a slow CI browser can outrun. Looping ones
 * (spinners, skeleton pulses) are ignored, and so are those over two seconds:
 * they are timers, like Carousel's autoplay ring, which starts again on every
 * slide. Two frames first, so a transition that starts on the next frame is
 * already running when we look. Polls rather than awaiting `finished`, which
 * never settles for an animation that is paused.
 */
export async function settled(page: Page) {
  await page.evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    await frame();
    await frame();
    const deadline = performance.now() + 5000;
    const moving = () =>
      document
        .getAnimations()
        .some(
          (a) =>
            a.playState === "running" && Number(a.effect?.getComputedTiming().endTime ?? 0) <= 2000,
        );
    while (moving() && performance.now() < deadline) await frame();
  });
}

/** Open a component's docs page, with the docs theme forced to light or dark. */
export async function openDocs(page: Page, id: string, theme: "light" | "dark" = "light") {
  await page.route("https://picsum.photos/**", (route) =>
    route.fulfill({ status: 200, contentType: "image/png", body: PIXEL }),
  );
  await page.addInitScript((t) => localStorage.setItem("sabled-docs-theme", t), theme);
  // readiness is the heading and the lazy body below, not every subresource:
  // on a cold dev server shared by three browsers the load event can lag far behind
  await page.goto(`/components/${id}`, { waitUntil: "domcontentloaded" });
  await expect(page.locator("main h1")).toBeVisible({ timeout: 20_000 });
  // the page body is lazy-loaded: wait until its components are in
  await expect(
    page.locator("main article > div:not(.animate-pulse) .sb, main article > section .sb").first(),
  ).toBeAttached({ timeout: 20_000 });
  // let the page-enter animation finish
  await settled(page);
}
