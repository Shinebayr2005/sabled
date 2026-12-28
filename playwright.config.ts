import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests against the docs site (which consumes the built library).
 * Run `npm run build` first, then `npm run e2e`.
 */
const PORT = 5199;

export default defineConfig({
  testDir: "e2e",
  expect: {
    toHaveScreenshot: {
      pathTemplate: "{testDir}/snapshots/{testFilePath}/{arg}-{projectName}{ext}",
    },
  },
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.PLAYWRIGHT_JSON_OUTPUT_NAME
    ? [["list"], ["json", { outputFile: process.env.PLAYWRIGHT_JSON_OUTPUT_NAME }]]
    : process.env.CI
      ? [["github"], ["list"]]
      : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      // the nightly flaky run (.github/workflows/flaky.yml) skips pixel baselines,
      // which CI renders once per commit
      testIgnore: process.env.FLAKY ? /(mobile|visual)\.spec\.ts$/ : /mobile\.spec\.ts$/,
    },
    ...(["firefox", "webkit"] as const).map((browserName) => ({
      name: browserName,
      // Concurrent cold Firefox launches consumed 28.5s of the 30s test budget.
      workers: browserName === "firefox" ? 2 : undefined,
      // Cold WebKit and Firefox launches on Windows can take most of 30s before
      // the first page loads, so their tests get twice the budget.
      timeout: 60_000,
      use: { browserName },
      // Chromium only: pixel baselines, heap metrics over CDP, the cascade sweep; phones have their own projects
      testIgnore: /(heap|isolation|mobile|visual)\.spec\.ts$/,
    })),
    // Phones: touch, a mobile viewport and user agent, and isMobile (which
    // sets the layout viewport from <meta name="viewport">, as phones do).
    ...(
      [
        ["pixel", "Pixel 7"],
        ["iphone", "iPhone 15"],
      ] as const
    ).map(([name, device]) => ({
      name,
      use: { ...devices[device] },
      testMatch:
        /(mobile|responsive-nav|table-virtual|tabs-accordion|slider-rating-progress|overlay-lifecycle|pagination-upload-avatar|new-looks)\.spec\.ts$/,
    })),
  ],
  webServer: {
    command: `npm run dev -w sabled-docs -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
