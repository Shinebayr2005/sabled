import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { openDocs } from "./helpers";

const example = (page: import("@playwright/test").Page, title: string) =>
  page.locator("section").filter({ has: page.getByRole("heading", { name: title }) });

test("short pagination keeps Next under the pointer", async ({ page }) => {
  await openDocs(page, "pagination");
  const nav = page.getByRole("navigation", { name: "Short pagination" });
  const next = nav.getByRole("button", { name: "Next page" });
  await next.scrollIntoViewIfNeeded();
  const before = (await next.boundingBox())!;
  for (let i = 3; i <= 10; i++) {
    await next.click();
    await expect(nav.getByRole("status")).toHaveText(`Page ${i} of 10`);
  }
  await expect(next).toBeDisabled();
  expect((await next.boundingBox())!.x).toBeCloseTo(before.x, 0);
});

test("pagination links follow their address, by pointer and keyboard", async ({ page }) => {
  await openDocs(page, "pagination");
  const links = example(page, "Links");
  await links.getByRole("link", { name: "Page 4", exact: true }).click();
  await expect(page).toHaveURL(/#page-4$/);
  const fourth = links.getByRole("link", { name: "Page 4", exact: true });
  await expect(fourth).toHaveAttribute("aria-current", "page");
  await links.getByRole("link", { name: "Next page" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#page-5$/);
  await links.getByRole("link", { name: "Page 1", exact: true }).click();
  // nowhere to go back to: neither a pointer nor Tab reaches it
  const prev = links.getByRole("link", { name: "Previous page" });
  await expect(prev).toHaveAttribute("aria-disabled", "true");
  await expect(prev).not.toHaveAttribute("href");
  await expect(prev).toHaveCSS("pointer-events", "none");
});

test("a pasted screenshot lands in the upload that takes pastes", async ({ page }) => {
  await openDocs(page, "upload");
  const paste = (text: boolean) =>
    page.evaluate((withText) => {
      const data = new DataTransfer();
      data.items.add(new File(["x"], "shot.png", { type: "image/png" }));
      if (withText) data.setData("text/plain", "cells");
      const event = new ClipboardEvent("paste", {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      });
      // Firefox leaves out files given to the constructor (a real paste has them)
      if (!event.clipboardData?.files.length)
        Object.defineProperty(event, "clipboardData", { value: data });
      document.body.dispatchEvent(event);
      return event.defaultPrevented;
    }, text);
  const section = example(page, "Folder, paste and camera");
  await expect(section.getByRole("listitem")).toHaveCount(0);
  expect(await paste(false)).toBe(true);
  await expect(section.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByText("shot.png")).toHaveCount(1);
});

test("a picked folder lists its files with their folder", async ({ page }, info) => {
  const root = info.outputPath("trip");
  mkdirSync(root + "/day2", { recursive: true });
  writeFileSync(root + "/a.txt", "a");
  writeFileSync(root + "/day2/b.txt", "b");
  await openDocs(page, "upload");
  const section = example(page, "Folder, paste and camera");
  await section.locator("input[webkitdirectory]").setInputFiles(root);
  await expect(section.getByRole("listitem")).toHaveCount(2);
  await expect(section.getByText("trip/day2", { exact: true })).toBeVisible();
  await expect(section.getByRole("img", { name: "Uploaded" })).toHaveCount(2, { timeout: 15_000 });
});

test("new motion stops with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDocs(page, "pagination");
  const nav = page.getByRole("navigation", { name: "Short pagination" });
  await nav.getByRole("button", { name: "Next page" }).click();
  const number = nav.locator(".sb-fade-in");
  await expect(number).toHaveText("3");
  expect(
    await number.evaluate((el) => parseFloat(getComputedStyle(el).animationDuration)),
  ).toBeLessThan(0.01);
});
