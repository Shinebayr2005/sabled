import { expect, type Page } from "@playwright/test";

// Some demos (Carousel, Image) show photos from picsum.photos: answer locally
// so a page's load event never waits on that service.
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

/**
 * Wait until finite animations and transitions on the page have finished, in
 * place of a fixed timeout that a slow CI browser can outrun. Looping ones
 * (spinners, skeleton pulses) are ignored. Two frames first, so a transition
 * that starts on the next frame is already running when we look.
 */
export async function settled(page: Page) {
  await page.evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    await frame();
    await frame();
    for (let i = 0; i < 20; i++) {
      const running = document
        .getAnimations()
        .filter(
          (a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity,
        );
      if (!running.length) return;
      await Promise.all(running.map((a) => a.finished.catch(() => undefined)));
      await frame();
    }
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
