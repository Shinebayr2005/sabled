import { solutions, scenarios } from "./skill-cases.mjs";
import { expect } from "@playwright/test";
import { build } from "vite";
import { chromium } from "@playwright/test";
import fs from "node:fs";
import { resolve } from "node:path";
fs.mkdirSync("dist", { recursive: true });
const root = fs.mkdtempSync(resolve("dist/browser-examples-"));
try {
  const { standalone, props } = JSON.parse(fs.readFileSync("apps/docs/public/sabled-api.json"));
  const demos = { ...standalone, ...solutions };
  const audit = process.argv.includes("--audit");
  const report = [];
  const motion = [];
  const output = "dist/component-audit";
  if (audit) fs.mkdirSync(output, { recursive: true });
  for (const [name, code] of Object.entries(demos))
    fs.writeFileSync(root + "/" + name + ".tsx", code);
  const bundle = async (file) => {
    const output = (
      await build({
        root,
        configFile: false,
        logLevel: "error",
        esbuild: { jsx: "automatic" },
        define: { "process.env.NODE_ENV": '"production"' },
        build: { lib: { entry: root + "/" + file, formats: ["iife"], name: "Demo" }, write: false },
      })
    )[0].output;
    const css = output
      .filter((item) => item.fileName.endsWith(".css"))
      .map((item) => item.source)
      .join("\n");
    if (!css) throw Error("Missing extracted CSS for " + file);
    return { code: output.find((item) => item.type === "chunk" && item.isEntry).code, css };
  };
  const button = await bundle("Button.tsx");
  if (
    !button.css.includes(".sb-ripple") ||
    button.css.includes("sb-plot-body") ||
    button.css.includes("sb-data-table") ||
    button.css.includes("sb-business") ||
    button.code.includes("No chart SVG found")
  )
    throw Error("unused styles");
  console.log("Button excluded chart and DataTable CSS");
  fs.writeFileSync(
    root + "/main.tsx",
    'import {createRoot} from "react-dom/client";import {flushSync} from "react-dom";' +
      Object.keys(demos)
        .map((name) => "import " + name + ' from "./' + name + '.tsx";')
        .join("") +
      "const list={" +
      Object.keys(demos).join(",") +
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
        await page.addStyleTag({ content: js.css });
        await page.evaluate((mode) => {
          document.documentElement.dataset.theme = mode;
          document.documentElement.classList.toggle("dark", mode === "dark");
        }, theme);
        if (audit)
          await page.addStyleTag({
            content:
              "body { background:var(--color-background, Canvas);color:var(--color-foreground, CanvasText);color-scheme:" +
              theme +
              " }",
          });
        await page.addScriptTag({ content: js.code });
        for (const name of Object.keys(standalone)) {
          current = name;
          const result = await page.evaluate(
            async ({ name, touch, audit }) => {
              const clean = window.run(name);
              if (audit) window.clean = clean;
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
                // every enabled button and link answers the pointer: press feedback or a transition
                if (!touch)
                  for (const el of targets) {
                    if (
                      !el.matches("button,a[href]") ||
                      el.matches(":disabled,[aria-disabled=true]")
                    )
                      continue;
                    // bare elements a demo passes in are the app's own markup, not the library's
                    if (el.closest(".sb-press") || !el.getAttribute("class")) continue;
                    // field triggers move with their frame (border and background), not by themselves
                    const moves = (node) =>
                      node instanceof Element &&
                      getComputedStyle(node)
                        .transitionDuration.split(",")
                        .some((t) => parseFloat(t) > 0);
                    if (
                      moves(el) ||
                      moves(el.parentElement) ||
                      moves(el.parentElement?.parentElement)
                    )
                      continue;
                    const text = (el.textContent || el.getAttribute("aria-label") || "").trim();
                    issues.push(
                      "no motion on " + el.tagName.toLowerCase() + " " + text.slice(0, 30),
                    );
                  }
                const review = [];
                {
                  for (const el of targets) {
                    const css = getComputedStyle(el);
                    if (el.matches(":disabled,[aria-disabled=true],input[type=hidden]")) continue;
                    const rect = el.getBoundingClientRect();
                    const id =
                      el.tagName.toLowerCase() +
                      "." +
                      (el.getAttribute("role") || el.getAttribute("type") || "");
                    if (
                      touch &&
                      audit &&
                      Math.min(rect.width, rect.height) < 24 &&
                      css.opacity !== "0"
                    )
                      review.push(id + " <24px");
                    if (
                      !touch &&
                      !el.matches(".sb-press") &&
                      el.matches("button,a[href]") &&
                      !el.closest(".sb-press")
                    )
                      review.push(id + " " + el.className.toString().slice(0, 100));
                    if (
                      !touch &&
                      css.transitionDuration !== "0s" &&
                      css.transitionProperty === "all"
                    )
                      review.push(id + " transition-all");
                  }
                }
                return { issues, count: targets.length, review: [...new Set(review)] };
              } finally {
                if (!audit) clean();
              }
            },
            { name, touch, audit },
          );
          if (audit) {
            const file = name + "-" + theme + "-" + (touch ? "touch" : "desktop") + ".png";
            await page.screenshot({
              path: output + "/" + file,
              animations: "disabled",
              fullPage: true,
            });
            await page.evaluate(() => window.clean());
            report.push({ name, theme, touch, file, ...result });
          }
          motion.push({ name, theme, touch, ...result });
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
        if (theme === "light" && !touch) {
          page.setDefaultTimeout(4000);
          for (const { kind, name, label } of scenarios) {
            current = name;
            await page.evaluate((n) => {
              window.dispose = window.run(n);
            }, name);
            const result = page.locator("[data-result]");
            const trigger = page.getByRole("button", { name: label });
            try {
              switch (kind) {
                case "Select":
                  await page.getByRole("combobox").click();
                  await page.getByText("Paris", { exact: true }).first().click();
                  await expect(result).toHaveText("a");
                  break;
                case "Switch":
                  await page.locator("input").focus();
                  await page.keyboard.press("Space");
                  await expect(result).toHaveText("true");
                  break;
                case "Confirm":
                  await trigger.click();
                  await page.getByText(label, { exact: true }).last().waitFor();
                  await page.keyboard.press("Escape");
                  await expect(result).toHaveText("false");
                  break;
                case "Input":
                  await page.getByRole("textbox").fill("bad");
                  await expect(page.getByText("Invalid")).toBeVisible();
                  await page.getByRole("textbox").fill("a@b.com");
                  await expect(page.getByText("Invalid")).toHaveCount(0);
                  break;
                case "DataTable":
                  await page.getByRole("textbox", { name: label }).fill("Ada");
                  await expect(result).toHaveText("Ada");
                  break;
                case "Dropdown":
                  await trigger.focus();
                  await page.keyboard.press("Enter");
                  await page.getByText("Edit", { exact: true }).click();
                  await expect(result).toHaveText("edit");
                  break;
                case "LineChart":
                  await page.locator(".sb-plot-body").press("End");
                  await expect(page.locator(".sb-plot-body")).toHaveAttribute(
                    "aria-valuetext",
                    /Feb/,
                  );
                  break;
                case "CheckboxGroup":
                  await page.getByText("A", { exact: true }).click();
                  await expect(result).toHaveText("A");
                  break;
                case "Modal":
                  await trigger.click();
                  await expect(page.getByRole("dialog")).toBeVisible();
                  await page.keyboard.press("Escape");
                  await expect(result).toHaveText("");
                  break;
                case "RadioGroup":
                  await page.getByText("B", { exact: true }).click();
                  await expect(result).toHaveText("b");
                  break;
                default:
                  throw Error(kind);
              }
            } catch (error) {
              throw Error(name, { cause: error });
            } finally {
              await page.evaluate(() => window.dispose());
            }
          }
          console.log(scenarios.length, "bilingual reference interactions passed");
        }
        await page.close();
        if (errors.length) throw Error(errors.join("\n"));
      }
  } finally {
    fs.writeFileSync("dist/motion.json", JSON.stringify(motion, null, 2));
    if (audit) {
      fs.writeFileSync(output + "/results.json", JSON.stringify(report, null, 2));
      const rows = Object.keys(standalone).map((name) => {
        const runs = report.filter((r) => r.name === name);
        const fields = props[name];
        const events = fields.filter((p) => /^on[A-Z]/.test(p.name)).map((p) => p.name);
        return (
          "| " +
          name +
          " | " +
          fields.length +
          " | " +
          (events.join(", ") || "-") +
          " | " +
          fields.filter((p) => p.default != null).length +
          " | " +
          runs
            .map((r) => "[" + r.theme + (r.touch ? " mobile" : " desktop") + "](" + r.file + ")")
            .join(" ") +
          " | " +
          ([...new Set(runs.flatMap((r) => r.review))].join(", ") || "-") +
          " |"
        );
      });
      fs.writeFileSync(
        output + "/index.md",
        [
          "| Component | Props | Events | Defaults | Screenshots | Review candidates |",
          "|---|---|---|---|---|---|",
          ...rows,
        ].join("\n"),
      );
    }
    await browser.close();
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
