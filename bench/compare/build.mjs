// Bundles one benchmark entry with React in production mode, as an IIFE that
// can be dropped into a blank page. HeroUI's stylesheet is compiled by
// Tailwind the way its docs set it up.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import tailwind from "@tailwindcss/vite";
import { build } from "vite";

const here = dirname(fileURLToPath(import.meta.url));
const tmp = join(here, ".entries");

export const cleanEntries = () => rmSync(tmp, { recursive: true, force: true });

export const bundleEntry = async (source, heroui = false) => {
  cleanEntries();
  mkdirSync(tmp, { recursive: true });
  writeFileSync(join(tmp, "entry.jsx"), source);
  writeFileSync(
    join(tmp, "heroui.css"),
    `@import "tailwindcss" source(none);\n@source "./";\n@import "@heroui/styles";\n`,
  );
  const [out] = await build({
    configFile: false,
    root: here,
    logLevel: "error",
    plugins: heroui ? [tailwind()] : [],
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    // Every library resolves the same React as the page itself.
    resolve: { dedupe: ["react", "react-dom"] },
    build: {
      write: false,
      cssCodeSplit: false,
      lib: { entry: join(tmp, "entry.jsx"), name: "Bench", formats: ["iife"], fileName: "bench" },
    },
  });
  let js = "";
  let css = "";
  for (const item of out.output) {
    if (item.type === "chunk") js += item.code;
    else if (item.fileName.endsWith(".css")) css += item.source;
  }
  return { js, css };
};
