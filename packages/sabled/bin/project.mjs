import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

export function project(cwd, cliVersion) {
  let root = cwd;
  while (!existsSync(join(root, "package.json")) && root !== dirname(root)) root = dirname(root);
  const manifest = join(root, "package.json");
  if (!existsSync(manifest)) root = cwd;
  let pkg = {};
  if (existsSync(manifest)) {
    try {
      pkg = JSON.parse(readFileSync(manifest, "utf8"));
    } catch {
      throw Error("Cannot read project package.json");
    }
  }
  const deps = { ...pkg.devDependencies, ...pkg.dependencies };
  const require = createRequire(join(root, "package.json"));
  function version(name) {
    try {
      return JSON.parse(readFileSync(require.resolve(name + "/package.json"), "utf8")).version;
    } catch {
      return null;
    }
  }
  const directory = (name) => statSync(join(root, name), { throwIfNoEntry: false })?.isDirectory();
  const routes = ["app", "pages"].filter((name) => directory(name) || directory("src/" + name));
  const next = version("next");
  const vite = version("vite");
  const framework =
    deps.next || (!deps.vite && next && routes.length)
      ? "nextjs"
      : deps.vite ||
          existsSync(join(root, "vite.config.ts")) ||
          existsSync(join(root, "vite.config.js"))
        ? "vite"
        : null;
  return {
    schemaVersion: 1,
    root,
    cliVersion,
    sabled: version("sabled"),
    react: version("react"),
    reactDom: version("react-dom"),
    framework,
    frameworkVersion: framework === "nextjs" ? next : framework === "vite" ? vite : null,
    routers: framework === "nextjs" ? routes : [],
    typescript: existsSync(join(root, "tsconfig.json")),
    cssImportRequired: false,
    providerRequired: false,
  };
}
