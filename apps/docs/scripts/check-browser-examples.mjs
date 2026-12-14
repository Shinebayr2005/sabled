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
    for (const theme of ["light", "dark"])
      for (const touch of [false, true]) {
        const page = await browser.newPage({
          viewport: { width: touch ? 320 : 1280, height: 800 },
          hasTouch: touch,
          colorScheme: theme,
          reducedMotion: touch ? "reduce" : "no-preference",
        });
        const errors = [];
        let current;
        let controls = 0;
        page.on("pageerror", (e) => errors.push(current + " " + e.message));
        await page.route("**/*", (route) => route.abort());
        await page.setContent('<!doctype html><div id="root"></div>');
        await page.evaluate((mode) => {
          document.documentElement.dataset.theme = mode;
          document.documentElement.classList.toggle("dark", mode === "dark");
        }, theme);
        await page.addScriptTag({ content: js.code });
        for (const name of Object.keys(standalone)) {
          current = name;
          const result = await page.evaluate(
            async ({ name, touch }) => {
              const clean = window.run(name);
              try {
                await new Promise(requestAnimationFrame);
                const issues = [];
                if (document.body.innerText.includes("\u2014")) issues.push("unexpected em dash");
                const targets = Array.from(
                  document.querySelectorAll(
                    'button,input,select,textarea,a[href],[tabindex],[role="button"],.sb-press',
                  ),
                ).filter((el) => el.getClientRects().length);
                if (document.documentElement.scrollWidth > innerWidth + 1)
                  issues.push("page overflow " + document.documentElement.scrollWidth);
                for (const el of targets) {
                  if (el.matches(":disabled")) {
                    el.focus({ preventScroll: true });
                    if (document.activeElement === el)
                      issues.push("disabled control received focus");
                  }
                  if (!el.matches(".sb-press")) continue;
                  const style = getComputedStyle(el);
                  if (
                    touch &&
                    style.transitionDuration.split(",").some((t) => parseFloat(t) > 0.001)
                  )
                    issues.push("press transition ignores reduced motion");
                  if (
                    !touch &&
                    !el.matches(":disabled,[aria-disabled=true]") &&
                    !style.transitionProperty.match(/scale|all/)
                  )
                    issues.push("missing press transition");
                }
                return { issues, count: targets.length };
              } finally {
                clean();
              }
            },
            { name, touch },
          );
          controls += result.count;
          for (const issue of new Set(result.issues)) errors.push(name + " " + issue);
        }
        console.log(
          Object.keys(standalone).length +
            " examples, " +
            controls +
            " visible controls on " +
            (touch ? "touch" : "desktop") +
            " " +
            theme,
        );
        await page.close();
        if (errors.length) throw Error(errors.join("\n"));
      }
  } finally {
    await browser.close();
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
