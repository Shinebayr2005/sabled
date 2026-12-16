// Compare full static sheets for CSS optimizations that should preserve rendering.
// Pass the extracted baseline package folder, e.g. dist/compare-0917/package.
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const baseline = process.argv[2];
if (!baseline) throw Error("Expected a baseline package directory");
const sheets = [baseline, "packages/sabled"].map((dir) =>
  readFileSync(join(dir, "dist/styles.css"), "utf8"),
);
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const [before, after] = await page.evaluate(
    (texts) =>
      texts.map((text) => {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(text);
        const seen = new Set(),
          rules = [];
        let duplicates = 0;
        for (const group of Array.from(sheet.cssRules).reverse()) {
          if (!(group instanceof CSSLayerBlockRule && group.name === "utilities")) {
            rules.push(group.cssText);
            continue;
          }
          for (const rule of Array.from(group.cssRules).reverse()) {
            if (rule instanceof CSSStyleRule) {
              if (seen.has(rule.cssText)) {
                duplicates++;
                continue;
              }
              seen.add(rule.cssText);
            }
            rules.push(rule.cssText);
          }
        }
        return { rules: rules.reverse(), duplicates };
      }),
    sheets,
  );
  // Only accept the specific spacing product flattened by postcss-slim.
  const normalize = (rule) =>
    rule.replace(
      /calc\(calc\(var\(--sb-spacing, 0?\.25rem\) \* var\(--sb-density, 1\)\) \* (-?[\d.]+)\)/g,
      "calc(var(--sb-spacing,.25rem)*var(--sb-density,1)*$1)",
    );
  assert.equal(after.duplicates, 0);
  assert.equal(after.rules.length, before.rules.length);
  for (const [index, rule] of before.rules.entries())
    assert.equal(normalize(after.rules[index]), normalize(rule), "CSS rule " + index);
  console.log(
    "Equivalent CSSOM order:",
    before.rules.length,
    "rules,",
    before.duplicates,
    "duplicates removed",
  );
} finally {
  await browser.close();
}
