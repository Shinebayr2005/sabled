import "./api-inventory.mjs";
import { readFileSync, writeFileSync } from "node:fs";
const api = JSON.parse(readFileSync("apps/docs/public/sabled-api.json", "utf8"));
const path = "packages/sabled/public-api.txt";
const lines = [
  ...api.exports.map((name) => "export " + name),
  ...api.signatures.map((signature) => "call " + signature),
  ...api.types.map((type) =>
    type
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ")
      .trim(),
  ),
  ...Object.entries(api.props).flatMap(([component, props]) =>
    props.map(
      (p) =>
        component +
        "." +
        p.name +
        (p.required ? "" : "?") +
        ": " +
        p.type +
        (p.default == null
          ? ""
          : " = " + (p.default === "" ? '""' : String(p.default)).replaceAll("\r\n", "\n")),
    ),
  ),
]
  .map((line) => line.replaceAll("\r\n", "\n"))
  .sort();
const current = lines.join("\n") + "\n";
if (process.argv.includes("--update")) writeFileSync(path, current);
else {
  const expected = readFileSync(path, "utf8").replaceAll("\r\n", "\n");
  if (current !== expected) {
    const before = new Set(expected.split("\n")),
      after = new Set(current.split("\n"));
    for (const line of before) if (!after.has(line)) console.error("-", line);
    for (const line of after) if (!before.has(line)) console.error("+", line);
    throw Error("Review public API changes before running npm run check:api -- --update");
  }
  console.log(
    "Matched",
    api.exports.length,
    "runtime exports and",
    api.types.length,
    "type declarations",
  );
}
