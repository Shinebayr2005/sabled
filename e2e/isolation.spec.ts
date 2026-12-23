import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { settled } from "./helpers";

/**
 * CSS isolation, both ways.
 *
 * 1. sabled leaves the host page alone: its stylesheet has no global reset,
 *    so plain headings, lists, links and form controls look the same with or
 *    without it.
 * 2. A host's global CSS leaves sabled alone, when the host puts that CSS in a
 *    cascade layer declared first (as the Installation page explains): antd's
 *    reset.css and a Bootstrap-style reboot change nothing on any component.
 *
 * Chromium only (playwright.config.ts): the cascade is the same in every engine.
 */

const ids = [
  ...readFileSync("apps/docs/src/nav.ts", "utf8").matchAll(/\bc\(\s*"([a-z0-9-]+)"/g),
].map((m) => m[1]);

const hostCss =
  readFileSync("bench/compare/node_modules/antd/dist/reset.css", "utf8") +
  readFileSync("e2e/fixtures/host-reset.css", "utf8");

// what a reset can change on an element, leaving out sizes that follow layout
const props = [
  "display",
  "position",
  "float",
  "box-sizing",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "border-top-width",
  "border-top-style",
  "border-left-width",
  "border-top-left-radius",
  "font-family",
  "font-size",
  "font-weight",
  "line-height",
  "color",
  "background-color",
  "text-decoration-line",
  "text-transform",
  "vertical-align",
  "list-style-type",
  "border-collapse",
  "cursor",
  "outline-style",
  "appearance",
];

const styles = (page: Page, selector: string) =>
  page.evaluate(
    ([sel, names]) =>
      [...document.querySelectorAll(sel)].map((el) => {
        const s = getComputedStyle(el);
        const tag = `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join(".")}`;
        return [tag, Object.fromEntries(names.map((n) => [n, s.getPropertyValue(n)]))] as const;
      }),
    [selector, props] as const,
  );

/**
 * The host's own stylesheet first in <head>, in a layer it declares before
 * sabled's (theme, base, components, utilities), as an app's CSS would be.
 */
const hostFirst = (page: Page, css: string) =>
  page.route(/\/components\/[a-z0-9-]+$/, async (route) => {
    const res = await route.fetch();
    const html = (await res.text()).replace(
      "<head>",
      `<head><style>@layer host-reset {${css}}</style>`,
    );
    await route.fulfill({ response: res, body: html });
  });

test.describe("sabled leaves the host page alone", () => {
  const host = `<!doctype html><html><body>
    <h1>Title</h1><h2>Sub</h2><p>Text <a href="#">link</a> <strong>bold</strong> <small>small</small></p>
    <ul><li>One</li><li>Two</li></ul><ol><li>First</li></ol>
    <button>Plain button</button><input value="text" /><select><option>A</option></select>
    <textarea>Notes</textarea><label>Label</label><fieldset><legend>Legend</legend></fieldset>
    <table><tr><th>Head</th><td>Cell</td></tr></table><hr /><img alt="" width="10" height="10" />
    <blockquote>Quote</blockquote><code>code</code><pre>pre</pre>
  </body></html>`;

  test("no plain element changes when sabled's stylesheet loads", async ({ page }) => {
    await page.setContent(host);
    const before = await styles(page, "body, body *");
    await page.addStyleTag({ path: "packages/sabled/dist/styles.css" });
    // the stylesheet really loaded: its theme variables are on :root
    expect(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--color-primary"),
      ),
    ).not.toBe("");
    expect(await styles(page, "body, body *")).toEqual(before);
  });
});

test.describe("layered host CSS leaves sabled alone", () => {
  test.describe.configure({ mode: "parallel" });
  for (const id of ids) {
    test(id, async ({ page }) => {
      const read = async (css: string | null) => {
        if (css) await hostFirst(page, css);
        await page.clock.setFixedTime(new Date("2026-03-12T10:30:00Z"));
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto("/components/" + id);
        await page.locator(".preview-canvas").first().waitFor();
        await settled(page);
        // a demo can add elements on a timer (Spinner's delay): count them
        // until the number holds for 300 ms
        await page.evaluate(async () => {
          const count = () => document.querySelectorAll(".preview-canvas .sb").length;
          for (let last = -1; last !== count();) {
            last = count();
            await new Promise((resolve) => setTimeout(resolve, 300));
          }
        });
        return styles(page, ".preview-canvas .sb");
      };
      const clean = await read(null);
      const withHost = await read(hostCss);
      expect(clean.length).toBeGreaterThan(0);
      expect(withHost).toEqual(clean);
    });
  }

  test("the reset is live in this test", async ({ page }) => {
    await hostFirst(page, hostCss);
    await page.goto("/components/button");
    await page.locator(".preview-canvas").first().waitFor();
    // a plain docs element picks the host rule up, so a no-op test would fail here
    const legend = await page.evaluate(() => {
      const el = document.createElement("legend");
      document.body.append(el);
      return getComputedStyle(el).float;
    });
    expect(legend).toBe("left");
  });
});
