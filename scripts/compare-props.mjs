// Lists the props of twenty core components in Ant Design and Mantine, read
// from their type definitions, that Sabled has no prop of the same name for.
// research/prop-decisions.json says what each means for a Sabled user; the
// script fails on a prop without a decision, so a new library version cannot
// add one unnoticed.
//
//   npm ci --prefix bench/compare --ignore-scripts && node scripts/compare-props.mjs [--list]
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { format, resolveConfig } from "prettier";
import ts from "typescript";

// Sabled name: [antd export, Mantine export]
const PAIRS = {
  Button: ["Button", "Button"],
  Input: ["Input", "TextInput"],
  Select: ["Select", "Select"],
  Checkbox: ["Checkbox", "Checkbox"],
  Radio: ["Radio", "Radio"],
  Switch: ["Switch", "Switch"],
  Slider: ["Slider", "Slider"],
  Rating: ["Rate", "Rating"],
  Tabs: ["Tabs", "Tabs"],
  Accordion: ["Collapse", "Accordion"],
  Modal: ["Modal", "Modal"],
  Drawer: ["Drawer", "Drawer"],
  Tooltip: ["Tooltip", "Tooltip"],
  Popover: ["Popover", "Popover"],
  Pagination: ["Pagination", "Pagination"],
  Progress: ["Progress", "Progress"],
  Avatar: ["Avatar", "Avatar"],
  Badge: ["Badge", "Badge"],
  Table: ["Table", "Table"],
  Upload: ["Upload", "FileInput"],
};

const entry = resolve("bench/compare/.props-entry.tsx");
const source =
  `import type { ComponentProps } from "react";\nimport * as A from "antd";\nimport * as M from "@mantine/core";\nimport * as S from "../../packages/sabled/src";\n` +
  `export type DOM = ComponentProps<"span">;\n` +
  Object.entries(PAIRS)
    .map(
      ([name, [a, m]]) =>
        `export type A_${name} = ComponentProps<typeof A.${a}>;\nexport type M_${name} = M.${m}Props;\nexport type S_${name} = ComponentProps<typeof S.${name}>;`,
    )
    .join("\n");
const options = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  skipLibCheck: true,
  noEmit: true,
  types: [],
};
const host = ts.createCompilerHost(options);
const { readFile, fileExists, getSourceFile } = host;
const same = (p) => resolve(p) === entry;
host.fileExists = (p) => same(p) || fileExists.call(host, p);
host.readFile = (p) => (same(p) ? source : readFile.call(host, p));
host.getSourceFile = (p, ...rest) =>
  same(p) ? ts.createSourceFile(p, source, options.target) : getSourceFile.call(host, p, ...rest);
const program = ts.createProgram([entry], options, host);
const checker = program.getTypeChecker();
const file = program.getSourceFile(entry);
const problems = program.getSemanticDiagnostics(file);
if (problems.length)
  throw Error(ts.flattenDiagnosticMessageText(problems[0].messageText, "\n").slice(0, 400));

const types = new Map(
  file.statements
    .filter(ts.isTypeAliasDeclaration)
    .map((node) => [node.name.text, checker.getTypeAtLocation(node)]),
);
// Props the library declares itself: not DOM attributes from @types/react,
// not Mantine's style-system shorthands (mt, bg, …) that every component has.
const props = (key, own) => {
  const type = types.get(key);
  const list = type.isUnion() ? type.types.flatMap((t) => t.getProperties()) : type.getProperties();
  return new Set(
    list
      .filter(
        (p) =>
          !own ||
          (p.declarations ?? []).some((d) => {
            const path = d.getSourceFile().fileName;
            return !/@types\/react|csstype|core\/(Box|styles-api|factory)\//.test(path);
          }),
      )
      // deprecated names and Mantine's __private props are not part of the choice
      .filter((p) => !own || !p.getJsDocTags(checker).some((tag) => tag.name === "deprecated"))
      .map((p) => p.name)
      .filter((n) => !/^(__|aria-|data-|on[A-Z]\w*Capture$)/.test(n)),
  );
};

// plain DOM attributes and handlers that a library happens to declare again
const dom = new Set(
  types
    .get("DOM")
    .getProperties()
    .map((p) => p.name),
);
const found = {};
for (const name of Object.keys(PAIRS)) {
  const ours = props("S_" + name, false);
  if (ours.size < 3) throw Error("Sabled props of " + name + " did not resolve");
  const theirs = {};
  for (const [lib, prefix] of [
    ["antd", "A_"],
    ["mantine", "M_"],
  ]) {
    const own = props(prefix + name, true);
    if (own.size < 3) throw Error(lib + " props of " + name + " did not resolve");
    for (const prop of own)
      if (!dom.has(prop)) if (!ours.has(prop)) (theirs[prop] ??= []).push(lib);
  }
  found[name] = theirs;
}
if (process.argv.includes("--list")) {
  for (const [name, list] of Object.entries(found))
    console.log(
      name + ":",
      Object.entries(list)
        .map(([p, libs]) => p + "(" + libs.map((l) => l[0]).join("") + ")")
        .join(" "),
    );
  process.exit();
}

const decisions = JSON.parse(readFileSync("research/prop-decisions.json", "utf8"));
const KINDS = ["renamed", "recipe", "always", "styling", "later", "no", "internal"];
const lookup = (group, prop) => {
  for (const kind of KINDS) {
    const entry = group?.[kind];
    if (typeof entry === "string" ? entry.split(" ").includes(prop) : entry && prop in entry)
      return { kind, note: typeof entry === "string" ? "" : entry[prop] };
  }
};
const undecided = [];
const rows = {};
const totals = Object.fromEntries(KINDS.map((kind) => [kind, 0]));
for (const [name, list] of Object.entries(found)) {
  rows[name] = [];
  for (const [prop, libs] of Object.entries(list)) {
    const hit = lookup(decisions[name], prop) ?? lookup(decisions.common, prop);
    if (!hit) undecided.push(name + "." + prop + " (" + libs.join(", ") + ")");
    else {
      totals[hit.kind]++;
      rows[name].push({ prop, libs, ...hit });
    }
  }
  for (const [kind, entry] of Object.entries(decisions[name] ?? {}))
    for (const prop of typeof entry === "string" ? entry.split(" ") : Object.keys(entry))
      if (!list[prop]) undecided.push(name + "." + prop + ": " + kind + " entry matches no prop");
}
if (undecided.length) {
  console.error(undecided.join("\n"));
  process.exit(1);
}

const versions = JSON.parse(readFileSync("bench/compare/package.json", "utf8")).dependencies;
const cell = (text) => text.replaceAll("|", "\\|");
const table = (name, kind, head) => {
  const list = rows[name].filter((r) => r.kind === kind);
  if (!list.length) return "";
  return (
    `\n${head}\n\n| Prop | Library | Sabled |\n| --- | --- | --- |\n` +
    list.map((r) => `| \`${r.prop}\` | ${r.libs.join(", ")} | ${cell(r.note)} |`).join("\n") +
    "\n"
  );
};
const count = Object.values(totals).reduce((a, b) => a + b, 0);
const page = `# Prop comparison with Ant Design ${versions.antd} and Mantine ${versions["@mantine/core"]}

Generated by \`node scripts/compare-props.mjs\` from the libraries' type definitions and [prop-decisions.json](prop-decisions.json). Twenty components; DOM attributes, deprecated props and Mantine's style props are left out. A prop with the same name in Sabled is not listed.

| Outcome | Props |
| --- | --- |
| Same feature under another name | ${totals.renamed} |
| Done with a recipe or another component | ${totals.recipe} |
| Sabled always does it | ${totals.always} |
| Looks only: \`className\`, \`classNames\`, \`styles\` or the theme | ${totals.styling} |
| Library plumbing | ${totals.internal} |
| Decided against | ${totals.no} |
| Missing, a candidate for 1.x | ${totals.later} |
| **All** | **${count}** |
${Object.keys(PAIRS)
  .map(
    (name) =>
      `\n## ${name}\n` +
      table(name, "renamed", "Another name:") +
      table(name, "recipe", "Recipe:") +
      table(name, "later", "Missing:") +
      table(name, "no", "Decided against:"),
  )
  .join("")}`;
// formatted like the committed copy, so an unchanged run leaves the checkout clean
const out = "research/prop-comparison.md";
writeFileSync(out, await format(page, { ...(await resolveConfig(out)), filepath: out }));
console.log(Object.keys(PAIRS).length, "components,", count, "props:", totals);
