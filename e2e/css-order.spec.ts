import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// A bundler links a lazily loaded component's sheet after the app's CSS. The
// app's Tailwind utilities must still win over sabled's, whatever the order:
// `hidden lg:flex` in the app stayed hidden once a sabled sheet with its own
// `.hidden` arrived later.
const sheet = (path: string) =>
  readFileSync(new URL(`../packages/sabled/dist/${path}`, import.meta.url), "utf8");
const app = `@layer theme, base, components, utilities;
@layer base { button { background: none; } }
@layer utilities {
  .hidden { display: none; }
  @media (min-width: 64rem) { .lg\\:flex { display: flex; } }
}`;

for (const order of ["app first", "sabled first"]) {
  test(`app utilities win over sabled's with the ${order}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const sabled = sheet("browser/styles/base.css") + sheet("browser/components/tabs/styles.css");
    const sheets = order === "app first" ? [app, sabled] : [sabled, app];
    await page.setContent(
      `<!doctype html><html><head>${sheets.map((css) => `<style>${css}</style>`).join("")}</head>
      <body><nav id="nav" class="hidden lg:flex">Docs</nav>
      <button id="fill" class="sb bg-primary">Save</button></body></html>`,
    );
    await expect(page.locator("#nav")).toHaveCSS("display", "flex");
    // sabled still beats the app's preflight
    await expect(page.locator("#fill")).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });
}
