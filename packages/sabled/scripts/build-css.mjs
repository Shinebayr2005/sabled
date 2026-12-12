// Builds dist/styles.css: every sabled stylesheet (base + all components) in
// one static file, for server-rendered apps that want styles in the initial
// HTML (no flash of unstyled content):
//
//   import "sabled/styles.css"; // e.g. in Next.js app/layout.tsx
//
// It uses the same PostCSS pipeline as the JS build, and adds a marker that
// tells the runtime injector (src/utils/injectStyle.ts) to stand down, so
// styles are not added twice.
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";
import autoprefixer from "autoprefixer";
import cssnano from "cssnano";
import slim from "./postcss-slim.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = join(root, "src");
const files = [
  join(src, "styles", "base.css"),
  join(src, "styles", "chart.css"),
  join(src, "styles", "float.css"),
  ...readdirSync(join(src, "components"))
    .sort()
    .map((dir) => join(src, "components", dir, "styles.css"))
    .filter(existsSync),
];

const processor = postcss([
  tailwindcss,
  slim,
  autoprefixer,
  cssnano({ preset: ["default", { calc: false }] }),
]);

// Tailwind repeats identical property registrations in each independent sheet.
const properties = new Map();
let out = "";
for (const file of files) {
  const result = await processor.process(readFileSync(file, "utf8"), { from: file });
  result.root.walkAtRules("property", (rule) => {
    const previous = properties.get(rule.params);
    const definition = rule.toString();
    if (previous === definition) rule.remove();
    else properties.set(rule.params, definition);
  });
  out += result.root.toString();
}
// Marker read by injectStyle(): static stylesheet present, skip injection.
out += "@layer base{:root{--sb-static-css:1}}";

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist", "styles.css"), out);
console.log(
  `build-css: dist/styles.css (${(out.length / 1024).toFixed(1)} kB, ${files.length} sheets)`,
);
