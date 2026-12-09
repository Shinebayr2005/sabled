import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { findConflicts } from "./classConflicts";

// Node-environment tests (SSR) have no DOM to clean up.
const hasDom = typeof window !== "undefined";

// Classes that set the same side twice (px-3 pl-10) fail the test: which
// one wins depends on the host app's CSS (see classConflicts.ts). Every
// class change during the test is checked, not only the final DOM.
const conflicts = new Set<string>();
let observer: MutationObserver | undefined;

beforeEach(() => {
  if (!hasDom) return;
  conflicts.clear();
  observer = new MutationObserver((records) => {
    for (const r of records) {
      const targets = r.type === "attributes" ? [r.target] : [...r.addedNodes];
      for (const t of targets) {
        if (t.nodeType === 1) for (const c of findConflicts(t as Element)) conflicts.add(c);
      }
    }
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["class"],
  });
});

afterEach(() => {
  if (!hasDom) return;
  observer?.disconnect();
  for (const c of findConflicts(document.body)) conflicts.add(c);
  const found = [...conflicts];
  cleanup();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
  if (found.length && !globalThis.__allowClassConflicts)
    throw new Error(["Overlapping classes:", ...found].join("\n  "));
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
  var __allowClassConflicts: boolean | undefined;
}
