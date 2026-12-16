import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openDocs } from "./helpers";

const PAGES = [
  "button",
  "input",
  "select",
  "checkbox",
  "radio",
  "switch",
  "badge",
  "avatar",
  "progress",
  "chip",
  "alert",
  "divider",
  "skeleton",
  "empty",
  "tabs",
  "accordion",
  "pagination",
  "popover",
  "dropdown",
  "number-input",
  "slider",
  "upload",
  "drawer",
  "notification",
  "date-picker",
  "form",
  "table",
  "tree",
  "steps",
  "stack",
  "flex",
  "grid",
  "container",
  "center",
  "space",
  "aspect-ratio",
  "scroll-area",
  "splitter",
  "affix",
  "app-shell",
  "text",
  "heading",
  "link",
  "kbd",
  "code",
  "blockquote",
  "mark",
  "list",
  "visually-hidden",
  "close-button",
  "copy-button",
  "toggle",
  "toggle-group",
  "segmented-control",
  "checkbox-card",
  "radio-card",
  "chip-group",
  "fieldset",
  "input-group",
  "float-button",
  "search-input",
  "pin-input",
  "tags-input",
  "editable",
  "rating",
  "combobox",
  "mentions",
  "tree-select",
  "cascader",
  "transfer",
  "time-picker",
  "date-range-picker",
  "date-time-picker",
  "month-picker",
  "color-picker",
  "angle-slider",
  "descriptions",
  "statistic",
  "timeline",
  "image",
  "carousel",
  "event-calendar",
  "qr-code",
  "marquee",
  "watermark",
  "breadcrumbs",
  "navbar",
  "sidebar",
  "menu",
  "nav-link",
  "anchor",
  "command-palette",
  "context-menu",
  "menubar",
  "burger",
  "banner",
  "result",
  "popconfirm",
  "alert-dialog",
  "loading-overlay",
  "circular-progress",
  "meter",
  "hover-card",
  "overlay",
  "collapse",
  "portal",
  "focus-trap",
  "click-outside",
  "theme-toggle",
  "highlight",
  "truncate",
  "spoiler",
  "toolbar",
  "pill",
  "number-formatter",
  "relative-time",
  "error-boundary",
  "stat-card",
  "dropzone",
  "file-button",
  "signature-pad",
  "stepper",
  "sheet",
  "tour",
  "hooks",
  "sparkline",
  "stacked-bar-chart",
  "scatter-chart",
  "heatmap",
  "radar-chart",
  "gauge-chart",
  "funnel-chart",
  "line-chart",
  "area-chart",
  "bar-chart",
  "composite-chart",
  "bar-list",
  "donut-chart",
  "virtual-list",
  "infinite-scroll",
  "sortable-list",
  "masonry",
];

for (const theme of ["light", "dark"] as const) {
  test.describe(`${theme} mode`, () => {
    for (const hash of PAGES) {
      test(`${hash}: sabled components pass axe (incl. color contrast)`, async ({ page }) => {
        await openDocs(page, hash, theme);
        const results = await new AxeBuilder({ page })
          .include(".sb") // sabled's own elements, not the docs chrome
          // demo pages repeat a component on purpose (several <Pagination> navs)
          .disableRules(["landmark-unique"])
          .analyze();
        const report = results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
        );
        expect(report).toEqual([]);
      });
    }

    test("every theme preset passes axe in its light and dark panels", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript((t) => localStorage.setItem("sabled-docs-theme", t), theme);
      await page.goto("/theming", { waitUntil: "domcontentloaded" });
      const presets = page.getByRole("radiogroup", { name: "Theme preset" });
      await expect(presets).toBeVisible({ timeout: 20_000 });
      const expected = {
        Default: ["rgb(79, 70, 229)", "rgb(79, 70, 229)"],
        Rose: ["rgb(225, 29, 72)", "rgb(251, 113, 133)"],
        Emerald: ["rgb(4, 120, 87)", "rgb(52, 211, 153)"],
        Mono: ["rgb(24, 24, 27)", "rgb(250, 250, 250)"],
      };
      for (const [name, [light, dark]] of Object.entries(expected)) {
        await presets.getByRole("radio", { name }).click();
        const save = (mode: string) =>
          page.getByTestId(`preset-${mode}`).getByRole("button").first();
        await expect(save("light")).toHaveCSS("background-color", light);
        await expect(save("dark")).toHaveCSS("background-color", dark);
        const results = await new AxeBuilder({ page })
          .include('[data-testid^="preset-"]')
          .analyze();
        const report = results.violations.map(
          (v) => `${name} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
        );
        expect(report).toEqual([]);
      }
    });

    test("components follow the theme", async ({ page }) => {
      await openDocs(page, "card", theme);
      const card = page.locator("main .sb.bg-content1").first();
      const bg = await card.evaluate((el) => getComputedStyle(el).backgroundColor);
      // content1: white in light, zinc-900 in dark
      expect(bg).toBe(theme === "light" ? "rgb(255, 255, 255)" : "rgb(24, 24, 27)");
    });
  });
}

test("plain host page: sabled styles itself without restyling the page", async ({ page }) => {
  await page.goto("/plain.html");
  const h1 = await page.locator("h1").evaluate((el) => getComputedStyle(el).fontSize);
  const bullets = await page.locator("ul").evaluate((el) => getComputedStyle(el).listStyleType);
  expect(h1).toBe("32px");
  expect(bullets).toBe("disc");
  const btn = page.locator("#root button").first();
  const style = await btn.evaluate((el) => {
    const s = getComputedStyle(el);
    return { radius: s.borderRadius, border: s.borderTopWidth, font: s.fontFamily };
  });
  expect(style.radius).not.toBe("0px");
  expect(style.border).toBe("0px");
  expect(style.font).toContain("system-ui");
});
