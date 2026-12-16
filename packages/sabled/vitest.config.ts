import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    include: ["test/**/*.test.{ts,tsx}"],
    css: false,
    restoreMocks: true,
    // `npm run test:coverage`: a floor that only moves up. Layout-heavy parts
    // (Carousel scrolling, chart pointer geometry) are covered in Playwright.
    coverage: {
      provider: "v8",
      include: ["src/**"],
      reporter: ["text-summary", "json-summary"],
      thresholds: { statements: 84, branches: 78, functions: 82, lines: 86 },
    },
  },
});
