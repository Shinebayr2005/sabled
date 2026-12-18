// Run the unit suite against React 18.3, the oldest React that sabled's
// peerDependencies accept. React 18, react-dom and the testing library are
// installed into .react18 (not the workspace, which stays on React 19), and
// packages/sabled/vitest.config.ts points the suite at them when REACT=18.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const dir = ".react18";
const version = (name) => JSON.parse(readFileSync(`node_modules/${name}/package.json`)).version;
const want = {
  react: "18.3.1",
  "react-dom": "18.3.1",
  // the same testing library the React 19 suite uses
  "@testing-library/react": version("@testing-library/react"),
  "@testing-library/dom": version("@testing-library/dom"),
};
const installed = (name) =>
  existsSync(`${dir}/node_modules/${name}/package.json`) &&
  JSON.parse(readFileSync(`${dir}/node_modules/${name}/package.json`)).version === want[name];

const npm = process.env.npm_execpath;
const run = (args, opts) =>
  execFileSync(npm ? process.execPath : "npm", npm ? [npm, ...args] : args, {
    stdio: "inherit",
    shell: !npm,
    ...opts,
  });

if (!Object.keys(want).every(installed)) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/package.json`, '{ "private": true }\n');
  run(
    ["install", "--no-audit", "--no-fund", "--ignore-scripts", "--no-package-lock"].concat(
      Object.entries(want).map(([name, v]) => `${name}@${v}`),
    ),
    { cwd: dir },
  );
}
// `--install` only installs, for other checks that use React 18 (check:hydration).
if (!process.argv.includes("--install"))
  run(["run", "test", "-w", "sabled", ...process.argv.slice(2)], {
    env: { ...process.env, REACT: "18" },
  });
