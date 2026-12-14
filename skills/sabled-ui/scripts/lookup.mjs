import { existsSync, readFileSync } from "node:fs";
const [name, path] = process.argv.slice(2);
const bundled = new URL("../references/sabled-api.json", import.meta.url);
const source =
  path ??
  (existsSync(bundled)
    ? bundled
    : new URL("../../../apps/docs/public/sabled-api.json", import.meta.url));
if (!existsSync(source))
  throw Error("Generate docs or supply a local sabled-api.json as the second argument");
const api = JSON.parse(readFileSync(source, "utf8"));
if (!name) console.log(api.version, api.exports.join(", "));
else if (!api.exports.includes(name)) {
  console.error("Unknown Sabled export", name);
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
