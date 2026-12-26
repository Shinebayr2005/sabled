// Each component's styles.css only generates the Tailwind classes found in the
// files it @sources. A component that imports class strings from another file
// (utils/fieldStyles.ts, a sibling component's helper) must @source that file
// too, or those classes are missing when the component is imported alone.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "../src/components");
const CLASSY = /["'`][^"'`]*\b(?:bg|text|border|rounded|px|py|gap|shadow|ring)-[a-z0-9[]/;

function resolveImport(from: string, spec: string) {
  const base = resolve(dirname(from), spec);
  for (const ext of ["", ".ts", ".tsx", "/index.ts"]) {
    const f = base + ext;
    if (existsSync(f) && !f.endsWith(".css") && !f.endsWith("index.ts")) return f;
  }
  return null;
}

/** Files reachable from `file` through relative imports outside its own folder. */
function classFiles(file: string, ownDir: string, seen = new Set<string>()): string[] {
  const src = readFileSync(file, "utf8");
  const out: string[] = [];
  for (const m of src.matchAll(/from\s+"(\.[^"]+)"/g)) {
    const f = resolveImport(file, m[1]);
    // cx.ts names utilities to compare them; it puts none on an element
    if (!f || seen.has(f) || /utils[\\/]cx\.ts$/.test(f)) continue;
    seen.add(f);
    if (dirname(f) === ownDir) {
      out.push(...classFiles(f, ownDir, seen));
      continue;
    }
    // other components bring their own stylesheet; only shared helpers count
    const isComponent =
      /components[\\/][^\\/]+[\\/][A-Z][^\\/]*\.tsx$/.test(f) &&
      existsSync(join(dirname(f), "styles.css"));
    if (isComponent && readFileSync(f, "utf8").includes('import "./styles.css"')) continue;
    if (CLASSY.test(readFileSync(f, "utf8"))) out.push(f);
    out.push(...classFiles(f, ownDir, seen));
  }
  return out;
}

describe("component stylesheets source every file their classes come from", () => {
  for (const dir of readdirSync(root)) {
    const css = join(root, dir, "styles.css");
    if (!existsSync(css)) continue;
    it(dir, () => {
      // Count only CSS actually imported by this component, including shared sheets.
      const sheets = new Set([css]);
      for (const file of readdirSync(join(root, dir)).filter((f) => f.endsWith(".tsx"))) {
        const src = readFileSync(join(root, dir, file), "utf8");
        for (const match of src.matchAll(/import\s+"(\.[^"]+\.css)"/g))
          sheets.add(resolve(root, dir, match[1]));
      }
      const sources = [...sheets].flatMap((path) =>
        [...readFileSync(path, "utf8").matchAll(/@source\s+"([^"]+)"/g)].map((m) =>
          resolve(dirname(path), m[1]),
        ),
      );
      const covered = (f: string) =>
        sources.some((s) => f === s || (!/\.\w+$/.test(s) && f.startsWith(s)));
      const missing = new Set<string>();
      for (const file of readdirSync(join(root, dir)).filter((f) => /\.tsx?$/.test(f))) {
        for (const f of classFiles(join(root, dir, file), join(root, dir)))
          if (!covered(f)) missing.add(relative(join(root, dir), f).split("\\").join("/"));
      }
      expect([...missing]).toEqual([]);
    });
  }
});

// Tailwind 4's outline-none sets --tw-outline-style, which outline-2 reads: on
// one element the focus outline has the style "none" and is never drawn.
it("no class list pairs outline-none with a focus-visible outline", () => {
  const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((f) =>
    f.endsWith(".tsx"),
  );
  const broken = files.filter((f) =>
    /(["'`\s])outline-none[\s"'`,][^<>;=]*focus-visible:-?outline-\d/.test(
      readFileSync(join(root, f), "utf8"),
    ),
  );
  expect(broken).toEqual([]);
});
