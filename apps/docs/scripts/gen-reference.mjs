import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { pages } from "../src/nav.ts";

export function generateReference(docs, lib, props) {
  const version = JSON.parse(readFileSync(join(lib, "package.json"), "utf8")).version;
  const entry = join(lib, "src/index.ts");
  const program = ts.createProgram([entry], {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    target: ts.ScriptTarget.ES2020,
    skipLibCheck: true,
  });
  const checker = program.getTypeChecker();
  const symbols = checker.getExportsOfModule(
    checker.getSymbolAtLocation(program.getSourceFile(entry)),
  );
  const names = symbols
    .filter((symbol) => {
      const target =
        symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
      return target.flags & ts.SymbolFlags.Value;
    })
    .map((s) => s.name)
    .sort();
  const flags =
    ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;
  const signatures = [];
  const types = [];
  for (const symbol of symbols) {
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const decl = target.declarations?.[0];
    if (!decl) continue;
    if (target.flags & ts.SymbolFlags.Type && !(target.flags & ts.SymbolFlags.Value)) {
      types.push(decl.getText());
    }
    if (/^[a-z]/.test(symbol.name) && target.flags & ts.SymbolFlags.Value) {
      const type = checker.getTypeOfSymbolAtLocation(target, decl);
      const calls = type
        .getCallSignatures()
        .map((sig) => symbol.name + checker.signatureToString(sig, decl, flags));
      const methods = type.getProperties().flatMap((m) => {
        const t = checker.getTypeOfSymbolAtLocation(m, m.valueDeclaration ?? decl);
        return t
          .getCallSignatures()
          .map((sig) => symbol.name + "." + m.name + checker.signatureToString(sig, decl, flags));
      });
      signatures.push(...calls, ...methods);
    }
  }
  const samples = JSON.parse(readFileSync(join(docs, "scripts/component-examples.json"), "utf8"));
  const standalone = Object.fromEntries(
    names
      .filter((name) => /^[A-Z]/.test(name))
      .map((name) => {
        if (!samples[name]) throw Error("Missing standalone demo for " + name);
        const example = samples[name];
        const { outside, setup, jsx } = typeof example === "string" ? { jsx: example } : example;
        return [
          name,
          [
            'import * as S from "sabled";',
            outside,
            "export default function Demo() {",
            setup && "  " + setup,
            "  return (",
            "    " + jsx,
            "  );",
            "}",
          ]
            .filter(Boolean)
            .join("\n"),
        ];
      }),
  );
  const examples = [];
  for (const page of pages.filter((p) => p.component)) {
    const file = join(docs, "src/pages/components", page.title + "Docs.tsx");
    if (!ts.sys.fileExists(file)) continue;
    const src = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const snippets = [];
    function scan(node) {
      if (ts.isJsxAttribute(node) && node.name.getText() === "code" && node.initializer) {
        const value = ts.isJsxExpression(node.initializer)
          ? node.initializer.expression
          : node.initializer;
        if (value && ts.isStringLiteralLike(value)) snippets.push(value.text);
      }
      ts.forEachChild(node, scan);
    }
    scan(src);
    if (snippets.length)
      examples.push(
        "### " + page.title + " (" + page.path + ")\n" + snippets.slice(0, 2).join("\n\n"),
      );
  }
  writeFileSync(
    join(docs, "public/sabled-api.json"),
    JSON.stringify(
      {
        version,
        exports: names,
        signatures,
        types,
        props: Object.fromEntries(
          names.filter((name) => props[name]).map((name) => [name, props[name]]),
        ),
        examples,
        standalone,
      },
      null,
      2,
    ),
  );
  for (const name of names.filter((name) => /^[A-Z]/.test(name))) {
    if (!props[name]) throw new Error("Missing API documentation for " + name);
  }
  const origin = new URL(process.env.DOCS_ORIGIN || "https://sabled.vercel.app").origin;
  const summary = [
    "# Sabled UI " + version,
    "> React + TypeScript. For a local build install npm i ./sabled-" +
      version +
      ".tgz. For the published version use npm i sabled. Check the installed version before using new APIs. No provider or CSS import required.",
    "Use named imports from sabled. In Next.js put interactive code in a client component.",
    "Call confirm and message in event handlers. Await confirm and stop on cancellation.",
    "Use visible labels or aria-label for icon buttons. Keep keyboard focus visible.",
    "[Detailed props and example](" + origin + "/llms-full.txt)",
    "[Machine-readable API](" + origin + "/sabled-api.json)",
    "Use Select with native. NativeSelect and the deprecated 0.7.1 aliases were removed in 0.7.2.",
    "## Public runtime exports",
    names.join(", "),
    "## Component references with props and runnable TSX",
    Object.keys(standalone)
      .map((name) => "- [" + name + "](" + origin + "/api/" + name + ".json)")
      .join("\n"),
    "## Guides and components",
    pages.map((p) => "- [" + p.title + "](" + origin + p.path + ") | " + p.description).join("\n"),
  ].join("\n\n");
  const details = names
    .filter((name) => props[name]?.length)
    .map(
      (name) =>
        "## " +
        name +
        "\n" +
        props[name]
          .map(
            (p) =>
              "- " +
              p.name +
              (p.required ? ": " : "?: ") +
              p.type +
              (p.default != null ? " (default " + p.default + ")" : "") +
              (p.description ? " | " + p.description : ""),
          )
          .join("\n"),
    );
  const example = readFileSync(join(docs, "src/components/OrderQueue.tsx"), "utf8");
  writeFileSync(join(docs, "public/llms.txt"), summary + "\n");
  writeFileSync(
    join(docs, "public/llms-full.txt"),
    [
      summary,
      "## Order approval example",
      "```tsx\n" + example + "\n```",
      "## Component-specific props\nOptional props use ?. Native HTML props may be omitted. Check the installed TypeScript declarations for inherited props, overloads and named types.",
      ...details,
      "## Hooks and imperative APIs",
      ...signatures,
      "## Public TypeScript declarations",
      ...types,
      "## Documentation snippets (some refer to surrounding demo state)",
      ...examples,
      ...Object.entries(standalone).map(
        ([name, code]) => "## " + name + "\n```tsx\n" + code + "\n```",
      ),
      "## Standalone blocks",
      ...["Dashboard", "SignIn", "Settings"].map((name) =>
        readFileSync(join(docs, "src/blocks", name + ".tsx"), "utf8"),
      ),
    ].join("\n\n") + "\n",
  );
}
