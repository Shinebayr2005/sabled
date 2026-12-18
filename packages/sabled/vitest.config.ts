import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// REACT=18 runs the suite against React 18.3, which `npm run test:react18`
// installs into .react18 at the repository root, with the testing library; the default is the React 19 in devDependencies.
const react18 = process.env.REACT === "18";
const from18 = (name: string) =>
  fileURLToPath(new URL(`../../.react18/node_modules/${name}`, import.meta.url));

export default defineConfig({
  resolve: react18
    ? {
        alias: [
          // The testing library loads react-dom with require(), which skips
          // these aliases: it comes from .react18 too, next to React 18.
          { find: /^@testing-library\/(react|dom)$/, replacement: from18("@testing-library/$1") },
          { find: /^react-dom(\/.*)?$/, replacement: from18("react-dom") + "$1" },
          { find: /^react(\/.*)?$/, replacement: from18("react") + "$1" },
        ],
      }
    : undefined,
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
      thresholds: { statements: 89, branches: 85, functions: 87, lines: 91 },
    },
  },
});
