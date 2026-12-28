import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";
import postcss from "rollup-plugin-postcss";
import external from "rollup-plugin-peer-deps-external";
import tailwindcss from "@tailwindcss/postcss";
import autoprefixer from "autoprefixer";
import slim from "./scripts/postcss-slim.mjs";
import hostLayer from "./scripts/postcss-host-layer.mjs";
import { fileURLToPath } from "node:url";

const injectStyle = fileURLToPath(new URL("./src/utils/injectStyle.ts", import.meta.url))
  .split("\\")
  .join("/");

const externals = ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "tslib"];

// Components use hooks and touch the DOM: mark every module as client-only
// for React Server Components frameworks (Next.js App Router).
const banner = '"use client";';

const css = () =>
  postcss({
    extract: false,
    // Prepend to <head> (see src/utils/injectStyle.ts) so the host app's CSS
    // (theme tokens, className overrides) takes precedence over ours.
    inject: (cssVariable) =>
      `import injectStyle from ${JSON.stringify(injectStyle)};
injectStyle(${cssVariable});`,
    // cssnano's calc pass cannot parse Tailwind v4's calc(infinity * 1px)
    minimize: { preset: ["default", { calc: false }] },
    plugins: [tailwindcss, slim, autoprefixer, hostLayer],
  });

// Terser drops unknown directives, so add "use client" after minifying.
const useClient = () => ({
  name: "use-client",
  renderChunk: (code) => ({
    code: `${banner}
${code}`,
    map: null,
  }),
});

const plugins = (ts) => [
  external(),
  resolve(),
  commonjs(),
  typescript(ts),
  css(),
  // one worker: terser's worker-thread pool crashed the Windows release
  // build now and then (0xC0000005 access violation)
  terser({ maxWorkers: 1 }),
  useClient(),
];

export default [
  // ESM, one file per module: bundlers keep only the components you import,
  // and each component injects only its own CSS (plus the shared base once).
  {
    input: ["src/index.ts", "src/hooks/index.ts", "src/locales/index.ts"],
    output: {
      dir: "dist/esm",
      format: "esm",
      preserveModules: true,
      preserveModulesRoot: "src",
    },
    plugins: plugins({
      tsconfig: "./tsconfig.build.json",
      declaration: true,
      declarationDir: "dist/esm",
      outDir: "dist/esm",
    }),
    external: externals,
  },
  // CommonJS, single file, for require() users.
  {
    input: "src/index.ts",
    output: { file: "dist/index.cjs.js", format: "cjs" },
    plugins: plugins({ tsconfig: "./tsconfig.build.json", declaration: false, outDir: "dist" }),
    external: externals,
  },
  {
    input: "src/hooks/index.ts",
    output: { file: "dist/hooks.cjs.js", format: "cjs" },
    plugins: plugins({ tsconfig: "./tsconfig.build.json", declaration: false, outDir: "dist" }),
    external: externals,
  },
  {
    input: "src/locales/index.ts",
    output: { file: "dist/locales.cjs.js", format: "cjs" },
    plugins: plugins({ tsconfig: "./tsconfig.build.json", declaration: false, outDir: "dist" }),
    external: externals,
  },
];
