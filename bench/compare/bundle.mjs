// Bundle size of sabled next to antd, Mantine, HeroUI and MUI.
//
// Every library is built the same way: Vite production build, React left
// external, JS and CSS compressed separately with Brotli, as two files a
// browser would fetch. Each library uses the setup its own docs give:
// - sabled: nothing; each component brings its own stylesheet.
// - antd and MUI: CSS-in-JS, so styles are inside the JS.
// - Mantine: MantineProvider and `@mantine/core/styles.css`.
// - HeroUI: Tailwind CSS v4 with `@import "@heroui/styles"`.
//
// Run from the repository root after `npm run build` and
// `npm install --prefix bench/compare`:
//   npm run bench:compare   (writes apps/docs/src/bundle-compare.json)
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync } from "node:zlib";
import tailwind from "@tailwindcss/vite";
import { build } from "vite";

const here = dirname(fileURLToPath(import.meta.url));
const tmp = join(here, ".entries");

/** The same job in each library. `*` is the whole public export. */
const SETS = {
  Button: {
    sabled: ["Button"],
    antd: ["Button"],
    mantine: ["Button"],
    heroui: ["Button"],
    mui: ["Button"],
  },
  Select: {
    sabled: ["Select"],
    antd: ["Select"],
    mantine: ["Select"],
    heroui: ["Select", "ListBox"],
    mui: ["Select", "MenuItem"],
  },
  Modal: {
    sabled: ["Modal"],
    antd: ["Modal"],
    mantine: ["Modal"],
    heroui: ["Modal"],
    mui: ["Dialog"],
  },
  "Form page": {
    sabled: ["Form", "Input", "Select", "Button", "Modal", "DataTable"],
    antd: ["Form", "Input", "Select", "Button", "Modal", "Table"],
    mantine: ["TextInput", "Select", "Button", "Modal", "Table"],
    heroui: ["Form", "TextField", "Input", "Select", "ListBox", "Button", "Modal", "Table"],
    mui: ["TextField", "Select", "MenuItem", "Button", "Dialog", "Table"],
  },
  "Whole library": { sabled: "*", antd: "*", mantine: "*", heroui: "*", mui: "*" },
};

const PKG = {
  sabled: "sabled",
  antd: "antd",
  mantine: "@mantine/core",
  heroui: "@heroui/react",
  mui: "@mui/material",
};

const entry = (lib, names) => {
  const list = names === "*" ? null : names.join(", ");
  const imports = list
    ? `import { ${list} } from "${PKG[lib]}";`
    : `import * as all from "${PKG[lib]}";`;
  const used = list ?? "all";
  const lines = [imports];
  if (lib === "mantine") {
    lines.push(`import "@mantine/core/styles.css";`);
    if (list && !names.includes("MantineProvider"))
      lines.push(`import { MantineProvider } from "@mantine/core";`);
  }
  if (lib === "heroui") lines.push(`import "./heroui.css";`);
  const keep = lib === "mantine" && list ? `${used}, MantineProvider` : used;
  lines.push(`export const used = [${keep}];`);
  return lines.join("\n") + "\n";
};

const measure = async (lib, names) => {
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  writeFileSync(join(tmp, "entry.js"), entry(lib, names));
  // Tailwind scans only this folder, so it adds just the utilities used here.
  writeFileSync(
    join(tmp, "heroui.css"),
    `@import "tailwindcss" source(none);\n@source "./";\n@import "@heroui/styles";\n`,
  );
  const [bundle] = await build({
    configFile: false,
    root: here,
    logLevel: "error",
    plugins: lib === "heroui" ? [tailwind()] : [],
    // Lib mode leaves NODE_ENV alone; without this, dev-only warnings and
    // prop-types would count against the libraries that ship them.
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
      write: false,
      cssCodeSplit: false,
      // IIFE output is minified; Vite keeps ES library output unminified.
      lib: { entry: join(tmp, "entry.js"), name: "Bench", formats: ["iife"], fileName: "bench" },
      rollupOptions: {
        external: /^react(?:-dom)?(?:\/|$)/,
        output: { globals: (id) => id.replace(/[^a-z]/g, "_") },
      },
    },
  });
  let js = 0;
  let css = 0;
  for (const item of bundle.output) {
    if (item.type === "chunk") js += brotliCompressSync(item.code).length;
    else if (item.fileName.endsWith(".css")) css += brotliCompressSync(item.source).length;
  }
  return { js, css, total: js + css };
};

const rows = [];
for (const [set, libs] of Object.entries(SETS)) {
  for (const [lib, names] of Object.entries(libs)) {
    const r = await measure(lib, names);
    rows.push({ set, lib, ...r });
    console.log(set.padEnd(14), lib.padEnd(8), r);
  }
}
rmSync(tmp, { recursive: true, force: true });

// Not every package exports its package.json, so read the files directly.
const version = (name) =>
  JSON.parse(
    readFileSync(
      name === "sabled"
        ? join(here, "../../packages/sabled/package.json")
        : join(here, "node_modules", name, "package.json"),
      "utf8",
    ),
  ).version;
const result = {
  measured: new Date().toISOString().slice(0, 10),
  method:
    "Vite production build, React external, JS and CSS each Brotli-compressed, each library set up as its docs say.",
  versions: Object.fromEntries(Object.entries(PKG).map(([lib, name]) => [lib, version(name)])),
  rows,
};
const out = process.argv.indexOf("--json");
if (out > 0) writeFileSync(process.argv[out + 1], JSON.stringify(result, null, 2) + "\n");
