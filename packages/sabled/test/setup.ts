import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Node-environment tests (SSR) have no DOM to clean up.
const hasDom = typeof window !== "undefined";

afterEach(() => {
  if (!hasDom) return;
  cleanup();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
});

// jsdom doesn't implement scrolling; Confirm/Modal restore scroll position on close.
if (hasDom) window.scrollTo = (() => {}) as typeof window.scrollTo;

// A deprecated prop used anywhere outside test/deprecations.test.tsx fails
// the test, so the library and its tests only use the current names.
if (hasDom) {
  const warn = console.warn.bind(console);
  console.warn = (...args: unknown[]) => {
    const text = String(args[0]);
    if (
      text.startsWith("[sabled]") &&
      text.includes("deprecated") &&
      !globalThis.__allowDeprecations
    )
      throw new Error(`Unexpected deprecation warning: ${text}`);
    warn(...args);
  };
}

declare global {
  var __allowDeprecations: boolean | undefined;
}
