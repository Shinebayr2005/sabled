import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "./axe";
import { openDocs, settled } from "./helpers";

const button = (page: Page, name: string) =>
  page.locator("main").getByRole("button", { name, exact: true });
const width = async (page: Page, name: string) =>
  Math.round((await page.getByRole("dialog", { name }).boundingBox())!.width);

test("a drawer is resized by its edge and by the keyboard, and keeps its size", async ({
  page,
  isMobile,
}) => {
  await openDocs(page, "drawer");
  const opener = button(page, "Open details");
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Order B24" });
  await expect(dialog).toBeVisible();
  await settled(page);
  const handle = dialog.getByRole("separator", { name: "Resize" });
  await expect(handle).not.toBeFocused();
  const before = await width(page, "Order B24");
  expect(await handle.getAttribute("aria-valuenow")).toBe(String(before));

  const b = (await handle.boundingBox())!;
  const x = b.x + b.width / 2;
  const y = b.y + b.height / 2;
  // a phone's drawer already fills the room it may take, so there it is made smaller
  const by = isMobile ? 40 : -120;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + by / 2, y);
  await page.mouse.move(x + by, y);
  // follows the pointer without a transition behind it
  await expect.poll(() => width(page, "Order B24")).toBe(before - by);
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await expect(handle).not.toHaveAttribute("data-dragging");

  await handle.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => width(page, "Order B24")).toBe(before - by - 10);
  await page.keyboard.press("Home");
  await expect.poll(() => width(page, "Order B24")).toBe(280);
  await expect(handle).toHaveAttribute("aria-valuenow", "280");
  const axe = await new AxeBuilder({ page }).include("[role=dialog]").analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.click();
  await settled(page);
  expect(await width(page, "Order B24")).toBe(280);
});

for (const [id, opener, title, label] of [
  ["drawer", "Write a note", "Note", "Draft"],
  ["modal", "Write feedback", "Feedback", "Message"],
  ["popover", "Note", "Quick note", "Note"],
] as const)
  test(`${id} with keepMounted keeps the text and returns the focus`, async ({ page }) => {
    await openDocs(page, id);
    const dialog = page.getByRole("dialog", { name: title });
    // there from the start, seen by nobody
    await expect(dialog).toHaveCount(0);
    await button(page, opener).click();
    await expect(dialog).toBeVisible();
    await settled(page);
    const input = dialog.getByLabel(label, { exact: true });
    await input.fill("hello");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(button(page, opener)).toBeFocused();
    if (id !== "popover") await expect(page.getByText("Motion ended: closed")).toBeVisible();
    await button(page, opener).click();
    await expect(input).toBeVisible();
    await expect(input).toHaveValue("hello");
    if (id !== "popover") await expect(page.getByText("Motion ended: open")).toBeVisible();
    // turned around halfway: it ends where the last press left it
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

test("a kept tooltip shows in place, and at once with reduced motion", async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await openDocs(page, "tooltip");
  const trigger = button(page, "Preview");
  const tip = page.getByRole("tooltip").filter({ hasText: "Already in the page" });
  await expect(tip).toHaveCount(0);
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  await expect(tip).toBeVisible();
  const t = (await trigger.boundingBox())!;
  const box = (await tip.boundingBox())!;
  // centred on its trigger, or 8px from the edge of a narrow screen
  const left = Math.max(8, t.x + t.width / 2 - box.width / 2);
  expect(Math.abs(box.x - left)).toBeLessThan(2);
  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
  await page.close();
});
