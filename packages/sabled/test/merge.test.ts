/**
 * merge(): the caller's class wins over ours. Tailwind itself is the judge:
 * every utility the library uses is compiled and paired with what callers write.
 */
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import postcss from "postcss";
import { compile } from "tailwindcss";
import { describe, expect, it } from "vitest";
import { merge } from "../src/utils/cx";

const CALLER = `
  p-6 px-6 py-6 ps-6 pe-6 pt-6 pb-6 m-6 mx-auto my-6 ms-6 me-6 mt-6 mb-6 -mt-6
  w-72 w-full w-1/2 w-[42px] h-20 h-auto size-20 min-w-0 min-w-40 max-w-md max-w-none min-h-20 max-h-20
  gap-7 gap-x-7 gap-y-7 inset-3 inset-x-3 top-3 start-3 end-3 bottom-3
  rounded-full rounded-none rounded-xl rounded-[7px] rounded-t-xl rounded-s-xl rounded-tl-xl
  bg-red-500 bg-red-500/40 bg-transparent bg-[#123456] bg-[url(/a.png)] bg-cover bg-center bg-no-repeat bg-linear-to-r
  text-red-500 text-white text-[#123456] text-xs text-3xl text-[13px] text-sm/6 text-center text-end
  font-thin font-black font-mono leading-9 tracking-wide italic underline no-underline uppercase truncate
  whitespace-normal wrap-anywhere
  border border-0 border-4 border-t border-red-500 border-dashed border-none border-t-red-500 border-[3px] border-[#123456]
  block inline-block flex inline-flex grid hidden static relative absolute sticky fixed invisible
  flex-col flex-row flex-wrap flex-nowrap flex-1 flex-none grow shrink-0 basis-20 order-2
  items-start justify-start self-end content-center justify-items-center place-items-center
  overflow-visible overflow-auto overflow-x-auto z-50 opacity-30 cursor-help select-text pointer-events-auto
  shadow-lg shadow-none shadow-red-500/50 ring-2 ring-red-500 outline-none outline-4 outline-red-500 outline-offset-4
  transition-none transition-opacity duration-500 ease-linear delay-100 animate-none
  scale-110 rotate-45 translate-x-2 -translate-y-2 origin-top aspect-square object-cover object-top fill-red-500 stroke-red-500 stroke-2
  grid-cols-4 col-span-2 list-disc resize-none align-top line-clamp-2
`
  .trim()
  .split(/\s+/);

const files = (readdirSync("src", { recursive: true }) as string[]).filter((f) =>
  /\.tsx?$/.test(f),
);
const tokens = new Set(
  files
    .flatMap((f) => readFileSync(join("src", f), "utf8").split(/[\s"'`{}]+/))
    .filter((t) => /^[-a-z![]/.test(t)),
);

const require = createRequire(import.meta.url);
const compiler = await compile(
  readFileSync("src/styles/theme.css", "utf8") + '\n@import "tailwindcss/utilities.css";',
  {
    base: "src/styles",
    loadStylesheet: async (id, base) => {
      const path = id.startsWith(".")
        ? join(base, id)
        : require.resolve(id === "tailwindcss" ? "tailwindcss/index.css" : id);
      return { path, base: dirname(path), content: readFileSync(path, "utf8") };
    },
  },
);
const css = postcss.parse(compiler.build([...tokens, ...CALLER]));

const SIDES = ["top", "right", "bottom", "left"];
const LOGICAL: Record<string, string> = {
  "inline-start": "left",
  "inline-end": "right",
  "block-start": "top",
  "block-end": "bottom",
};
const CORNERS: Record<string, string[]> = {
  "border-radius": ["top-left", "top-right", "bottom-right", "bottom-left"].map(
    (c) => `border-${c}-radius`,
  ),
  "border-start-start-radius": ["border-top-left-radius"],
  "border-start-end-radius": ["border-top-right-radius"],
  "border-end-start-radius": ["border-bottom-left-radius"],
  "border-end-end-radius": ["border-bottom-right-radius"],
};
/** The longhands a declaration sets, logical sides written as in left-to-right text. */
function longhands(prop: string): string[] {
  if (CORNERS[prop]) return CORNERS[prop];
  let p = prop;
  for (const [from, to] of Object.entries(LOGICAL)) p = p.replace(from, to);
  p = p.replace(/^inset-(top|right|bottom|left)$/, "$1");
  const box = /^(padding|margin|inset|border)(?:-(inline|block))?(?:-(width|style|color))?$/.exec(
    p,
  );
  if (box) {
    const [, name, axis, kind] = box;
    const sides =
      axis === "inline" ? ["right", "left"] : axis === "block" ? ["top", "bottom"] : SIDES;
    return sides.map((s) => (name === "inset" ? s : `${name}-${s}${kind ? `-${kind}` : ""}`));
  }
  if (p === "overflow") return ["overflow-x", "overflow-y"];
  if (p === "gap") return ["row-gap", "column-gap"];
  if (p === "flex") return ["flex-grow", "flex-shrink", "flex-basis"];
  if (p === "place-items") return ["align-items", "justify-items"];
  return [p];
}

interface Utility {
  at: number;
  sets: Map<string, string>;
}
const utilities = new Map<string, Utility>();
let at = 0;
css.walkRules((rule) => {
  const name = /^\.((?:\\.|[\w-])+)$/.exec(rule.selector)?.[1].replace(/\\/g, "");
  if (!name || (rule.parent as postcss.AtRule).name === "media") return;
  const sets = new Map<string, string>();
  for (const node of rule.nodes)
    if (node.type === "decl" && !node.prop.startsWith("--"))
      for (const p of longhands(node.prop)) sets.set(p, node.value);
  // a shadow or ring colour is only a variable
  if (!sets.size)
    for (const node of rule.nodes) if (node.type === "decl") sets.set(node.prop, node.value);
  if (sets.size && !utilities.has(name)) utilities.set(name, { at: at++, sets });
});
const ours = [...utilities.keys()].filter((name) => tokens.has(name) && !/^!|^[^[]*:/.test(name));

describe("merge", () => {
  it("knows the utilities of the library and of its callers", () => {
    expect(CALLER.filter((name) => !utilities.has(name))).toEqual([]);
    expect(ours.length).toBeGreaterThan(300);
  });

  it("no class of ours beats the caller's in Tailwind's order", () => {
    const lost: string[] = [];
    for (const mine of CALLER)
      for (const own of ours) {
        if (mine === own || !merge(own, mine).split(" ").includes(own)) continue;
        const a = utilities.get(mine)!;
        const b = utilities.get(own)!;
        const both = [...a.sets].filter(
          ([p, v]) => b.sets.has(p) && b.sets.get(p) !== v && !v.includes("var(--tw-"),
        );
        // two corner pairs share one corner: ours still has to round the other
        const half = own.startsWith("rounded-") && [...b.sets.keys()].some((p) => !a.sets.has(p));
        if (both.length && !half && b.at > a.at)
          lost.push(`${own} beats ${mine} (${both.map(([p]) => p)})`);
      }
    expect(lost.join("\n")).toBe("");
  });

  it("drops nothing the caller's class does not replace", () => {
    const gone: string[] = [];
    for (const mine of CALLER)
      for (const own of ours) {
        if (mine === own || merge(own, mine).split(" ").includes(own)) continue;
        const missing = [...utilities.get(own)!.sets.keys()].filter(
          (p) =>
            !utilities.get(mine)!.sets.has(p) &&
            // nothing left to time, and a line height that belonged to the old size
            !(mine === "transition-none" && p.startsWith("transition-")) &&
            !(mine === "text-[13px]" && own.startsWith("text-") && p === "line-height"),
        );
        if (missing.length) gone.push(`${mine} drops ${own} (${missing})`);
      }
    expect(gone.join("\n")).toBe("");
  });

  it.each([
    ["px-3 py-2", "p-4", "p-4"],
    ["p-4", "px-2", "p-4 px-2"],
    ["w-8 h-8", "size-10", "size-10"],
    ["bg-primary hover:bg-primary/90", "bg-red-500", "bg-red-500"],
    ["px-6 lg:px-8", "p-4", "p-4"],
    [
      "dark:bg-default-100 before:bg-primary [&>svg]:bg-primary",
      "bg-white",
      "before:bg-primary [&>svg]:bg-primary bg-white",
    ],
    ["size-6 pointer-coarse:size-8!", "size-5", "pointer-coarse:size-8! size-5"],
    ["size-6 pointer-coarse:size-8!", "size-5!", "size-5!"],
    ["bg-primary hover:bg-primary/90", "hover:bg-red-500", "bg-primary hover:bg-red-500"],
    ["rounded-md", "sm:rounded-full", "rounded-md sm:rounded-full"],
    ["rounded-md", "!rounded-full", "!rounded-full"],
    ["[&>svg]:size-4 size-8", "[&>svg]:size-6", "size-8 [&>svg]:size-6"],
    ["data-[side=top]:mt-2", "data-[side=top]:mt-4", "data-[side=top]:mt-4"],
    ["group-hover:opacity-50", "group-hover:opacity-100", "group-hover:opacity-100"],
    ["text-sm text-default-700", "text-red-500", "text-sm text-red-500"],
    ["text-sm text-default-700", "text-lg", "text-default-700 text-lg"],
    ["outline-none", "outline-2", "outline-2"],
    ["-ms-2", "ms-0", "ms-0"],
    ["sb sb-press sb-button", "sb-mine my-card", "sb sb-press sb-button sb-mine my-card"],
    ["top-0 p-4 m-2 table", "top-nav p-card m-brand", "top-0 p-4 m-2 table top-nav p-card m-brand"],
    ["flex p-2", "constructor toString __proto__", "flex p-2 constructor toString __proto__"],
    ["flex  gap-2", undefined, "flex  gap-2"],
    ["flex gap-2", " ", "flex gap-2"],
  ])("%s + %s", (own, caller, out) => {
    expect(merge(own, caller)).toBe(out);
  });

  it("a later caller wins over an earlier one", () => {
    expect(merge("p-2", "p-4", "p-6")).toBe("p-6");
  });
});
