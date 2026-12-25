// Size of every public component and imperative API on its own.
//
// Each export is bundled alone from the browser build with esbuild (minified,
// React external), and its JS and CSS are Brotli-compressed separately, as
// the two files a browser fetches. Run after `npm run build`.
//
//   node scripts/component-sizes.mjs           check every size against its budget
//   node scripts/component-sizes.mjs --update  raise the budgets that are exceeded, rewrite the docs table
//
// Budgets live in packages/sabled/size-budgets.json; the docs table in
// apps/docs/src/component-sizes.json.
import { readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { brotliCompressSync } from "node:zlib";
import { build } from "esbuild";

const root = resolve(import.meta.dirname, "..");
const pkg = join(root, "packages/sabled");
const browser = join(pkg, "dist/browser/index.js");
const budgetsFile = join(pkg, "size-budgets.json");
const tableFile = join(root, "apps/docs/src/component-sizes.json");

// Every component, plus the functions that render something themselves.
const APIS = ["confirm", "message", "notification", "setTheme", "exportChart", "exportCSV"];
const lib = await import(pathToFileURL(join(pkg, "dist/esm/index.js")).href);
const names = Object.keys(lib)
  .filter((k) => /^[A-Z]/.test(k) || APIS.includes(k))
  .sort((a, b) => a.localeCompare(b));

// Bundle from each export's own module, not the index: esbuild keeps the CSS
// of every module the index reaches, even ones whose JS it drops.
const source = new Map();
for (const [, list, file] of readFileSync(browser, "utf8").matchAll(
  /export\{([^}]*)\}from"([^"]+)"/g,
))
  for (const spec of list.split(",")) {
    const [local, as = local] = spec.trim().split(" as ");
    source.set(as, { local, file: join(dirname(browser), file).replaceAll("\\", "/") });
  }

const measure = async (name) => {
  const from = source.get(name);
  if (!from) throw new Error(`${name} is not re-exported by dist/browser/index.js`);
  const out = await build({
    stdin: {
      contents: `export { ${from.local} as ${name} } from "${from.file}";`,
      resolveDir: root,
      loader: "js",
    },
    bundle: true,
    minify: true,
    write: false,
    format: "esm",
    platform: "browser",
    outdir: "out",
    external: ["react", "react-dom", "react/*", "react-dom/*"],
    logLevel: "silent",
  });
  let js = 0;
  let css = 0;
  for (const f of out.outputFiles) {
    if (f.path.endsWith(".js")) js += brotliCompressSync(f.contents).length;
    else if (f.path.endsWith(".css")) css += brotliCompressSync(f.contents).length;
  }
  return { name, js, css, total: js + css };
};

// esbuild is quick; a few at a time keeps the run short without starving CI.
const rows = [];
const queue = [...names];
await Promise.all(
  Array.from({ length: Math.min(8, availableParallelism()) }, async () => {
    while (queue.length) rows.push(await measure(queue.shift()));
  }),
);
rows.sort((a, b) => a.name.localeCompare(b.name));

// Room for small, honest changes and for builds differing a little between
// machines; anything larger has to update the budget on purpose.
const budgetFor = (total) => Math.ceil((total * 1.03 + 100) / 50) * 50;

if (process.argv.includes("--update")) {
  // a budget that still holds stays: growing one component must not loosen the rest
  const old = JSON.parse(readFileSync(budgetsFile, "utf8"));
  const budgetOf = (r) => (r.total <= old[r.name] ? old[r.name] : budgetFor(r.total));
  writeFileSync(
    budgetsFile,
    JSON.stringify(Object.fromEntries(rows.map((r) => [r.name, budgetOf(r)])), null, 2) + "\n",
  );
  const version = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8")).version;
  const table = rows.map((r) => ({ ...r, budget: budgetOf(r) }));
  writeFileSync(tableFile, JSON.stringify({ version, rows: table }, null, 2) + "\n");
  console.log(`Wrote ${rows.length} budgets and the docs table.`);
} else {
  const budgets = JSON.parse(readFileSync(budgetsFile, "utf8"));
  const failures = [];
  for (const r of rows) {
    const limit = budgets[r.name];
    if (limit === undefined) failures.push(`${r.name}: no budget (run with --update)`);
    else if (r.total > limit) failures.push(`${r.name}: ${r.total} B, budget ${limit} B`);
  }
  for (const name of Object.keys(budgets))
    if (!names.includes(name)) failures.push(`${name}: budget for an export that is gone`);
  if (failures.length) {
    console.error(failures.join("\n"));
    process.exitCode = 1;
  } else console.log(`${rows.length} exports within their size budgets.`);
}
