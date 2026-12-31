// Builds src/generated/search.json: every page's section headings, read from
// the page sources (<Section title="..."> / <SubSection title="...">), so the
// ⌘K search can jump straight to a section without loading every page.
//   node scripts/gen-search.mjs   (runs before dev/build)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { pages } from "../src/nav.ts";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const docs = dirname(dirname(fileURLToPath(import.meta.url)));
const pagesDir = join(docs, "src", "pages");

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** File name -> page id used in nav.ts ("ButtonDocs.tsx" -> "button"). */
const idOf = (file) => basename(file, ".tsx").replace(/Docs$/, "").toLowerCase();

const files = [
  ...readdirSync(pagesDir)
    .sort()
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => join(pagesDir, f)),
  ...readdirSync(join(pagesDir, "components"))
    .sort()
    .map((f) => join(pagesDir, "components", f)),
];

const out = {};
for (const file of files) {
  const src = readFileSync(file, "utf8");
  const sections = [];
  let parent;
  for (const m of src.matchAll(/<(Section|SubSection) title="([^"]+)"/g)) {
    const [, kind, title] = m;
    if (kind === "Section") parent = title;
    sections.push({ title, id: slug(title), parent: kind === "SubSection" ? parent : undefined });
  }
  const id = idOf(file);
  const page = pages.find((p) => p.id.replaceAll("-", "") === id);
  if (page) out[page.id] = sections;
}

mkdirSync(join(docs, "src", "generated"), { recursive: true });
writeFileSync(join(docs, "src", "generated", "search.json"), JSON.stringify(out, null, 2) + "\n");
// The size line in each component page's header: name -> kB with its styles.
const { rows } = JSON.parse(readFileSync(join(docs, "src", "component-sizes.json"), "utf8"));
writeFileSync(
  join(docs, "src", "generated", "sizes.json"),
  JSON.stringify(Object.fromEntries(rows.map((r) => [r.name, r.total / 1000])), null, 2) + "\n",
);
console.log(`gen-search: ${Object.keys(out).length} pages`);
