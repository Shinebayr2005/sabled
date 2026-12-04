import { afterEach, describe, expect, it } from "vitest";
import { resetTheme, setTheme } from "../src";

const root = () => document.documentElement;
const v = (name: string, el: HTMLElement = root()) => el.style.getPropertyValue(name);

describe("setTheme", () => {
  afterEach(() => resetTheme());

  it("writes colour, foreground and font variables on <html>", () => {
    setTheme({ primary: "#3cd763", foreground: { warning: "#111" }, fontFamily: "Inter" });
    expect(v("--color-primary")).toBe("#3cd763");
    expect(v("--color-warning-foreground")).toBe("#111");
    expect(v("--sb-font-family")).toBe("Inter");
    expect(v("--color-secondary")).toBe(""); // untouched colours stay on the stylesheet defaults
  });

  it("radius presets rescale the radius tokens", () => {
    setTheme({ radius: "none" });
    expect(v("--radius-md")).toBe("0px");
    setTheme({ radius: "lg" });
    expect(v("--radius-md")).toBe("0.5rem");
  });

  it("mode toggles the dark / light classes", () => {
    setTheme({ mode: "dark" });
    expect(root()).toHaveClass("dark");
    setTheme({ mode: "light" });
    expect(root()).not.toHaveClass("dark");
    expect(root()).toHaveClass("light");
  });

  it("can theme just one subtree", () => {
    const box = document.createElement("div");
    setTheme({ primary: "red", mode: "dark", target: box });
    expect(v("--color-primary", box)).toBe("red");
    expect(box).toHaveClass("dark");
    expect(v("--color-primary")).toBe("");
  });

  it("resetTheme removes everything it wrote", () => {
    setTheme({ primary: "red", radius: "lg", mode: "dark", fontFamily: "Inter" });
    resetTheme();
    expect(root().getAttribute("style") ?? "").toBe("");
    expect(root()).not.toHaveClass("dark");
  });
});
