// size-limit, with room to spare on the whole-library limits: CI builds on
// Linux, where those bundles come out up to about 200 B larger than here, and
// a limit that just fits on this computer fails there after the push.
import { spawnSync } from "node:child_process";

const room = process.platform === "linux" ? 0 : 250;
const { stdout, stderr } = spawnSync("npx size-limit --json", {
  cwd: "packages/sabled",
  shell: true,
  encoding: "utf8",
  maxBuffer: 1e8,
});
const rows = JSON.parse(stdout.slice(stdout.indexOf("[")) || "[]");
if (!rows.length) throw Error(stderr || "size-limit measured nothing");
for (const { name, size, sizeLimit, passed } of rows) {
  const need = sizeLimit > 100_000 ? room : 0;
  const ok = passed && size + need <= sizeLimit;
  if (!ok) process.exitCode = 1;
  console.log(
    `${ok ? "ok  " : "OVER"} ${name}: ${size} of ${sizeLimit} B${need ? `, ${need} B kept for Linux` : ""}`,
  );
}
