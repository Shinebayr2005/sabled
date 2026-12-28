import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  readFileSync,
  writeFileSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  renameSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { gunzipSync } from "node:zlib";

export const digest = (path) =>
  "sha512-" + createHash("sha512").update(readFileSync(path)).digest("base64");
const baseline = "0.9.23";
const expected =
  "sha512-LiRKXmqUK+NgtfgXYsHPnKnMmge6RAyCqvjvG9V3aqA1ZSHcvXyzGtGbrpSE+0KZYYmeWh9ZZAHEfWlyBC56lQ==";
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
// Declarations changed on purpose since the baseline (their exact text is
// pinned by check:api); every other export, type, signature and prop must
// match the published package.
const intentional = new Set(json("scripts/fixtures/api-freeze.json").intentional?.types ?? []);
// Optional props added on purpose since the baseline, as "Component.prop".
const addedProps = json("scripts/fixtures/api-freeze.json").intentional?.props ?? [];
// Functions and components added on purpose since the baseline.
const addedExports = json("scripts/fixtures/api-freeze.json").intentional?.exports ?? [];
// Props that now take more than they did, with the type text of the baseline.
const widenedProps = json("scripts/fixtures/api-freeze.json").intentional?.widened ?? {};
/** The candidate's props without those changes, once each is proven to only add. */
const withoutAdded = (after, before) => {
  const props = structuredClone(after);
  for (const path of addedProps) {
    const [component, name] = path.split(".");
    const index = props[component]?.findIndex((prop) => prop.name === name) ?? -1;
    assert.notEqual(index, -1, path + " is listed as added but does not exist");
    assert.equal(props[component][index].required, false, path + " must be optional");
    assert(!before[component]?.some((prop) => prop.name === name), path + " is not new");
    props[component].splice(index, 1);
  }
  for (const [path, was] of Object.entries(widenedProps)) {
    const [component, name] = path.split(".");
    const now = props[component]?.find((prop) => prop.name === name);
    const old = before[component]?.find((prop) => prop.name === name);
    assert(now && old, path + " is listed as widened but is not in both versions");
    assert.equal(old.type, was, path + " had another type in the baseline");
    assert.notEqual(now.type, was, path + " is not widened");
    const members = now.type.split(" | ");
    for (const member of was.split(" | "))
      assert(members.includes(member), path + " no longer takes " + member);
    now.type = was;
  }
  return props;
};
const declared = (type) =>
  /^(?:export )?(?:declare )?(?:interface|type|class|enum|const) (\w+)/.exec(type)?.[1];
// doc comments are documentation, not API
const stable = (types) =>
  types
    .filter((type) => !intentional.has(declared(type)))
    .map((type) => type.replace(/\/\*\*[\s\S]*?\*\/\s*/g, ""));
// TypeScript lists a union's strings in the order it first met them, so a new
// prop elsewhere can reorder them; the set of strings is what counts
const literals = /"[^"]*"(?: \| "[^"]*")+/g;
const undocumented = (value) =>
  JSON.parse(
    JSON.stringify(value, (key, v) =>
      key === "description"
        ? undefined
        : key === "type"
          ? v.replace(literals, (union) => union.split(" | ").sort().join(" | "))
          : v,
    ),
  );

async function exercise(browser, dir) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await page.route("**/*", (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/") return route.fulfill({ path: join(dir, "index.html") });
      if (!/^\/assets\/[\w.-]+$/.test(path)) return route.fulfill({ status: 204 });
      return route.fulfill({ path: join(dir, path) });
    });
    await page.goto("http://localhost/");
    const cell = (name) => page.getByRole("cell", { name });
    await expect(cell("A12")).toBeVisible();
    await page.getByRole("textbox", { name: "Search" }).fill("B24");
    await expect(cell("A12")).toHaveCount(0);
    await expect(cell("B24")).toBeVisible();
    await page.getByRole("textbox", { name: "Order ID" }).fill("B24");
    await page.getByRole("button", { name: "Save order" }).click();
    await expect(page.getByText("Saved B24", { exact: true })).toBeVisible();
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

export async function drill(temp, candidate, version) {
  const cwd = join(temp, "orders");
  mkdirSync(join(cwd, "src"), { recursive: true });
  const run = (...args) =>
    execFileSync(process.execPath, args, { cwd, stdio: "inherit", timeout: 180000 });
  const npm = (...args) => run(process.env.npm_execpath, ...args);
  const file = "sabled-" + baseline + ".tgz";
  const previous = join(temp, file);
  if (existsSync(join("dist", file))) copyFileSync(join("dist", file), previous);
  else npm("pack", "sabled@" + baseline, "--ignore-scripts", "--pack-destination", temp);
  assert.equal(digest(previous), expected, "Baseline archive differs from the published version");
  const pkg = json("examples/vite-app/package.json");
  pkg.dependencies.sabled = "file:../" + file;
  for (const dep of ["@types/react", "@types/react-dom"])
    pkg.devDependencies[dep] = json("node_modules/" + dep + "/package.json").version;
  writeFileSync(join(cwd, "package.json"), JSON.stringify(pkg));
  const entry = join(cwd, "src/main.tsx");
  copyFileSync("scripts/fixtures/orders.tsx", entry);
  writeFileSync(
    join(cwd, "index.html"),
    readFileSync("examples/vite-app/index.html", "utf8").replace("main.jsx", "main.tsx"),
  );
  copyFileSync("examples/vite-app/vite.config.js", join(cwd, "vite.config.js"));
  const install = ["--ignore-scripts", "--no-fund", "--no-audit"];
  const browser = await chromium.launch();
  const oldDir = join(cwd, "previous");
  const dist = join(cwd, "dist");
  const build = async (target) => {
    assert.equal(json(join(cwd, "node_modules/sabled/package.json")).version, target);
    assert.equal(digest(entry), digest("scripts/fixtures/orders.tsx"));
    run(
      resolve("node_modules/typescript/bin/tsc"),
      "--noEmit",
      "--strict",
      "--skipLibCheck",
      "--jsx",
      "react-jsx",
      "--module",
      "esnext",
      "--moduleResolution",
      "bundler",
      "--target",
      "es2022",
      "src/main.tsx",
    );
    npm("run", "build");
    await exercise(browser, dist);
    console.log("Orders passed", target);
    return JSON.parse(
      gunzipSync(
        readFileSync(join(cwd, "node_modules/sabled/skill/references/sabled-api.json.gz")),
      ),
    );
  };
  try {
    npm("install", ...install);
    const before = await build(baseline);
    renameSync(dist, oldDir);
    npm("install", candidate, ...install);
    const after = await build(version);
    for (const name of addedExports)
      assert(
        after.exports.includes(name) && !before.exports.includes(name),
        name + " is listed as added but is not a new export",
      );
    const added = (text) => addedExports.includes(/^\w+/.exec(text)?.[0]);
    for (const key of ["exports", "signatures"])
      assert.deepEqual(
        after[key].filter((text) => !added(text)),
        before[key],
        "Review public API changes to " + key,
      );
    // a prop's description is documentation; its name, type, default and
    // whether it is required are the API
    assert.deepEqual(
      undocumented(withoutAdded(after.props, before.props)),
      undocumented(before.props),
      "Review public API changes to props",
    );
    assert.deepEqual(
      stable(after.types),
      stable(before.types),
      "Review public API changes to types",
    );
    const start = performance.now();
    await exercise(browser, oldDir);
    return {
      baseline,
      baselineIntegrity: expected,
      fixtureIntegrity: digest(entry),
      apiUnchanged: true,
      exports: after.exports.length,
      rollbackSmokeMs: Math.round(performance.now() - start),
    };
  } finally {
    await browser.close();
  }
}
