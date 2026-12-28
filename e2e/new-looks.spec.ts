import { expect, test } from "@playwright/test";
import { openDocs } from "./helpers";

test("the selected card tab covers the line and moves with the selection", async ({ page }) => {
  await openDocs(page, "tabs");
  const list = page.getByRole("tablist", { name: "card tabs" });
  await list.scrollIntoViewIfNeeded();
  const cursor = list.locator("> span[aria-hidden]");
  const sitsOn = async (name: string) => {
    const tab = (await list.getByRole("tab", { name }).boundingBox())!;
    const own = (await cursor.boundingBox())!;
    const box = (await list.boundingBox())!;
    return (
      Math.abs(own.x - tab.x) < 1 &&
      Math.abs(own.width - tab.width) < 1 &&
      Math.abs(own.y + own.height - box.y - box.height) < 1
    );
  };
  await expect.poll(() => sitsOn("Photos")).toBe(true);
  await expect(cursor).toHaveCSS("border-bottom-width", "0px");
  await expect(cursor).toHaveCSS("border-top-width", "1px");
  // there and back before the first slide has ended
  await list.getByRole("tab", { name: "Videos" }).click();
  await list.getByRole("tab", { name: "Music" }).click();
  await expect.poll(() => sitsOn("Music")).toBe(true);
  await page.keyboard.press("ArrowRight");
  await expect(list.getByRole("tab", { name: "Videos" })).toBeFocused();
  await expect.poll(() => sitsOn("Videos")).toBe(true);
});

test("a link button underlines under the pointer and shows its focus at once", async ({ page }) => {
  await openDocs(page, "button");
  const link = page
    .locator("div")
    .filter({ has: page.getByRole("heading", { name: /^Link/, level: 3 }) })
    .last()
    .getByRole("button", { name: "Primary" });
  await link.scrollIntoViewIfNeeded();
  await expect(link).toHaveCSS("text-decoration-line", "underline");
  await link.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS("outline-style", "solid");
});

test("a processing badge is still with reduced motion", async ({ page }) => {
  await openDocs(page, "badge");
  const wave = page.locator(".sb-badge-wave").first();
  await wave.scrollIntoViewIfNeeded();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(wave).toHaveCSS("animation-iteration-count", "infinite");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(wave).toBeHidden();
});
