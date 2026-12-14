import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { resolve, join } from "node:path";
import { execFileSync } from "node:child_process";
import ts from "typescript";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { solutions } from "./skill-cases.mjs";
mkdirSync("dist", { recursive: true });
const dir = mkdtempSync(resolve("dist/examples-"));
try {
  const archive = execFileSync(
    process.execPath,
    [
      process.env.npm_execpath,
      "pack",
      "-w",
      "sabled",
      "--ignore-scripts",
      "--silent",
      "--pack-destination",
      dir,
    ],
    { encoding: "utf8" },
  ).trim();
  const target = join(dir, "node_modules/sabled");
  mkdirSync(target, { recursive: true });
  execFileSync("tar", ["-xf", join(dir, archive), "-C", target, "--strip-components=1"]);
  const { standalone } = JSON.parse(readFileSync("apps/docs/public/sabled-api.json", "utf8"));
  const files = Object.entries({ ...standalone, ...solutions }).map(([name, code]) => {
    const file = join(dir, name + ".tsx");
    writeFileSync(file, code);
    return file;
  });
  const program = ts.createProgram(files, {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2020,
  });
  const errors = ts.getPreEmitDiagnostics(program);
  if (errors.length) {
    console.error(
      ts.formatDiagnostics(errors, {
        getCanonicalFileName: (f) => f,
        getCurrentDirectory: () => dir,
        getNewLine: () => "\n",
      }),
    );
    process.exitCode = 1;
  } else {
    const require = createRequire(import.meta.url);
    for (const file of files) {
      const compiled = file + ".cjs";
      const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
        fileName: file,
        compilerOptions: {
          jsx: ts.JsxEmit.ReactJSX,
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2020,
        },
      });
      writeFileSync(compiled, outputText);
      try {
        renderToString(createElement(require(compiled).default));
      } catch (cause) {
        throw new Error("SSR failed for " + file, { cause });
      }
    }
    console.log(files.length + " standalone examples passed TypeScript and SSR");
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
