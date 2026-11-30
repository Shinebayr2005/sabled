import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
});

// jsdom doesn't implement scrolling; Confirm/Modal restore scroll position on close.
window.scrollTo = (() => {}) as typeof window.scrollTo;
