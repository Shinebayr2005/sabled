import { brotliCompressSync } from "node:zlib";
import { build } from "vite";

// Measure the public browser export, excluding React supplied by the host.
// Each asset travels separately, so compress JS and CSS independently.
for (const [name, limit] of [
  ["Button", 5500],
  ["*", 151000],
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
          id === "\0" + entry ? `export ${name === "*" ? "*" : "{ Button }"} from "sabled";` : null,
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
  for (const item of bundle.output) {
    if (item.type === "chunk") js += brotliCompressSync(item.code).length;
    else if (item.fileName.endsWith(".css")) css += brotliCompressSync(item.source).length;
  }
  console.log(name, { js, css, total: js + css, limit });
  if (!js || !css || js + css > limit) process.exitCode = 1;
}
