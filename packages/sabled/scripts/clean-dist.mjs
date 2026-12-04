// Full clean for release builds. Day-to-day `npm run build` does not clean,
// because deleting dist/ makes the docs dev server lose track of the files
// and keep serving the previous build.
import { rmSync } from "node:fs";

rmSync(new URL("../dist/", import.meta.url), { recursive: true, force: true });
