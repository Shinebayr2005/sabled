// Exercise actual production SSR, including React markup generation.
import { performance } from "node:perf_hooks";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
process.env.NODE_ENV = "production";
const { createElement } = await import("react");
const { renderToString } = await import("react-dom/server");
const dirs = [...process.argv.slice(2), "packages/sabled"];
const libs = await Promise.all(
  dirs.map((dir) => import(pathToFileURL(resolve(dir, "dist/esm/index.js")))),
);
const date = new Date(2026, 0, 5);
for (const count of [1000, 10000]) {
  const options = Array.from({ length: count }, (_, value) => ({
    value,
    label: "Item " + value,
    group: "Items",
  }));
  const events = options.map((o) => ({ date, title: o.label, key: String(o.value) }));
  for (const [name, props] of [
    ["Select", { native: true, options }],
    ["EventCalendar", { month: date, events }],
  ]) {
    const elements = libs.map((lib) => createElement(lib[name], props));
    const timings = libs.map(() => []);
    const hash = (el) => createHash("sha256").update(renderToString(el)).digest("hex");
    for (const el of elements)
      assert.equal(hash(el), hash(elements[0]), "Different rendered markup");
    for (let n = 0; n < 12; n++)
      for (let i = 0; i < libs.length; i++) {
        const index = (i + n) % libs.length;
        const start = performance.now();
        renderToString(elements[index]);
        if (n >= 3) timings[index].push(performance.now() - start);
      }
    console.log(
      name,
      count,
      "SSR median ms (9 samples)",
      timings.map((t, i) => [dirs[i], Number(t.sort((a, b) => a - b)[4].toFixed(2))]),
    );
  }
}
