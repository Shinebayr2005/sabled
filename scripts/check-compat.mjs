import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const temp = mkdtempSync(join(tmpdir(), "sabled-compat-"));
function run(cwd, ...args) {
  execFileSync(process.execPath, args, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
}
async function checkInteraction(cwd, next) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.route("**/*", (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/")
        return route.fulfill({
          path: join(cwd, next ? ".next/server/app/index.html" : "dist/index.html"),
        });
      const prefix = next ? "/_next/static/" : "/assets/";
      if (!path.startsWith(prefix)) return route.fulfill({ status: 204 });
      return route.fulfill({
        path: join(cwd, next ? ".next/static" : "dist/assets", path.slice(prefix.length)),
      });
    });
    await page.goto("http://localhost/");
    await page.getByRole("button", { name: next ? "message()" : "Save", exact: true }).click();
    await page
      .getByText(next ? "Hello from Next.js" : "Saved!", { exact: true })
      .first()
      .waitFor({ timeout: 5000 });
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
    await checkInteraction(cwd, app === "next-app");
  }
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
}
