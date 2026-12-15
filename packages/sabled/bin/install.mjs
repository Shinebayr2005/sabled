import { createHash, randomUUID } from "node:crypto";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

const marker = ".sabled-install.json";
function digest(dir) {
  const hash = createHash("sha256");
  for (const name of readdirSync(dir).sort()) {
    if (name === marker) continue;
    const path = join(dir, name);
    const stat = lstatSync(path);
    if (!stat.isDirectory() && !stat.isFile()) throw Error("Unsupported skill entry: " + path);
    hash.update(
      JSON.stringify([
        name,
        stat.isDirectory()
          ? digest(path)
          : createHash("sha256").update(readFileSync(path)).digest("hex"),
      ]),
    );
  }
  return hash.digest("hex");
}
export function inspect(dir, version) {
  // Do not write through redirected agent folders or replace hand-maintained files.
  for (const path of [dirname(dirname(dir)), dirname(dir), dir, join(dir, marker)]) {
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink())
      return { status: "redirected" };
  }
  if (!existsSync(dir)) return { status: "missing" };
  if (!lstatSync(dir).isDirectory()) return { status: "blocked" };
  try {
    const saved = JSON.parse(readFileSync(join(dir, marker), "utf8"));
    if (saved.digest !== digest(dir)) return { status: "modified", version: saved.version };
    return { status: saved.version === version ? "ready" : "outdated", version: saved.version };
  } catch {
    return { status: "unmanaged" };
  }
}
export function install(dir, source, version) {
  const stage = dir + ".tmp-" + randomUUID();
  const previous = join(dirname(dirname(dir)), "sabled-backup-" + randomUUID());
  mkdirSync(dirname(dir), { recursive: true });
  let moved = false;
  try {
    cpSync(source, stage, { recursive: true, errorOnExist: true, force: false });
    writeFileSync(join(stage, marker), JSON.stringify({ version, digest: digest(stage) }));
    if (existsSync(dir)) {
      renameSync(dir, previous);
      moved = true;
    }
    try {
      renameSync(stage, dir);
    } catch (error) {
      if (moved) renameSync(previous, dir);
      throw error;
    }
    return moved ? previous : null;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
