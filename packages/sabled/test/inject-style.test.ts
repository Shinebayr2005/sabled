import { afterEach, describe, expect, it, vi } from "vitest";

const load = async () => (await import("../src/utils/injectStyle")).default;

afterEach(() => {
  vi.resetModules();
  document.head.innerHTML = "";
  document.documentElement.style.removeProperty("--sb-static-css");
});

describe("injectStyle", () => {
  it("prepends a marked <style> so the host's CSS comes after it", async () => {
    const injectStyle = await load();
    const host = document.createElement("style");
    document.head.append(host);
    injectStyle(".a{}");
    injectStyle(".b{}");
    const sheets = [...document.head.querySelectorAll("style")];
    expect(sheets.map((s) => s.textContent)).toEqual([".b{}", ".a{}", ""]);
    expect(sheets[0]).toHaveAttribute("data-sabled");
  });

  it("stands down when the static sabled/styles.css is loaded", async () => {
    document.documentElement.style.setProperty("--sb-static-css", "1");
    const injectStyle = await load();
    injectStyle(".a{}");
    expect(document.head.querySelectorAll("style[data-sabled]")).toHaveLength(0);
  });
});
