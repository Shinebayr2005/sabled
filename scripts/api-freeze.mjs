import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const freeze = json("scripts/fixtures/api-freeze.json");

export function verifyFreeze(surface, pkg = json("packages/sabled/package.json")) {
  const message = "v1 API freeze (sabled@" + freeze.baseline + ")";
  const hash = createHash("sha256").update(surface.replaceAll("\r\n", "\n")).digest("hex");
  assert.equal(
    hash,
    freeze.sha256,
    message + ": exports, types, signatures, props or defaults changed",
  );
  // Export condition order matters to resolvers. Keep it in the comparison.
  for (const [name, value] of Object.entries(freeze.entrypoints))
    assert.equal(JSON.stringify(pkg[name] ?? null), JSON.stringify(value), message + ": " + name);
}
