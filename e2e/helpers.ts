import { expect, type Page } from "@playwright/test";

// Some demos (Carousel, Image) show photos from picsum.photos: answer locally
// so a page's load event never waits on that service.
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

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
  await page.waitForTimeout(400);
}
