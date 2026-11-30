// Remove stale build output (e.g. .d.ts files from renamed modules) before a
// rebuild, but keep the bundle files themselves: Rollup overwrites them, and
// deleting them makes the docs dev server lose track of the module and keep
// serving the old build.
import { readdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";

const dist = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const keep = new Set(["index.esm.js", "index.cjs.js"]);

if (existsSync(dist)) {
  for (const entry of readdirSync(dist)) {
    if (!keep.has(entry)) rmSync(join(dist, entry), { recursive: true, force: true });
  }
}
