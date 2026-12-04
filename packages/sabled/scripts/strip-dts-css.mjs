// TypeScript keeps side-effect imports such as `import "./styles.css"` in the
// generated .d.ts files. Consumers' TypeScript cannot resolve those (and with
// noUncheckedSideEffectImports it errors), and they carry no types anyway, so
// remove them after the build.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../dist/esm/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
let changed = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith(".d.ts")) {
      const src = readFileSync(p, "utf8");
      const out = src.replace(/^import\s+["'][^"']+\.css["'];\r?\n/gm, "");
      if (out !== src) {
        writeFileSync(p, out);
        changed++;
      }
    }
  }
};
walk(root);
console.log(`strip-dts-css: cleaned ${changed} declaration files`);
