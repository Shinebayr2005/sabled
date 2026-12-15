import { chromium } from "@playwright/test";
import { build } from "vite";
import fs from "node:fs";
import { resolve } from "node:path";
fs.mkdirSync("dist", { recursive: true });
const root = fs.mkdtempSync(resolve("dist/chart-bench-"));
try {
  fs.writeFileSync(
    root + "/bench.jsx",
    `import React from "react";
import {createRoot} from "react-dom/client";
import {flushSync} from "react-dom";
import {LineChart,ScatterChart} from "sabled";
window.measure=(scatter,n)=>{
const Chart=scatter?ScatterChart:LineChart;
const root=createRoot(document.querySelector("main"));
const labels=Array.from({length:n},(_,i)=>String(i));
const series=[{name:"Sales",values:labels.map((_,i)=>Math.sin(i/20)),points:labels.map((_,i)=>({x:i,y:Math.cos(i/20)}))}];
const run=(props)=>{
const start=performance.now();
flushSync(()=>root.render(<Chart labels={labels} series={series} aria-label="Benchmark" animate={false} {...props}/>));
document.querySelector("svg").getBoundingClientRect();
return Math.round((performance.now()-start)*10)/10;
};
const mount=run({});
const start=performance.now();
flushSync(()=>document.querySelector(".sb-plot-body").dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true})));
document.querySelector("svg").getBoundingClientRect();
const update=Math.round((performance.now()-start)*10)/10;
const range=run({range:[0,n/2-1]});
root.unmount();return [mount,update,range]
};`,
  );
  const result = await build({
    root,
    configFile: false,
    logLevel: "error",
    define: { "process.env.NODE_ENV": '"production"' },
    build: { lib: { entry: root + "/bench.jsx", formats: ["iife"], name: "Bench" }, write: false },
  });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
    await page.setContent("<main></main>");
    for (const item of result[0].output) {
      if (item.fileName.endsWith(".css")) await page.addStyleTag({ content: item.source });
    }
    await page.addScriptTag({ content: result[0].output.find((item) => item.isEntry).code });
    for (const scatter of [false, true])
      for (const n of [100, 1000, 10000]) {
        const values = await page.evaluate(
          ([s, count]) => Array.from({ length: 4 }, () => window.measure(s, count)).slice(1),
          [scatter, n],
        );
        console.log(
          scatter ? "Scatter" : "Line",
          n,
          ...[0, 1, 2].map((i) => values.map((row) => row[i]).sort((a, b) => a - b)[1]),
        );
      }
  } finally {
    await browser.close();
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
