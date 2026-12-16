import { afterEach, describe, expect, it } from "vitest";
import { resetTheme, setTheme, themeVariables } from "../src";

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

  it("a preset sets light and dark colours, foregrounds and radius in one call", () => {
    setTheme({ preset: "emerald" });
    expect(v("--color-primary")).toBe("light-dark(#047857, #34d399)");
    expect(v("--color-primary-foreground")).toBe("light-dark(#ffffff, #000000)");
    expect(v("--color-secondary")).toBe("light-dark(#0e7490, #22d3ee)");
    expect(v("--radius-md")).toBe("0.375rem");
    expect(v("--color-danger")).toBe(""); // status colours keep the defaults
  });

  it("options passed next to a preset override it", () => {
    setTheme({
      preset: "rose",
      primary: "#3cd763",
      radius: "none",
      foreground: { primary: "#000" },
    });
    expect(v("--color-primary")).toBe("#3cd763");
    expect(v("--color-primary-foreground")).toBe("#000");
    expect(v("--color-secondary-foreground")).toBe("light-dark(#ffffff, #000000)");
    expect(v("--radius-md")).toBe("0px");
  });

  it("switching presets replaces every value the last one wrote", () => {
    setTheme({ preset: "rose" });
    setTheme({ preset: "mono" });
    expect(v("--color-primary")).toBe("light-dark(#18181b, #fafafa)");
    expect(v("--color-secondary")).toBe("light-dark(#52525b, #d4d4d8)");
    expect(v("--radius-md")).toBe("0.25rem");
  });

  it("themeVariables expands a preset for SSR and static CSS", () => {
    const vars = themeVariables({ preset: "mono", mode: "dark" });
    expect(vars["--color-primary"]).toBe("light-dark(#18181b, #fafafa)");
    expect(vars["--radius-lg"]).toBe("0.375rem");
    expect(themeVariables({ preset: "nope" as never })).toEqual({});
  });

  it("resetTheme removes everything it wrote", () => {
    setTheme({ preset: "rose", primary: "red", radius: "lg", mode: "dark", fontFamily: "Inter" });
    resetTheme();
    expect(root().getAttribute("style") ?? "").toBe("");
    expect(root()).not.toHaveClass("dark");
  });
});
