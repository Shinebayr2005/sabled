import { build } from "vite";
import { chromium } from "@playwright/test";
import fs from "node:fs";
import { resolve } from "node:path";
fs.mkdirSync("dist", { recursive: true });
const root = fs.mkdtempSync(resolve("dist/browser-examples-"));
try {
  const { standalone } = JSON.parse(fs.readFileSync("apps/docs/public/sabled-api.json"));
  for (const [name, code] of Object.entries(standalone))
    fs.writeFileSync(root + "/" + name + ".tsx", code);
  const bundle = async (file) =>
    (
      await build({
        root,
        configFile: false,
        logLevel: "error",
        esbuild: { jsx: "automatic" },
        define: { "process.env.NODE_ENV": '"production"' },
        build: { lib: { entry: root + "/" + file, formats: ["iife"], name: "Demo" }, write: false },
      })
    )[0].output[0];
  const button = await bundle("Button.tsx");
  if (
    button.code.includes("sb-plot-body") ||
    button.code.includes("sb-data-table") ||
    button.code.includes("sb-business") ||
    button.code.includes("No chart SVG found")
  )
    throw Error("unused styles");
  console.log("Button excluded chart and DataTable CSS");
  fs.writeFileSync(
    root + "/main.tsx",
    'import {createRoot} from "react-dom/client";import {flushSync} from "react-dom";' +
      Object.keys(standalone)
        .map((name) => "import " + name + ' from "./' + name + '.tsx";')
        .join("") +
      "const list={" +
      Object.keys(standalone).join(",") +
      '};window.run=(name)=>{const Component=list[name];const root=createRoot(document.getElementById("root"));flushSync(()=>root.render(<Component/>));return ()=>root.unmount()};',
  );
  const js = await bundle("main.tsx");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    let current;
    page.on("pageerror", (e) => errors.push(current + " " + e.message));
    await page.route("**/*", (route) => route.abort());
    await page.setContent('<div id="root"></div>');
    await page.addScriptTag({ content: js.code });
    for (const name of Object.keys(standalone)) {
      current = name;
      await page.evaluate(async (n) => {
        const clean = window.run(n);
        await new Promise((resolve) => requestAnimationFrame(() => resolve()));
        clean();
      }, name);
    }
    if (errors.length) throw Error(errors.join("\n"));
    console.log(Object.keys(standalone).length + " examples mounted in Chromium");
  } finally {
    await browser.close();
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
