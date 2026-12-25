/**
 * Every component with random props of the right type but awkward values
 * (NaN, -1, "", null, a 2,000-letter word, an empty list), in StrictMode:
 * rendered, changed while mounted, clicked, typed into and unmounted. It must
 * not throw, warn, write "NaN" or "undefined" on the page, or leave anything
 * behind. The seed is fixed, so a failure names the props to try again;
 * STRESS_SEED=2 STRESS_RUNS=200 looks further.
 */
import React, { StrictMode } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import props from "../../../apps/docs/src/generated/props.json";
import * as S from "../src";
import { BASE } from "./base-cases";
import { MORE } from "./more-cases";

type Row = { name: string; type?: string };

const SEED = Number(process.env.STRESS_SEED ?? 1);
const RUNS = Number(process.env.STRESS_RUNS ?? 24);

/** mulberry32: small, repeatable random numbers. */
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const long = "Ө".repeat(2000);
const strings = ["", " ", long, "a", "Сайн байна уу", "שלום", "👩‍👩‍👧‍👦", "<b>x</b>", "constructor", "0"];
const numbers = [0, 1, -1, 2.5, 100, 5000];
const nodes = [null, "", 0, long, "text", false, <b>bold</b>, "two words"];

/** Numbers that come from data, so a failed parse or 0 / 0 reaches them as NaN. */
const DATA =
  /^(value|defaultValue|current|defaultCurrent|total|count|page|defaultPage|max|min|maxValue|minValue|delta|trend|target|low|high)$/;

/** Props whose wrong value is the caller's mistake, or that replace the element. */
const SKIP = new Set(["as", "id", "name", "src", "type", "container", "target", "href", "locale"]);

const NONE = Symbol("no value for this type");
const valueOf = (row: Row, pick: <T>(list: readonly T[]) => T): unknown => {
  const type = row.type ?? "";
  if (SKIP.has(row.name)) return NONE;
  if (type === "boolean") return pick([true, false]);
  if (type === "string") return row.name === "className" ? "extra" : pick(strings);
  if (type === "number") return pick(DATA.test(row.name) ? [...numbers, NaN, NaN] : numbers);
  if (type === "string | number") return pick([...strings, ...numbers]);
  if (type === "ReactNode") return pick(nodes);
  if (/^(readonly )?[\w.<>]+\[\]$/.test(type)) return [];
  if (type === "Date" || type === "null | Date")
    return pick([new Date(2026, 1, 28), new Date(1, 0, 1), new Date(9999, 11, 31)]);
  if (type === "(value: number) => string" || type === "(v: number) => string") return String;
  if (/^\(.*\) => void$/.test(type)) return () => {};
  if (/[<(]/.test(type)) return NONE;
  const literals = type.split(" | ").filter((t) => /^("[^"]*"|-?\d+)$/.test(t));
  if (literals.length) return JSON.parse(pick(literals));
  return NONE;
};

const show = (p: object) =>
  JSON.stringify(p, (_, v) =>
    typeof v === "function"
      ? "fn"
      : typeof v === "number" && !Number.isFinite(v)
        ? String(v)
        : v === long
          ? "<long>"
          : v,
  );

/** Text or attributes a person or a browser would trip over. */
const garbage = () => {
  const found = new Set<string>();
  for (const el of document.body.querySelectorAll("*")) {
    for (const a of el.attributes)
      if (/\b(NaN|undefined|Infinity)\b|\[object /.test(a.value) && a.name !== "class")
        found.add(`<${el.localName} ${a.name}="${a.value.slice(0, 80)}">`);
    for (const n of el.childNodes)
      if (
        n.nodeType === 3 &&
        /\b(NaN|undefined|Infinity)\b|\[object |Invalid Date/.test(n.nodeValue!)
      )
        found.add(`text in <${el.localName}>: ${n.nodeValue!.slice(0, 80)}`);
  }
  return [...found];
};

const poke = (root: HTMLElement) => {
  const some = (selector: string, n: number) =>
    [...root.querySelectorAll<HTMLElement>(selector)].slice(0, n);
  for (const el of some("input:not([type=file]):not([type=hidden]), textarea", 3)) {
    fireEvent.focus(el);
    if (!/checkbox|radio|range|color/.test((el as HTMLInputElement).type))
      fireEvent.change(el, { target: { value: "7" } });
    for (const key of ["ArrowDown", "ArrowUp", "Enter"]) fireEvent.keyDown(el, { key });
    fireEvent.blur(el);
  }
  for (const el of some("button, [role=button], [role=combobox], [tabindex='0']", 4)) {
    fireEvent.pointerEnter(el);
    fireEvent.click(el);
    for (const key of ["ArrowDown", "ArrowRight", "Home", "End", "Escape"])
      fireEvent.keyDown(el, { key });
    fireEvent.pointerLeave(el);
  }
};

let errors: string[] = [];
// React reports what an event handler throws here
const uncaught = (e: ErrorEvent) => {
  e.preventDefault();
  errors.push(`uncaught ${e.message}`);
};
beforeEach(() => {
  errors = [];
  window.addEventListener("error", uncaught);
  vi.spyOn(console, "error").mockImplementation((...args) => {
    // React's own %s message, filled in
    let i = 1;
    errors.push(
      String(args[0])
        .replace(/%s/g, () => String(args[i++]))
        .slice(0, 300),
    );
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => window.removeEventListener("error", uncaught));

const CASES = { ...BASE, ...MORE };
const table = props as Record<string, Row[]>;

it("covers every documented component", () =>
  // the rest are inner parts the package doesn't export; Message is shown by message()
  expect(
    Object.keys(table).filter((name) => name in S && !(name in CASES) && name !== "Message"),
  ).toEqual([]));

describe("random props", () => {
  for (const [name, factory] of Object.entries(CASES)) {
    it(
      name,
      () => {
        const rows = table[name] ?? [];
        const next = random(SEED * 7919 + [...name].reduce((h, c) => h * 31 + c.charCodeAt(0), 7));
        const pick = <T,>(list: readonly T[]) => list[Math.floor(next() * list.length)];
        const some = () => {
          const out: Record<string, unknown> = {};
          for (const row of rows) {
            if (next() > 0.3) continue;
            const v = valueOf(row, pick);
            if (v !== NONE) out[row.name] = v;
          }
          return out;
        };
        const problems: string[] = [];
        for (let run = 0; run < RUNS; run++) {
          const [first, second] = [some(), some()];
          let step = `render ${show(first)}`;
          const note = (what: string) => problems.push(`${what}\n    at ${step}`);
          const look = () => {
            garbage().forEach(note);
            errors.splice(0).forEach(note);
          };
          try {
            const view = render(<StrictMode>{factory(first)}</StrictMode>);
            look();
            step = `use ${show(first)}`;
            act(() => poke(document.body));
            look();
            step = `change ${show(first)} -> ${show(second)}`;
            view.rerender(<StrictMode>{factory(second)}</StrictMode>);
            look();
            step = `unmount ${show(second)}`;
            view.unmount();
            look();
            if (document.body.style.overflow) note(`body stays ${document.body.style.cssText}`);
          } catch (e) {
            errors.splice(0);
            note(`throws ${(e as Error).message?.slice(0, 300)}`);
          }
          cleanup();
          document.body.innerHTML = "";
          document.body.removeAttribute("style");
        }
        // one line per kind of problem, with the first props that show it
        const kinds = new Map(problems.map((p) => [p.split("\n")[0].replace(/[\d.]+/g, "#"), p]));
        if (kinds.size) throw new Error([...kinds.values()].slice(0, 8).join("\n"));
      },
      60_000,
    );
  }
});
