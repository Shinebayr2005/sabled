// Bundles skills/sabled into the npm package for `npx sabled skill`.
// The API reference is gzipped (about 7x smaller); lookup.mjs reads either form.
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const from = new URL("../../../skills/sabled/", import.meta.url);
const to = new URL("../skill/", import.meta.url);
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
const json = new URL("references/sabled-api.json", to);
writeFileSync(
  new URL("references/sabled-api.json.gz", to),
  gzipSync(readFileSync(json), { level: 9 }),
);
rmSync(json);
console.log("Bundled the Sabled skill");
