import { expect, test } from "@playwright/test";
import { build } from "esbuild";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// sabled under a strict Content-Security-Policy: no inline styles or scripts
// except by nonce. Runs the built package (CI builds it before e2e).

const NONCE = "c2FibGVkLWNzcA";
const ORIGIN = "http://csp.test";
const files: Record<string, { js: string; css: string }> = {};

const bundle = async (conditions: string[]) => {
  const out = await build({
    entryPoints: [fileURLToPath(new URL("./csp/app.tsx", import.meta.url))],
    bundle: true,
    write: false,
    outdir: "out",
    format: "esm",
    jsx: "automatic",
    // "import" is the build that injects its CSS; "browser" imports .css files for the bundler
    platform: "neutral",
    mainFields: ["module", "main"],
    conditions,
    define: { "process.env.NODE_ENV": '"production"' },
    logLevel: "silent",
  });
  const text = (ext: string) => out.outputFiles.find((f) => f.path.endsWith(ext))?.text ?? "";
  return { js: text(".js"), css: text(".css") };
};

test.beforeAll(async () => {
  files.inject = await bundle(["import"]);
  files.bundled = await bundle(["browser", "import"]);
});

const MODES = {
  // injected <style> sheets take the nonce from <meta property="csp-nonce">
  nonce: { build: "inject", head: `<meta property="csp-nonce" nonce="${NONCE}">` },
  // sabled/styles.css stops the injection altogether
  "static stylesheet": { build: "inject", head: `<link rel="stylesheet" href="/styles.css">` },
  // a bundler (Vite, Next) extracts the browser build's CSS into a file
  "bundled css": { build: "bundled", head: `<link rel="stylesheet" href="/app.css">` },
} as const;

const page = (head: string) =>
  `<!doctype html><html><head><meta charset="utf-8">${head}</head><body><div id="root"></div><script type="module" src="/app.js"></script></body></html>`;

for (const [mode, setup] of Object.entries(MODES)) {
  test(`renders and opens panels with no CSP violation (${mode})`, async ({ page: tab }) => {
    const policy = `default-src 'none'; script-src 'self'; style-src 'self' 'nonce-${NONCE}'; img-src 'self' data:`;
    const { js, css } = files[setup.build];
    await tab.route(`${ORIGIN}/**`, (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/app.js") return route.fulfill({ contentType: "text/javascript", body: js });
      if (path === "/app.css") return route.fulfill({ contentType: "text/css", body: css });
      if (path === "/styles.css")
        return route.fulfill({
          contentType: "text/css",
          body: readFileSync(
            fileURLToPath(new URL("../packages/sabled/dist/styles.css", import.meta.url)),
          ),
        });
      return route.fulfill({
        contentType: "text/html",
        headers: { "Content-Security-Policy": policy },
        body: page(setup.head),
      });
    });
    await tab.addInitScript(() => {
      (window as unknown as { violations: string[] }).violations = [];
      document.addEventListener("securitypolicyviolation", (e) =>
        (window as unknown as { violations: string[] }).violations.push(
          `${e.violatedDirective} ${e.blockedURI} ${e.sample}`,
        ),
      );
    });
    await tab.goto(`${ORIGIN}/`);

    const primary = tab.getByRole("button", { name: "Open modal" });
    await expect(primary).toBeVisible();
    // styled: the primary button has its colour, so sabled's CSS applied
    await expect(primary).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(tab.getByText("Saved")).toBeVisible();

    await tab.getByRole("combobox", { name: "Fruit" }).click();
    await expect(tab.getByRole("option", { name: "Banana" })).toBeVisible();
    await tab.keyboard.press("Escape");
    await tab.getByRole("button", { name: "Hover me" }).focus();
    await expect(tab.getByRole("tooltip")).toBeVisible();
    await primary.click();
    await expect(tab.getByRole("dialog")).toBeVisible();
    await tab.keyboard.press("Escape");
    await expect(tab.getByRole("dialog")).toBeHidden();

    expect(
      await tab.evaluate(() => (window as unknown as { violations: string[] }).violations),
    ).toEqual([]);
  });
}
