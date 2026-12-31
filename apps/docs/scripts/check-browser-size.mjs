import { brotliCompressSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { build } from "vite";

// CI builds on Linux, where the bundles come out up to about 200 B larger: ask
// for that room elsewhere, so a full bundle fails here and not after the push.
const room = process.platform === "linux" ? 0 : 250;

const sheet = readFileSync("packages/sabled/dist/styles.css");
const compressed = brotliCompressSync(sheet).length;
console.log("Static stylesheet", { raw: sheet.length, brotli: compressed });
if (!sheet.length || sheet.length > 210000 || compressed > 24800) process.exitCode = 1;

// Measure the public browser export, excluding React supplied by the host.
// Each asset travels separately, so compress JS and CSS independently.
for (const [name, limit] of [
  ["Button", 7800],
  ["Select", 16950],
  ["DataTable", 24700],
  ["Form, Input, Select, Button, DataTable, Modal", 35300],
  ["*", 174400],
]) {
  const entry = "sabled-size.js";
  const [bundle] = await build({
    configFile: false,
    logLevel: "error",
    plugins: [
      {
        name: "sabled-size",
        resolveId: (id) => (id.endsWith(entry) ? "\0" + entry : null),
        load: (id) =>
          id === "\0" + entry
            ? `export ${name === "*" ? "*" : "{ " + name + " }"} from "sabled";`
            : null,
      },
    ],
    build: {
      write: false,
      lib: { entry, name: "Sabled", formats: ["iife"], fileName: "sabled" },
      rollupOptions: {
        output: { globals: (id) => id.replace(/[^a-z]/g, "_") },
        external: /^react(?:-dom)?(?:\/|$)/,
      },
    },
  });
  let js = 0;
  let css = 0;
  let raw = 0,
    registrations = 0;
  for (const item of bundle.output) {
    if (item.type === "chunk") js += brotliCompressSync(item.code).length;
    else if (item.fileName.endsWith(".css")) {
      css += brotliCompressSync(item.source).length;
      raw += Buffer.byteLength(item.source);
      registrations += (item.source.toString().match(/@property /g) ?? []).length;
    }
  }
  console.log(name, { js, css, total: js + css, raw, registrations, limit });
  if (!js || !css || js + css > limit - (limit > 20000 ? room : 0)) process.exitCode = 1;
}
