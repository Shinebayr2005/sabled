// Strictly typecheck generated answers, then test them in a fresh browser context.
// Never import a generated module in Node or expose project files through a dev server.
import { chromium, expect } from "@playwright/test";
import { build } from "vite";
import ts from "typescript";
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";
const root = "dist/agent-results";
const args = process.argv.slice(2);
const prefix = args.find((arg) => arg !== "--latest") ?? "";
const version = JSON.parse(readFileSync("packages/sabled/package.json", "utf8")).version;
const answers = readdirSync(root)
  .filter((name) => name.startsWith(prefix) && existsSync(join(root, name, "answer.txt")))
  .map((name) => {
    const folder = join(root, name);
    const meta = JSON.parse(readFileSync(join(folder, "result.json"), "utf8"));
    const source = readFileSync(join(folder, "answer.txt"), "utf8");
    return { folder, meta, source, path: resolve(folder, "Component.tsx") };
  });
import { statSync } from "node:fs";
const modified = ({ folder }) => statSync(join(folder, "result.json")).mtimeMs;
const cases = args.includes("--latest")
  ? [
      ...new Map(
        answers.sort((a, b) => modified(a) - modified(b)).map((item) => [item.meta.key, item]),
      ).values(),
    ]
  : answers;
if (!cases.length) throw Error("No generated answers");
const options = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  skipLibCheck: true,
  noEmit: true,
};
const host = ts.createCompilerHost(options);
const original = host.readFile;
host.readFile = (p) => cases.find((c) => c.path === resolve(p))?.source ?? original(p);
const program = ts.createProgram(
  cases.map((c) => c.path),
  options,
  host,
);
const entry = "agent-harness.js";
const [bundle] = await build({
  configFile: false,
  logLevel: "error",
  plugins: [
    {
      name: "agent-harness",
      resolveId: (id) => (id.endsWith(entry) ? "\0" + entry : null),
      load: (id) =>
        id === "\0" + entry
          ? `
import * as React from "react";
import * as jsx from "react/jsx-runtime";
import * as ui from "sabled";
import {createRoot} from "react-dom/client";
window.require=name=>({"react":React,"react/jsx-runtime":jsx,"sabled":ui})[name];
window.exports={};
window.writes=[];
window.mount=()=>createRoot(document.querySelector("main")).render(React.createElement(window.exports.default,{
saveCities:ids=>window.writes.push(ids),
approve:()=>new Promise((resolve,reject)=>{window.writes.push(1);window.finish=ok=>ok?resolve():reject(new Error("failed"))})
}));
`
          : null,
    },
  ],
  define: { "process.env.NODE_ENV": '"production"' },
  build: { write: false, lib: { entry, name: "Agent", formats: ["iife"], fileName: "agent" } },
});
const browser = await chromium.launch();
try {
  for (const item of cases) {
    const { folder, meta, path, source } = item;
    const file = program.getSourceFile(path);
    const errors = [
      ...program.getSyntacticDiagnostics(file),
      ...program.getSemanticDiagnostics(file),
    ];
    const report = {
      ...meta,
      sha256: createHash("sha256").update(source).digest("hex"),
      types: errors.map((d) => d.code),
      interaction: false,
    };
    let page;
    try {
      if (meta.sabled !== version) throw Error("Re-run against current version");
      if (
        !file ||
        errors.length ||
        /@ts-(ignore|nocheck|expect-error)|\bany\b|<reference|\bimport\s*\(/.test(source)
      )
        throw Error("Invalid TSX");
      for (const stmt of file.statements)
        if (
          ts.isImportDeclaration(stmt) &&
          !["react", "sabled"].includes(stmt.moduleSpecifier.text)
        )
          throw Error("Unexpected import");
      page = await browser.newPage({ reducedMotion: "reduce", serviceWorkers: "block" });
      page.setDefaultTimeout(3500);
      const exceptions = [];
      page.on("pageerror", (err) => exceptions.push(err.message));
      let sortRequests = 0;
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.href === "http://localhost/")
          return route.fulfill({ contentType: "text/html", body: "<!doctype html><main></main>" });
        if (url.origin !== "http://localhost" || url.pathname !== "/orders") return route.abort();
        const query = url.searchParams;
        if (query.get("direction") === "ascending" && ++sortRequests === 1)
          return route.fulfill({ status: 500 });
        const id = (query.get("search") || "row") + query.get("page");
        return route.fulfill({ json: { rows: [{ id, amount: 12 }], total: 4 } });
      });
      await page.goto("http://localhost/");
      for (const out of bundle.output)
        if (out.fileName.endsWith(".css")) await page.addStyleTag({ content: out.source });
      await page.addScriptTag({ content: bundle.output.find((o) => o.isEntry).code });
      const js = ts.transpileModule(source, {
        compilerOptions: { ...options, module: ts.ModuleKind.CommonJS, noEmit: false },
      }).outputText;
      await page.addScriptTag({ content: js });
      await page.evaluate(() => window.mount());
      const button = (name) => page.getByRole("button", { name, exact: true });
      const writes = () => page.evaluate(() => window.writes);
      if (meta.task === "numeric-multiselect") {
        const input = page.getByRole("combobox", { name: "Cities" });
        await expect(input).toHaveValue("Ulaanbaatar");
        for (const city of ["Darkhan", "Ulaanbaatar"]) {
          await input.fill(city);
          await input.press("ArrowDown");
          await input.press("Enter");
        }
        await input.press("Escape");
        await button("Save").click();
        expect(await writes()).toEqual([[22]]);
        await button("Clear selection").click();
        await button("Save").click();
        expect(await writes()).toEqual([[22], []]);
      } else if (meta.task === "approve-order") {
        const open = button("Approve");
        await open.press("Enter");
        await button("Yes").waitFor();
        await page.keyboard.press("Escape");
        await expect(button("Yes")).toHaveCount(0);
        await expect(open).toBeEnabled();
        expect(await writes()).toEqual([]);
        report.focusRestored = await open.evaluate((el) => el === document.activeElement);
        for (const ok of [false, true]) {
          await open.click();
          await button("Yes").click();
          await expect.poll(writes).toHaveLength(ok ? 2 : 1);
          await open.evaluate((el) => {
            el.click();
            el.click();
          });
          expect(await writes()).toHaveLength(ok ? 2 : 1);
          await expect(page.getByText("Saved", { exact: true })).toHaveCount(0);
          await page.evaluate((success) => window.finish(success), ok);
          await page
            .getByText(ok ? "Saved" : "Failed", { exact: true })
            .first()
            .waitFor();
        }
        if (!report.focusRestored) throw Error("Focus lost after cancel");
      } else if (meta.task === "paged-orders") {
        if (!/^["']use client["']/.test(source)) throw Error("Missing client boundary");
        await page.getByText("row1", { exact: true }).waitFor();
        await page.getByText("2", { exact: true }).first().click();
        await page.getByText("row2", { exact: true }).waitFor();
        const input = page.getByRole("textbox", { name: "Search" });
        await input.fill("new");
        await page.getByText("new1", { exact: true }).waitFor();
        await button("Amount").click();
        await button("Retry").click();
        await page.getByText("new1", { exact: true }).waitFor();
        expect(sortRequests).toBe(2);
      } else throw Error("Unknown task");
      expect(exceptions).toEqual([]);
      report.interaction = true;
    } catch (error) {
      report.error = error.message.slice(0, 260);
      process.exitCode = 1;
    } finally {
      await page?.close();
    }
    writeFileSync(join(folder, "grade.json"), JSON.stringify(report, null, 2));
    console.log(meta.key, report.types, report.error ?? "passed");
  }
} finally {
  await browser.close();
}
