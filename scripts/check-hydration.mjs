// Server-render every standalone docs example with the built package, then
// hydrate that HTML in Chromium and fail on any hydration error or React
// warning: the same render-on-server, hydrate-in-browser path that Vite SSR,
// React Router framework mode and Next.js take.
//
// `npm run check:hydration` uses React 19. `-- --react 18` uses the React 18.3
// that `npm run test:react18` installs into .react18.
import { chromium } from "@playwright/test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const react18 = process.argv.includes("18");
if (react18 && !existsSync(".react18/node_modules/react-dom/package.json"))
  throw Error("React 18 is missing: run `npm run test:react18` once to install it");
const only = process.argv
  .find((arg) => arg.startsWith("--only="))
  ?.slice(7)
  .split(",");

// Development builds, so a mismatch names the attribute or text that differs.
process.env.NODE_ENV = "development";
const alias = react18
  ? [
      {
        find: /^react-dom(\/.*)?$/,
        replacement: resolve(".react18/node_modules/react-dom") + "$1",
      },
      { find: /^react(\/.*)?$/, replacement: resolve(".react18/node_modules/react") + "$1" },
    ]
  : [];

mkdirSync("dist", { recursive: true });
const root = mkdtempSync(resolve("dist/hydration-"));
try {
  const { standalone } = JSON.parse(readFileSync("apps/docs/public/sabled-api.json", "utf8"));
  const names = Object.keys(standalone).filter((name) => !only || only.includes(name));
  for (const name of names) writeFileSync(root + "/" + name + ".tsx", standalone[name]);
  const imports =
    names.map((name) => "import " + name + ' from "./' + name + '.tsx";').join("") +
    "const list={" +
    names.join(",") +
    "};";

  // The server bundle resolves `sabled` as Node does (dist/esm, CSS left to
  // the browser) and bundles React so --react 18 reaches the server too.
  writeFileSync(
    root + "/server.tsx",
    'import {renderToString} from "react-dom/server";' +
      imports +
      "export const render=(name)=>{const C=list[name];return renderToString(<C/>)};",
  );
  await build({
    root,
    configFile: false,
    logLevel: "error",
    esbuild: { jsx: "automatic" },
    resolve: { alias },
    ssr: { noExternal: true, target: "node" },
    build: { ssr: root + "/server.tsx", outDir: root + "/server", write: true },
  });
  const { render } = await import(pathToFileURL(root + "/server/server.js").href);

  // The client bundle resolves `sabled` as a bundler does (dist/browser).
  writeFileSync(
    root + "/client.tsx",
    'import {hydrateRoot} from "react-dom/client";' +
      imports +
      "window.hydrate=(name,errors)=>{const C=list[name];" +
      "const report=(kind)=>(e,info)=>errors.push(kind+': '+(e&&e.message||e)+(info&&info.componentStack?'\\n'+info.componentStack.split('\\n').slice(0,4).join('\\n'):''));" +
      'const root=hydrateRoot(document.getElementById("root"),<C/>,' +
      "{onRecoverableError:report('recoverable'),onCaughtError:report('caught'),onUncaughtError:report('uncaught')});" +
      "return ()=>root.unmount()};",
  );
  const output = (
    await build({
      root,
      configFile: false,
      logLevel: "error",
      esbuild: { jsx: "automatic" },
      resolve: { alias },
      define: { "process.env.NODE_ENV": '"development"' },
      build: {
        lib: { entry: root + "/client.tsx", formats: ["iife"], name: "Hydrate" },
        write: false,
        minify: false,
      },
    })
  )[0].output;
  const js = output.find((item) => item.type === "chunk" && item.isEntry).code;
  const css = output
    .filter((item) => item.fileName.endsWith(".css"))
    .map((item) => item.source)
    .join("\n");

  const browser = await chromium.launch();
  const failures = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    let errors = [];
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" || msg.type() === "warning") errors.push(msg.text());
    });
    // The HTML is read 45 days after it was drawn, as on a static site: today
    // and this month differ from the server's.
    await page.clock.setSystemTime(Date.now() + 45 * 86_400_000);
    await page.route("**/*", (route) => route.abort());
    await page.setContent('<!doctype html><html><head></head><body><div id="root"></div>');
    await page.addStyleTag({ content: css });
    await page.addScriptTag({ content: js });
    for (const name of names) {
      errors = [];
      let html;
      try {
        html = render(name);
      } catch (e) {
        failures.push({ name, errors: ["server render threw: " + e.message] });
        continue;
      }
      const reported = await page.evaluate(
        async ({ name, html }) => {
          const errors = [];
          document.getElementById("root").innerHTML = html;
          const unmount = window.hydrate(name, errors);
          // let effects, layout effects and a frame of animation settle
          for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
          await new Promise((r) => setTimeout(r, 30));
          unmount();
          return errors;
        },
        { name, html },
      );
      const all = [...reported, ...errors];
      if (all.length) failures.push({ name, errors: all });
    }
  } finally {
    await browser.close();
  }
  const label = "React " + (react18 ? "18" : "19");
  if (failures.length) {
    for (const { name, errors } of failures) {
      console.error("\n✗ " + name);
      for (const e of [...new Set(errors)]) console.error("  " + e.split("\n").join("\n  "));
    }
    console.error(`\n${failures.length} of ${names.length} examples failed to hydrate on ${label}`);
    process.exitCode = 1;
  } else console.log(`${names.length} examples hydrated with no warnings on ${label}`);
} finally {
  rmSync(root, { recursive: true, force: true });
}
