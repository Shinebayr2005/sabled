// Generates src/generated/props.json from sabled's TypeScript sources, so the
// docs' API tables always match the real props (names, types, defaults).
//   node scripts/gen-props.mjs   (runs before dev/build)
import { withCustomConfig } from "react-docgen-typescript";
import { generateReference } from "./gen-reference.mjs";
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const docs = dirname(dirname(fileURLToPath(import.meta.url)));
const lib = join(docs, "..", "..", "packages", "sabled");
const componentsDir = join(lib, "src", "components");

const parser = withCustomConfig(join(lib, "tsconfig.json"), {
  savePropValueAsString: true,
  shouldExtractLiteralValuesFromEnum: true,
  shouldExtractValuesFromUnion: true,
  shouldRemoveUndefinedFromOptional: true,
  // Keep sabled's own props; drop the hundreds inherited from HTML/ARIA types.
  propFilter: (prop) => !prop.parent || !/node_modules/.test(prop.parent.fileName),
});

const files = readdirSync(componentsDir)
  .sort()
  .flatMap((dir) =>
    readdirSync(join(componentsDir, dir))
      .sort()
      .filter((f) => /^[A-Z].*\.tsx$/.test(f))
      .map((f) => join(componentsDir, dir, f)),
  );

/** Readable type: unions of literals are spelled out ("sm" | "md" | "lg"). */
const typeOf = (t) => {
  // keep React's aliases instead of their expanded unions
  if (t.raw && /^(React\.)?ReactNode$/.test(t.raw)) return "ReactNode";
  if (t.raw && /^(React\.)?ElementType/.test(t.raw)) return "ElementType";
  if (t.name === "enum" && t.value?.some((v) => v.value === "ReactPortal"))
    // "a node, or a function that returns one" keeps both halves
    return t.raw?.includes("=>") ? t.raw.replaceAll("React.", "") : "ReactNode";
  if (t.name === "enum" && Array.isArray(t.value)) {
    const values = [...new Set(t.value.map((v) => v.value))];
    // `boolean` shows up as the union true | false
    if (values.length === 2 && values.includes("true") && values.includes("false"))
      return "boolean";
    return values.join(" | ");
  }
  if (t.raw && !/^\w+$/.test(t.raw)) return t.raw;
  return t.name;
};

/** Quote string defaults when the type is a union of string literals. */
const defaultOf = (p) => {
  const v = p.defaultValue?.value;
  if (v == null) return undefined;
  // texts are kept in English here: t("Close") is "Close", in the page's language
  const s = String(v)
    .replace(/\b(?:t|word)\(\s*("[^"]*"),?\s*\)/g, (all, text) =>
      all === v ? JSON.parse(text) : text,
    )
    .replace(/^pageLocale\(\)( \?\? "?([^"]*)"?)?$/, "$2");
  if (!s && v) return undefined; // the page's language, which has no value here
  const literalUnion = p.type.name === "enum" && p.type.value?.some((x) => /^"/.test(x.value));
  return literalUnion && !/^["'`]/.test(s) ? `"${s}"` : s;
};

const out = {};
for (const doc of parser.parse(files)) {
  if (doc.tags?.internal !== undefined || doc.description?.startsWith("@internal")) continue;
  if (doc.displayName === "NativeSelect" || !/^[A-Z]/.test(doc.displayName)) continue; // skip hooks such as useRadioGroup
  out[doc.displayName] = Object.values(doc.props)
    .filter((p) => !p.tags?.deprecated && !p.description?.startsWith("@deprecated"))
    .map((p) => ({
      name: p.name,
      type: typeOf(p.type),
      default: defaultOf(p),
      required: p.required,
      description: p.description || "",
    }))
    .sort((a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name, "en"));
}

mkdirSync(join(docs, "src", "generated"), { recursive: true });
writeFileSync(join(docs, "src", "generated", "props.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`gen-props: ${Object.keys(out).length} components`);
generateReference(docs, lib, out);

// Mongolian descriptions live in src/props-mn.json, keyed by the English text.
// Report the ones a JSDoc change left without a translation.
const mn = JSON.parse(readFileSync(join(docs, "src", "props-mn.json"), "utf8"));
const common = JSON.parse(readFileSync(join(docs, "src", "common-props.json"), "utf8"));
const missing = new Set(
  [
    ...Object.values(out)
      .flat()
      .map((p) => p.description),
    ...Object.values(common),
  ].filter((d) => d && !(d in mn)),
);
if (missing.size)
  console.warn(
    `gen-props: ${missing.size} prop descriptions have no Mongolian text in src/props-mn.json:\n` +
      [...missing].map((d) => `  - ${d}`).join("\n"),
  );
