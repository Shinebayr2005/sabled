#!/usr/bin/env node
// Offline Sabled API lookup for AI agents. No dependencies; Node 18+.
//   node scripts/lookup.mjs                 -> version and every export
//   node scripts/lookup.mjs Select          -> props, TSX example, signatures
//   node scripts/lookup.mjs ThemeOptions    -> exported type declaration
//   node scripts/lookup.mjs --search date   -> exports and types matching "date"
// Options: --version <v> (stop if the reference differs), --api <file> (use another reference).
import { fileURLToPath } from "node:url";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { gunzipSync } from "node:zlib";

// Keep the same offline search and result format in the npm CLI and copied skills.
const intents = [
  ["хүснэгт|өгөгдлийн хүснэгт|data table|paged orders", "DataTable", "Table"],
  ["батлах|зөвшөөрөх|order approval|confirm deletion", "confirm", "Button", "message"],
  ["олон сонголт|олон сонголттой|хот сонгох|multi select|multiselect", "Select", "CheckboxGroup"],
  ["хайлт|хайх|search input", "SearchInput", "Autocomplete"],
  ["огноо|өдөр сонгох|date picker", "DatePicker", "Calendar"],
  ["хугацааны интервал|огнооны интервал|date range", "DateRangePicker"],
  ["нэвтрэх|бүртгэл|бүртгэлийн форм|login form|sign up", "Form", "Input", "Button"],
  ["цонх|харилцах цонх|dialog", "Modal", "Drawer"],
  ["мэдэгдэл|toast|notification message", "message", "notification"],
  ["график|диаграмм|line chart", "LineChart", "BarChart"],
  ["хуудаслалт|page navigation", "Pagination", "DataTable"],
  ["файл оруулах|файл хуулах|file upload", "Upload", "Dropzone"],
  ["шүүлтүүр|filter bar", "FilterBar", "DataTable"],
  ["өнгөний горим|харанхуй горим|dark mode", "ThemeToggle", "setTheme"],
  ["цэс|navigation menu", "Menu", "Dropdown", "Navbar"],
  ["хажуу цэс|side navigation", "Sidebar", "Drawer"],
  ["ачаалж байна|loading state", "Skeleton", "Spinner"],
  ["хоосон төлөв|empty state", "Empty", "Result"],
  ["алдаа|error boundary", "ErrorBoundary", "ErrorFallback"],
  ["засварлах мөр|editable rows", "DataTable", "Editable"],
  ["товч|хадгалах|save button", "Button"],
  ["идэвхжүүлэх|унтраалга|toggle setting", "Switch"],
];
const normalize = (s) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .trim()
    .replace(/[-_\s]+/g, " ");

function lookup(args, json = false) {
  function fail(message, code = "INVALID_ARGUMENT", extra = {}) {
    console.error(
      json ? JSON.stringify({ schemaVersion: 1, error: { code, message, ...extra } }) : message,
    );
    process.exitCode = 1;
    throw new LookupFailure();
  }
  const take = (flag) => {
    const i = args.indexOf(flag);
    if (i < 0) return undefined;
    const value = args[i + 1];
    if (!value || value.startsWith("--")) fail("Expected a value after " + flag);
    args.splice(i, 2);
    return value;
  };

  const wanted = take("--version");
  const search = take("--search");
  const flagPath = take("--api");
  const [name, legacyPath] = args;
  if (search !== undefined && !normalize(search)) fail("Empty search");
  const apiPath = flagPath ?? legacyPath;

  if (apiPath && !existsSync(apiPath)) fail("Reference not found: " + apiPath);

  // Installed version of the consuming app, found from the current directory.
  // sabled 0.9.10+ ships its own reference, which always matches that version.
  let installed;
  let installedDir;
  try {
    const require = createRequire(join(process.cwd(), "noop.js"));
    const manifest = require.resolve("sabled/package.json");
    installed = JSON.parse(readFileSync(manifest, "utf8")).version;
    installedDir = dirname(manifest);
  } catch {
    installed = undefined;
  }

  const candidates = [
    apiPath,
    installedDir && join(installedDir, "skill/references/sabled-api.json.gz"),
    new URL("../references/sabled-api.json", import.meta.url),
    new URL("../references/sabled-api.json.gz", import.meta.url),
    new URL("../../../apps/docs/public/sabled-api.json", import.meta.url),
  ].filter(Boolean);
  const source = candidates.find((c) => existsSync(c));
  if (!source)
    fail(
      "No Sabled reference found. Reinstall the skill (npx sabled skill) or pass --api <file>. " +
        "Download: https://sabled.vercel.app/sabled-api.json",
    );
  const raw = readFileSync(source);
  const api = JSON.parse(
    String(source).endsWith(".gz") ? gunzipSync(raw).toString() : raw.toString(),
  );

  if (wanted && wanted !== api.version)
    fail(
      "Version mismatch: reference " +
        api.version +
        ", installed " +
        wanted +
        ". Check the installed declarations in node_modules/sabled/dist/esm.",
      "VERSION_MISMATCH",
    );
  const notes = [];
  if (!wanted && installed && installed !== api.version)
    notes.push(
      "Reference is " +
        api.version +
        " but the app has sabled " +
        installed +
        ". Confirm props in node_modules/sabled/dist/esm before relying on them.",
    );
  if (!installed && !wanted)
    notes.push("sabled is not installed here. Run npm i sabled (React 18 or 19).");
  for (const note of notes) console.error("note:", note);

  const metadata = {
    schemaVersion: 1,
    version: api.version,
    packageVersion: api.version,
    installed: installed ?? null,
    source: apiPath ? "override" : typeof source === "string" ? "installed" : "bundled",
    notes,
  };
  const typeName = (decl) => /(?:interface|type|enum)\s+(\w+)/.exec(decl)?.[1];
  const types = new Map((api.types ?? []).map((d) => [typeName(d), d]));

  if (search) {
    const q = normalize(search);
    const ranked = intents
      .flatMap(([terms, ...names]) => {
        const score = Math.max(
          0,
          ...terms
            .split("|")
            .map((term) =>
              q === term
                ? 1000
                : (" " + q + " ").includes(" " + term + " ") && term.length >= 4
                  ? term.length
                  : 0,
            ),
        );
        return score ? names.map((name) => ({ name, score })) : [];
      })
      .sort((a, b) => b.score - a.score)
      .map((x) => x.name)
      .filter((n) => api.exports.includes(n));
    const hit = (n) => normalize(n).includes(q);
    const matches = [
      ...new Set([
        ...api.exports.filter((n) => n.toLowerCase() === q),
        ...ranked,
        ...api.exports.filter(hit),
      ]),
    ];
    const byProp = api.exports.filter(
      (n) => !hit(n) && (api.props[n] ?? []).some((p) => hit(p.name ?? "")),
    );
    console.log(
      JSON.stringify(
        {
          ...metadata,
          exports: matches,
          top: [...new Set([...matches, ...byProp])].slice(0, 3),
          types: [...types.keys()].filter((n) => n && hit(n)),
          exportsWithMatchingProp: byProp,
        },
        null,
        2,
      ),
    );
  } else if (!name) {
    console.log(api.version, api.exports.join(", "));
  } else if (api.exports.includes(name)) {
    const signatures = api.signatures.filter(
      (s) => s.startsWith(name + "(") || s.startsWith(name + ".") || s.startsWith(name + "<"),
    );
    console.log(
      JSON.stringify(
        {
          ...metadata,
          name,
          import: "import { " + name + ' } from "sabled";',
          required: (api.props[name] ?? []).filter((p) => p.required).map((p) => p.name),
          callbacks: (api.props[name] ?? [])
            .filter((p) => /^on[A-Z]/.test(p.name))
            .map((p) => p.name),
          relatedTypes: [
            ...new Set(
              (api.props[name] ?? [])
                .flatMap((p) => p.type?.match(/\b[A-Z]\w*/g) ?? [])
                .filter((t) => types.has(t)),
            ),
          ],
          props: api.props[name],
          example: api.standalone[name],
          signatures,
        },
        null,
        2,
      ),
    );
  } else if (types.has(name)) {
    console.log(JSON.stringify({ ...metadata, name, declaration: types.get(name) }, null, 2));
  } else {
    const lower = name.toLowerCase();
    const near = [...api.exports, ...types.keys()].filter(
      (n) => n && (n.toLowerCase().includes(lower) || lower.includes(n.toLowerCase())),
    );
    fail(
      "Unknown Sabled export " + name + (near.length ? ". Similar: " + near.join(", ") : ""),
      "UNKNOWN_EXPORT",
      { suggestions: near },
    );
  }
}
class LookupFailure extends Error {}
export function runLookup(args, json = false) {
  try {
    lookup(args, json);
  } catch (error) {
    if (error instanceof LookupFailure) return;
    console.error(
      json
        ? JSON.stringify({
            schemaVersion: 1,
            error: { code: "BAD_REFERENCE", message: error.message },
          })
        : error.message,
    );
    process.exitCode = 1;
  }
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url))
  runLookup(process.argv.slice(2));
