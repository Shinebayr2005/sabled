#!/usr/bin/env node
// Offline Sabled API lookup for AI agents. No dependencies; Node 18+.
//   node scripts/lookup.mjs                 -> version and every export
//   node scripts/lookup.mjs Select          -> props, TSX example, signatures
//   node scripts/lookup.mjs ThemeOptions    -> exported type declaration
//   node scripts/lookup.mjs --search date   -> exports and types matching "date"
// Options: --version <v> (stop if the reference differs), --api <file> (use another reference).
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { gunzipSync } from "node:zlib";

const args = process.argv.slice(2);
const take = (flag) => {
  const i = args.indexOf(flag);
  if (i < 0) return undefined;
  const value = args[i + 1];
  if (!value || value.startsWith("--")) fail("Expected a value after " + flag);
  args.splice(i, 2);
  return value;
};
function fail(message) {
  console.error(message);
  process.exit(1);
}

const wanted = take("--version");
const search = take("--search");
const flagPath = take("--api");
const [name, legacyPath] = args;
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

const typeName = (decl) => /(?:interface|type|enum)\s+(\w+)/.exec(decl)?.[1];
const types = new Map((api.types ?? []).map((d) => [typeName(d), d]));

if (search) {
  const q = search.toLowerCase();
  const hit = (n) => n.toLowerCase().includes(q);
  const byProp = api.exports.filter(
    (n) => !hit(n) && (api.props[n] ?? []).some((p) => hit(p.name ?? "")),
  );
  console.log(
    JSON.stringify(
      {
        version: api.version,
        exports: api.exports.filter(hit),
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
        version: api.version,
        installed,
        name,
        props: api.props[name],
        example: api.standalone[name],
        signatures,
      },
      null,
      2,
    ),
  );
} else if (types.has(name)) {
  console.log(
    JSON.stringify({ version: api.version, name, declaration: types.get(name) }, null, 2),
  );
} else {
  const lower = name.toLowerCase();
  const near = [...api.exports, ...types.keys()].filter(
    (n) => n && (n.toLowerCase().includes(lower) || lower.includes(n.toLowerCase())),
  );
  fail("Unknown Sabled export " + name + (near.length ? ". Similar: " + near.join(", ") : ""));
}
