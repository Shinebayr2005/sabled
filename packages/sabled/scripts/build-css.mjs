import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { basename, dirname, join, relative } from "node:path";
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";
import autoprefixer from "autoprefixer";
import cssnano from "cssnano";
import slim from "./postcss-slim.mjs";
import hostLayer from "./postcss-host-layer.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = join(root, "src");
const files = [
  join(src, "styles", "base.css"),
  join(src, "styles", "field-focus.css"),
  join(src, "styles", "chart.css"),
  join(src, "styles", "float.css"),
  join(src, "styles", "motion.css"),
  join(src, "styles", "required.css"),
  join(src, "styles", "shake.css"),
  ...readdirSync(join(src, "components"))
    .sort()
    .map((dir) => join(src, "components", dir, "styles.css"))
    .filter(existsSync),
];

const processor = postcss([
  tailwindcss,
  slim,
  autoprefixer,
  hostLayer,
  cssnano({ preset: ["default", { calc: false }] }),
]);

// Browser bundlers need real CSS dependencies to link styles before hydration.
// Keep the Node ESM graph CSS-free so renderToString works without a loader.
const browser = join(root, "dist/browser");
cpSync(join(root, "dist/esm"), browser, {
  recursive: true,
  filter: (path) => !path.endsWith(".d.ts"),
});

// Tailwind repeats identical property registrations in each independent sheet.
const properties = new Map();
const sheets = [];
// Keep the final occurrence in cascade order. Never move a rule across
// layers, media queries, or other conditional contexts.
const utilities = new Map();
// Layer order statements are identical in every sheet: the first one is enough.
const statements = new Set();
for (const file of files) {
  const result = await processor.process(readFileSync(file, "utf8"), { from: file });
  // Each component must work in isolation, before cross-file deduplication.
  const target = join(browser, relative(src, file));
  if (existsSync(target + ".js")) {
    writeFileSync(target, result.css);
    writeFileSync(target + ".js", '"use client";\nimport "./' + basename(file) + '";\n');
  }
  result.root.walkAtRules("property", (rule) => {
    const previous = properties.get(rule.params);
    const definition = rule.toString();
    if (previous === definition) rule.remove();
    else properties.set(rule.params, definition);
  });
  for (const node of [...result.root.nodes]) {
    if (node.type !== "atrule" || node.name !== "layer" || node.nodes) continue;
    if (statements.has(node.params)) node.remove();
    else statements.add(node.params);
  }
  for (const layer of result.root.nodes) {
    if (
      layer.type !== "atrule" ||
      layer.name !== "layer" ||
      layer.params !== "components.utilities"
    )
      continue;
    for (const rule of [...(layer.nodes ?? [])]) {
      if (rule.type !== "rule") continue;
      const key = rule.toString();
      utilities.get(key)?.remove();
      utilities.set(key, rule);
    }
  }
  sheets.push(result.root);
}
const out = sheets.join("") + "@layer base{:root{--sb-static-css:1}}";
// A new shared stylesheet must never silently fall back to runtime injection.
for (const file of readdirSync(browser, { recursive: true })) {
  if (file.endsWith(".css.js") && !existsSync(join(browser, file.slice(0, -3)))) {
    throw Error("Missing browser stylesheet for " + file);
  }
}

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist", "styles.css"), out);
console.log(
  `build-css: dist/styles.css (${(out.length / 1024).toFixed(1)} kB, ${files.length} sheets)`,
);
