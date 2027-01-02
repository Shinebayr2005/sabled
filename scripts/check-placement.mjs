// Put every standalone docs example where apps put components (a grid cell, a
// flex row beside other content, a flex column, a phone's width; left to right
// and right to left) and fail when one pushes out of the room it was given,
// or shrinks to nothing.
//
// `npm run check:placement`, after a build. `-- --only=Table,Tabs` for a few.
import { chromium } from "@playwright/test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "vite";

const only = process.argv
  .find((arg) => arg.startsWith("--only="))
  ?.slice(7)
  .split(",");

// Nothing here sets min-width: 0. Grid and flex items refuse to get narrower
// than their content by default, which is what an app meets first.
const places = {
  block: { width: 288, css: "" },
  grid: { width: 288, css: "display:grid" },
  "two columns": {
    width: 720,
    css: "display:grid;grid-template-columns:1fr 1fr;gap:16px",
    twice: true,
  },
  "flex row": { width: 448, css: "display:flex;gap:16px", beside: true },
  "flex column": { width: 288, css: "display:flex;flex-direction:column" },
};

// Made to hang over their own edge: a third of the count, and the 4px that
// keep slide borders and focus rings from being cut.
const hangs = { Badge: 8, Carousel: 4 };

// Empty until the app gives it a size or content, which its example leaves out.
const unsized = ["Skeleton"];

mkdirSync("dist", { recursive: true });
const root = mkdtempSync(resolve("dist/placement-"));
try {
  const { standalone } = JSON.parse(readFileSync("apps/docs/public/sabled-api.json", "utf8"));
  const names = Object.keys(standalone).filter((name) => !only || only.includes(name));
  for (const name of names) writeFileSync(root + "/" + name + ".tsx", standalone[name]);
  writeFileSync(
    root + "/main.tsx",
    'import {createRoot} from "react-dom/client";import {flushSync} from "react-dom";' +
      names.map((name) => "import " + name + ' from "./' + name + '.tsx";').join("") +
      "const list={" +
      names.join(",") +
      "};window.mount=(name,el)=>{const C=list[name];const root=createRoot(el);flushSync(()=>root.render(<C/>));return ()=>flushSync(()=>root.unmount())};",
  );
  const output = (
    await build({
      root,
      configFile: false,
      logLevel: "error",
      esbuild: { jsx: "automatic" },
      define: { "process.env.NODE_ENV": '"production"' },
      build: {
        lib: { entry: root + "/main.tsx", formats: ["iife"], name: "Placement" },
        write: false,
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
    const runs = Object.entries(places).flatMap((entry) =>
      ["ltr", "rtl"].map((dir) => [entry, dir]),
    );
    // two pages at a time, each in its own window so neither waits in the background
    const worker = async () => {
      while (runs.length) {
        const [[place, { width, css: layout, twice, beside }], dir] = runs.shift();
        const page = await browser.newPage({
          viewport: { width: width + 32, height: 800 },
          reducedMotion: "reduce",
        });
        page.on("pageerror", (e) => failures.push(`${place}, ${dir}: ${e.message}`));
        await page.route("**/*", (route) => route.abort());
        await page.setContent(
          `<!doctype html><html dir="${dir}"><style>body{margin:16px}</style><div id="host"></div>`,
        );
        await page.addStyleTag({ content: css });
        await page.addScriptTag({ content: js });
        for (const name of names) {
          const issue = await page.evaluate(
            async ({ name, layout, twice, beside, width, hang, unsized }) => {
              const host = document.getElementById("host");
              // the example's own elements are the items of the grid or row
              host.style.cssText = `width:${width}px;overflow-x:auto;${layout}`;
              const slot = () => {
                const el = document.createElement("div");
                el.style.display = "contents";
                host.append(el);
                return el;
              };
              const slots = [slot()];
              if (twice) slots.push(slot());
              if (beside) {
                const label = document.createElement("div");
                label.style.cssText = "flex:none;width:80px";
                label.textContent = "Label";
                host.prepend(label);
              }
              const clean = slots.map((el) => window.mount(name, el));
              // measured layouts (charts, sliders, overflow lists) settle
              for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
              const over = host.scrollWidth - host.clientWidth;
              const limit = host.getBoundingClientRect();
              const label = (el) =>
                el.tagName.toLowerCase() +
                "." +
                String(el.className?.baseVal ?? el.className).slice(0, 60);
              let result = null;
              if (over > hang + 1) {
                const wide = [...host.querySelectorAll("*")].find((el) => {
                  const r = el.getBoundingClientRect();
                  return r.width && (r.right > limit.right + 1 || r.left < limit.left - 1);
                });
                result = `${over}px too wide` + (wide ? ` (${label(wide)})` : "");
              } else if (!unsized) {
                const gone = [...slots[0].children].find((el) => {
                  const s = getComputedStyle(el);
                  const r = el.getBoundingClientRect();
                  return (
                    el.matches(".sb") && // not the example's own empty wrappers
                    !/absolute|fixed/.test(s.position) &&
                    s.display !== "none" &&
                    s.display !== "contents" &&
                    r.height > 1 &&
                    r.width < 1
                  );
                });
                if (gone) result = `shrinks to nothing (${label(gone)})`;
              }
              clean.forEach((unmount) => unmount());
              host.replaceChildren();
              return result;
            },
            {
              name,
              layout,
              twice,
              beside,
              width,
              hang: hangs[name] ?? 0,
              unsized: unsized.includes(name),
            },
          );
          if (issue) failures.push(`${name} in ${place}, ${dir}: ${issue}`);
        }
        await page.close();
      }
    };
    await Promise.all([worker(), worker()]);
  } finally {
    await browser.close();
  }
  if (failures.length) {
    failures.sort();
    console.error(failures.join("\n"));
    console.error(`\n${failures.length} placements failed`);
    process.exitCode = 1;
  } else
    console.log(
      `${names.length} examples keep to their room in ${Object.keys(places).length} places, in both directions`,
    );
} finally {
  rmSync(root, { recursive: true, force: true });
}
