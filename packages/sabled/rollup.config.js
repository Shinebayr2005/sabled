import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";
import postcss from "rollup-plugin-postcss";
import external from "rollup-plugin-peer-deps-external";
import tailwindcss from "@tailwindcss/postcss";
import autoprefixer from "autoprefixer";

export default {
  input: "src/index.ts",
  output: [
    {
      file: "dist/index.cjs.js",
      format: "cjs",
    },
    {
      file: "dist/index.esm.js",
      format: "esm",
    },
  ],
  plugins: [
    external(),
    resolve(),
    commonjs(),
    typescript({
      tsconfig: "./tsconfig.build.json",
      declaration: true,
      declarationDir: "./dist",
    }),
    postcss({
      extract: false,
      // Insert at the top of <head> so the host app's CSS (theme tokens, utility
      // overrides passed via className) always takes precedence over ours.
      inject: { insertAt: "top" },
      // cssnano's calc pass cannot parse Tailwind v4's calc(infinity * 1px)
      minimize: { preset: ["default", { calc: false }] },
      plugins: [tailwindcss, autoprefixer],
    }),
    terser(),
  ],
  external: ["react", "react-dom", "tslib"],
};
