import { chromium } from "@playwright/test";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { digest, drill } from "./upgrade-drill.mjs";

const temp = mkdtempSync(join(tmpdir(), "sabled-compat-"));
function run(cwd, ...args) {
  execFileSync(process.execPath, args, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
}
async function checkNext(cwd, paths = ["/", "/theme/green"]) {
  // Run the installed app in its own process so each bundler gets a fresh Next runtime.
  const server = spawn(
    process.execPath,
    [
      "-e",
      `
    const app = require("next")({ dev: false });
    app.prepare().then(() => {
      const server = require("node:http").createServer(app.getRequestHandler());
      server.listen(0, "127.0.0.1", () => process.send(server.address().port));
    });
  `,
    ],
    {
      cwd,
      stdio: ["ignore", "inherit", "inherit", "ipc"],
      env: { ...process.env, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1" },
    },
  );
  const closed = once(server, "close");
  try {
    const [port] = await Promise.race([
      once(server, "message", { signal: AbortSignal.timeout(30000) }),
      closed.then(() => {
        throw Error("Next server stopped before listening");
      }),
    ]);
    const base = "http://127.0.0.1:" + port;
    for (const path of paths) {
      await checkInteraction(cwd, base + path, true);
      await checkInteraction(cwd, base + path);
    }
  } finally {
    server.kill();
    await closed;
  }
}
async function checkInteraction(cwd, next, staticOnly = false) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ javaScriptEnabled: !staticOnly });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    if (!next)
      await page.route("**/*", (route) => {
        const path = new URL(route.request().url()).pathname;
        if (path === "/")
          return route.fulfill({
            path: join(cwd, "dist/index.html"),
          });
        const prefix = "/assets/";
        if (!path.startsWith(prefix)) return route.fulfill({ status: 204 });
        return route.fulfill({
          path: join(cwd, "dist/assets", path.slice(prefix.length)),
        });
      });
    if (next && !staticOnly) {
      await page.route("**/*.js*", async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 350));
        await route.continue();
      });
    }
    await page.goto(next || "http://localhost/");
    if (next) {
      const button = page.getByRole("button", { name: "Primary", exact: true });
      const styles = await button.evaluate((el) => {
        const css = getComputedStyle(el);
        return [css.display, css.paddingLeft, css.backgroundColor];
      });
      // Flex items compute inline-flex as flex. Check utilities and theme together.
      const color = next.endsWith("/green") ? "rgb(21, 128, 61)" : "rgb(79, 70, 229)"; // the default primary, #4f46e5
      if (styles.join("|") !== "flex|16px|" + color) {
        throw Error("Missing Button styles without JavaScript: " + styles.join(" / "));
      }
      if (staticOnly) {
        console.log(next, "styled without JavaScript");
        return;
      }
    }
    await page.getByRole("button", { name: next ? "message()" : "Save", exact: true }).click();
    await page
      .getByText(next ? "Hello from Next.js" : "Saved!", { exact: true })
      .first()
      .waitFor({ timeout: 5000 });
    // the home page's defaultOpen tooltip opens once the page has hydrated
    if (next && new URL(next).pathname === "/")
      await page.getByRole("tooltip").filter({ hasText: "Rendered after hydration" }).waitFor();
    if (await page.locator("style[data-sabled]").count()) {
      throw Error("Browser bundle injected runtime CSS");
    }
    if (errors.length) throw Error(errors.join("\n"));
    console.log("Production interaction passed");
  } finally {
    await browser.close();
  }
}
const npm = process.env.npm_execpath;
try {
  run("packages/sabled", npm, "pack", "--silent", "--ignore-scripts", "--pack-destination", temp);
  const { version } = JSON.parse(readFileSync("packages/sabled/package.json", "utf8"));
  const filename = "sabled-" + version + ".tgz";
  const candidate = join(temp, filename);
  const integrity = digest(candidate);
  const lock = digest("package-lock.json");
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  const commit = git("rev-parse", "HEAD");
  const dirty = !!git("status", "--porcelain");
  const result = await drill(temp, candidate, version);
  console.log("Local rollback passed", result);
  for (const [app, major] of [
    ["vite-app", 18],
    ["vite-app", 19],
    ["next-app", 19],
  ]) {
    const cwd = join(temp, app + major);
    const source = "examples/" + app;
    for (const file of app === "next-app" ? ["app"] : ["index.html", "src", "vite.config.js"]) {
      cpSync(join(source, file), join(cwd, file), { recursive: true });
    }
    const pkg = JSON.parse(readFileSync(join(source, "package.json"), "utf8"));
    pkg.dependencies.sabled = "file:../sabled-" + version + ".tgz";
    pkg.dependencies.react = pkg.dependencies["react-dom"] = String(major);
    writeFileSync(join(cwd, "package.json"), JSON.stringify(pkg));
    console.log(app, "React", major);
    run(cwd, npm, "install", "--no-audit", "--no-fund", "--ignore-scripts");
    // Resolve from the installed tarball, never from the repository's skill folder.
    const bin = join(cwd, "node_modules/sabled/bin/sabled.mjs");
    const query = (...args) =>
      JSON.parse(
        execFileSync(process.execPath, [bin, ...args, "--json"], { cwd, encoding: "utf8" }),
      );
    run(cwd, join(process.cwd(), "scripts/check-mcp.mjs"), bin);
    const project = query("info");
    if (
      project.sabled !== version ||
      project.framework !== (app === "next-app" ? "nextjs" : "vite") ||
      !project.react.startsWith(String(major) + ".")
    )
      throw Error("Incorrect CLI project detection");
    query("skill", "--agent", "claude,codex");
    if (
      !query("skill", "doctor").ok ||
      query("api", "Select").version !== version ||
      query("search", "хүснэгт").top[0] !== "DataTable"
    )
      throw Error("Packaged CLI or skill failed");
    run(
      cwd,
      "--input-type=module",
      "-e",
      `
      import React from "react";
      import { renderToString } from "react-dom/server";
      import { Button } from "sabled";
      if (!React.version.startsWith("${major}.")) throw Error(React.version);
      const html = renderToString(React.createElement(Button, {disabled:true}, "Save"));
      if (!html.includes("disabled") || !html.includes("Save")) throw Error(html);
    `,
    );
    run(cwd, npm, "run", "build");
    if (
      app === "next-app" &&
      !readFileSync(join(cwd, ".next/server/app/index.html"), "utf8").includes(">Primary</")
    ) {
      throw Error("Missing server-rendered button");
    }
    if (app === "next-app") {
      await checkNext(cwd);
      run(cwd, npm, "run", "build", "--", "--webpack");
      await checkNext(cwd);

      // Keep the old layout import isolated from the zero-setup tests.
      const layout = join(cwd, "app/layout.jsx");
      writeFileSync(layout, 'import "sabled/styles.css";\n' + readFileSync(layout, "utf8"));
      run(cwd, npm, "run", "build");
      await checkNext(cwd, ["/"]);
    } else await checkInteraction(cwd);
  }
  if (
    digest(candidate) !== integrity ||
    lock !== digest("package-lock.json") ||
    commit !== git("rev-parse", "HEAD")
  )
    throw Error("Release inputs changed during compatibility tests");
  const out = "dist/release";
  mkdirSync(out, { recursive: true });
  copyFileSync(candidate, join(out, filename));
  writeFileSync(
    join(out, "manifest.json"),
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        version,
        filename,
        integrity,
        commit,
        dirty,
        lock,
        ...result,
        compatibility: [
          "vite-react18",
          "vite-react19",
          "next-react19-turbopack",
          "next-react19-webpack",
        ],
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
}
