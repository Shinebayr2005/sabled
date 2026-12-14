import { existsSync, readFileSync } from "node:fs";
const args = process.argv.slice(2);
const position = args.indexOf("--version");
let version;
if (position >= 0) {
  version = args[position + 1];
  if (!version) throw Error("Expected a version after --version");
  args.splice(position, 2);
}
const [name, path] = args;
const bundled = new URL("../references/sabled-api.json", import.meta.url);
const source =
  path ??
  (existsSync(bundled)
    ? bundled
    : new URL("../../../apps/docs/public/sabled-api.json", import.meta.url));
if (!existsSync(source))
  throw Error("Generate docs or supply a local sabled-api.json as the second argument");
const api = JSON.parse(readFileSync(source, "utf8"));
if (version && version !== api.version)
  throw Error(
    "Version mismatch: reference " +
      api.version +
      ", installed " +
      version +
      ". Check installed declarations.",
  );
if (!name) console.log(api.version, api.exports.join(", "));
else if (!api.exports.includes(name)) {
  console.error(
    "Unknown Sabled export",
    name,
    api.exports.filter((n) => n.toLowerCase().includes(name.toLowerCase())).join(", "),
  );
  process.exitCode = 1;
} else {
  const signatures = api.signatures.filter(
    (s) => s.startsWith(name + "(") || s.startsWith(name + ".") || s.startsWith(name + "<"),
  );
  console.log(
    JSON.stringify(
      {
        version: api.version,
        name,
        props: api.props[name],
        example: api.standalone[name],
        signatures,
      },
      null,
      2,
    ),
  );
}
