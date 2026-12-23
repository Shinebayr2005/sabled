import postcss from "postcss";
import { expect, it } from "vitest";
// @ts-expect-error the build script has no types
import slim from "../scripts/postcss-slim.mjs";

const run = (css: string) => postcss([slim()]).process(css, { from: undefined }).css;

it("writes a token once when .light repeats :root, and keeps what differs", () => {
  const out = postcss.parse(
    run(
      ":root,:host{--a:1;--b:2;--c:3}.light,[data-theme=light]{color-scheme:light;--a:1;--b:9}.dark{--a:0;--b:0}",
    ),
  );
  const rules = out.nodes.map((n) => n.toString().replace(/\s/g, ""));
  expect(rules).toEqual([
    ":root,:host{--b:2;--c:3}",
    ":root,:host,.light,[data-theme=light]{--a:1}",
    ".light,[data-theme=light]{color-scheme:light;--b:9}",
    ".dark{--a:0;--b:0}",
  ]);
});
