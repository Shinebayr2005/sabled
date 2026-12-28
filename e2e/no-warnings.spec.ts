import { expect, test, type Page } from "@playwright/test";
import { settled } from "./helpers";

/**
 * Every docs page must render without a deprecation warning, a React warning
 * or a console error: the docs are the reference code people copy, so an old
 * prop name or a key warning here would spread into their apps.
 */

const CHUNKS = 4;

const pagesOf = async (page: Page) => {
  await page.goto("/docs");
  // the sidebar is lazy: wait for its links before reading them
  await page.locator('nav a[href^="/components/"]').first().waitFor({ timeout: 20_000 });
  const links = await page
    .locator(
      'nav a[href^="/components/"], nav a[href="/docs"], nav a[href="/installation"], nav a[href="/theming"], nav a[href="/languages"], nav a[href="/bundle-size"], nav a[href="/blocks"], nav a[href="/integrations"], nav a[href="/migration"], nav a[href="/troubleshooting"], nav a[href="/best-practices"], nav a[href="/ai-eval"]',
    )
    .evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
  expect(links.length).toBeGreaterThan(100);
  return links;
};

const noisy = (text: string) =>
  text.includes("[sabled]") ||
  /^Warning: /.test(text) ||
  /Each child in a list|unique "key"|validateDOMNesting|Cannot update a component/.test(text);

for (let chunk = 0; chunk < CHUNKS; chunk++) {
  test(`docs pages render without warnings (${chunk + 1}/${CHUNKS})`, async ({ page }) => {
    test.setTimeout(240_000);
    const all = await pagesOf(page);
    const mine = all.filter((_, i) => i % CHUNKS === chunk);
    const problems: string[] = [];
    let current = "";
    page.on("console", (m) => {
      const text = m.text();
      // demo images come from the network; a failed fetch is not a code problem
      if (text.startsWith("Failed to load resource")) return;
      // Firefox: going to the next page stopped the font (NS_BINDING_ABORTED);
      // a font that really fails has another status
      if (text.includes("downloadable font: download failed") && text.includes("status=2152398850"))
        return;
      if (m.type() === "error" || (m.type() === "warning" && noisy(text)))
        problems.push(`${current}: ${m.type()}: ${text.slice(0, 300)}`);
    });
    page.on("pageerror", (e) => problems.push(`${current}: pageerror: ${e.message}`));
    for (const href of mine) {
      current = href;
      await page.goto(href);
      await page.locator("main h1").first().waitFor();
      await settled(page);
      await page.setViewportSize({ width: 360, height: 780 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow > 1) problems.push(href + " mobile overflow " + overflow + "px");
      await page.setViewportSize({ width: 1280, height: 720 });
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });
}
