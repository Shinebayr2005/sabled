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
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    ...(["firefox", "webkit"] as const).map((browserName) => ({
      name: browserName,
      // Concurrent cold Firefox launches consumed 28.5s of the 30s test budget.
      workers: browserName === "firefox" ? 2 : undefined,
      use: { browserName },
      testMatch: /(carousel|charts|patch|keyboard|tour)\.spec\.ts$/,
    })),
  ],
  webServer: {
    command: `npm run dev -w sabled-docs -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
