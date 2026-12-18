// Render time of sabled next to antd, Mantine, HeroUI and MUI.
//
// Each library is bundled with React in production mode, then loaded into a
// fresh Chromium page for every run (so CSS-in-JS caches start cold, as on a
// real first visit). A run mounts many copies of one component in a single
// synchronous React commit and forces layout, so style injection and layout
// count too. The median of RUNS runs is kept.
//
// Run from the repository root after `npm run build` and
// `npm install --prefix bench/compare`:
//   npm run bench:compare   (writes apps/docs/src/render-compare.json)
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import tailwind from "@tailwindcss/vite";
import { build } from "vite";

const here = dirname(fileURLToPath(import.meta.url));
const tmp = join(here, ".entries");
const RUNS = Number(process.env.RUNS ?? 9);

/** Copies per run. */
const SCENARIOS = { button: 1000, input: 500, select: 200 };

// Idiomatic markup for each scenario. `i` is the copy, `k` changes the labels
// for the update run.
const LIBS = {
  sabled: {
    head: `import { Button, Input, Select } from "sabled";`,
    wrap: `(el) => el`,
    button: `<Button>Save {i + k}</Button>`,
    input: `<Input aria-label="Name" placeholder="Name" />`,
    select: `<Select aria-label="Fruit" options={OPTIONS} />`,
  },
  antd: {
    head: `import { Button, Input, Select } from "antd";`,
    wrap: `(el) => el`,
    button: `<Button>Save {i + k}</Button>`,
    input: `<Input aria-label="Name" placeholder="Name" />`,
    select: `<Select aria-label="Fruit" options={OPTIONS} style={{ width: 200 }} />`,
  },
  mantine: {
    head: `import "@mantine/core/styles.css";\nimport { Button, MantineProvider, Select, TextInput } from "@mantine/core";`,
    wrap: `(el) => <MantineProvider>{el}</MantineProvider>`,
    button: `<Button>Save {i + k}</Button>`,
    input: `<TextInput aria-label="Name" placeholder="Name" />`,
    select: `<Select aria-label="Fruit" data={OPTIONS} />`,
  },
  heroui: {
    head: `import "./heroui.css";\nimport { Button, Input, ListBox, Select } from "@heroui/react";`,
    wrap: `(el) => el`,
    button: `<Button>Save {i + k}</Button>`,
    input: `<Input aria-label="Name" placeholder="Name" />`,
    select: `<Select aria-label="Fruit" placeholder="Fruit">
      <Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
      <Select.Popover>
        <ListBox>{OPTIONS.map((o) => <ListBox.Item key={o.value} id={o.value} textValue={o.label}>{o.label}</ListBox.Item>)}</ListBox>
      </Select.Popover>
    </Select>`,
  },
  mui: {
    head: `import { Button, MenuItem, Select, TextField } from "@mui/material";`,
    wrap: `(el) => el`,
    button: `<Button variant="contained">Save {i + k}</Button>`,
    input: `<TextField size="small" label="Name" />`,
    select: `<Select size="small" value="" displayEmpty inputProps={{ "aria-label": "Fruit" }}>
      {OPTIONS.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
    </Select>`,
  },
};

const entry = (lib) => {
  const l = LIBS[lib];
  const scenarios = Object.keys(SCENARIOS)
    .map((s) => `    ${s}: (i, k) => (${l[s]}),`)
    .join("\n");
  return `import * as React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
${l.head}

const OPTIONS = ["Apple", "Banana", "Cherry", "Grape", "Lemon", "Mango", "Orange", "Peach", "Pear", "Plum"].map(
  (label) => ({ value: label.toLowerCase(), label }),
);

window.BENCH = {
  React, createRoot, flushSync,
  wrap: ${l.wrap},
  scenarios: {
${scenarios}
  },
};
`;
};

const bundle = async (lib) => {
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  writeFileSync(join(tmp, "entry.jsx"), entry(lib));
  writeFileSync(
    join(tmp, "heroui.css"),
    `@import "tailwindcss" source(none);\n@source "./";\n@import "@heroui/styles";\n`,
  );
  const [out] = await build({
    configFile: false,
    root: here,
    logLevel: "error",
    plugins: lib === "heroui" ? [tailwind()] : [],
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    // Every library resolves the same React as the page itself.
    resolve: { dedupe: ["react", "react-dom"] },
    build: {
      write: false,
      cssCodeSplit: false,
      lib: { entry: join(tmp, "entry.jsx"), name: "Bench", formats: ["iife"], fileName: "bench" },
    },
  });
  let js = "";
  let css = "";
  for (const item of out.output) {
    if (item.type === "chunk") js += item.code;
    else if (item.fileName.endsWith(".css")) css += item.source;
  }
  return { js, css };
};

// Runs inside the page.
const run = ({ name, n }) => {
  const { React, createRoot, flushSync, wrap, scenarios } = window.BENCH;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const list = (k) =>
    wrap(
      React.createElement(
        "div",
        null,
        Array.from({ length: n }, (_, i) =>
          React.createElement(React.Fragment, { key: i }, scenarios[name](i, k)),
        ),
      ),
    );
  const t0 = performance.now();
  flushSync(() => root.render(list(0)));
  void document.body.offsetHeight;
  const mount = performance.now() - t0;
  const t1 = performance.now();
  flushSync(() => root.render(list(1)));
  void document.body.offsetHeight;
  const update = performance.now() - t1;
  // DOM elements per copy: shows every copy really rendered.
  const nodes = Math.round(host.querySelectorAll("*").length / n);
  return { mount, update, nodes };
};

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return Math.round(s[s.length >> 1] * 10) / 10;
};

const browser = await chromium.launch();
const rows = [];
try {
  for (const lib of Object.keys(LIBS)) {
    const { js, css } = await bundle(lib);
    for (const [name, n] of Object.entries(SCENARIOS)) {
      const mount = [];
      const update = [];
      let nodes = 0;
      for (let r = 0; r < RUNS; r++) {
        const page = await browser.newPage();
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.setContent("<!doctype html><html><head></head><body></body></html>");
        if (css) await page.addStyleTag({ content: css });
        await page.addScriptTag({ content: js });
        const t = await page.evaluate(run, { name, n });
        await page.close();
        if (errors.length) throw new Error(`${lib} ${name}: ${errors[0]}`);
        mount.push(t.mount);
        update.push(t.update);
        nodes = t.nodes;
      }
      const row = {
        scenario: name,
        copies: n,
        lib,
        mount: median(mount),
        update: median(update),
        nodes,
      };
      rows.push(row);
      console.log(
        name.padEnd(7),
        String(n).padStart(5),
        lib.padEnd(8),
        row.mount,
        "ms mount,",
        row.update,
        "ms update,",
        nodes,
        "nodes",
      );
    }
  }
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}

const out = process.argv.indexOf("--json");
if (out > 0)
  writeFileSync(
    process.argv[out + 1],
    JSON.stringify(
      {
        measured: new Date().toISOString().slice(0, 10),
        method: `Fresh headless Chromium page per run, React production, one synchronous commit plus forced layout, median of ${RUNS} runs.`,
        rows,
      },
      null,
      2,
    ) + "\n",
  );
