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

describe("injectStyle under a CSP nonce", () => {
  it("gives each sheet the nonce of <meta property='csp-nonce'>", async () => {
    const meta = document.createElement("meta");
    meta.setAttribute("property", "csp-nonce");
    meta.nonce = "abc123";
    document.head.append(meta);
    const injectStyle = await load();
    injectStyle(".a{}");
    expect(document.head.querySelector<HTMLStyleElement>("style[data-sabled]")!.nonce).toBe(
      "abc123",
    );
  });

  it("adds no nonce when the page has none", async () => {
    const injectStyle = await load();
    injectStyle(".a{}");
    expect(document.head.querySelector<HTMLStyleElement>("style[data-sabled]")!.nonce).toBe("");
  });
});
