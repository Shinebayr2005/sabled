/**
 * Renders every component with every value of its literal-union props
 * (variant, color, size, radius...), each boolean flag, and every
 * variant × color pair, every variant with each other union value, then fails on classes that set the same side of the
 * box twice (see classConflicts.ts). The prop lists come from the docs'
 * generated props.json, so a new variant is covered without editing this file.
 */
import React from "react";
import { describe, it, expect } from "vitest";
import { render, cleanup, fireEvent, act } from "@testing-library/react";
import props from "../../../apps/docs/src/generated/props.json";
import * as S from "../src";
import { BASE, opts } from "./base-cases";
import { findConflicts } from "./classConflicts";

type Row = { name: string; type?: string };
/** Literal values of a union type such as `"sm" | "md" | "lg"`. */
const literals = (type = "") =>
  type
    .split(" | ")
    .filter((t) => /^"[^"]*"$/.test(t))
    .map((t) => t.slice(1, -1));

const SKIP_BOOL = new Set(["open", "defaultOpen", "invisible", "loaded", "visible"]);

function combos(rows: Row[]): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [{}];
  const unions = rows.filter(
    (r) => literals(r.type).length > 1 && r.name !== "type" && r.name !== "as",
  );
  for (const r of unions) for (const v of literals(r.type)) out.push({ [r.name]: v });
  for (const r of rows)
    if (r.type === "boolean" && !SKIP_BOOL.has(r.name)) out.push({ [r.name]: true });
  const variants = literals(rows.find((r) => r.name === "variant")?.type);
  const colors = literals(rows.find((r) => r.name === "color")?.type);
  for (const variant of variants) {
    for (const color of colors) out.push({ variant, color });
    for (const r of unions)
      if (r.name !== "variant" && r.name !== "color")
        for (const v of literals(r.type)) out.push({ variant, [r.name]: v });
    out.push({ variant, invalid: true }, { variant, disabled: true });
  }
  return out;
}

/** Focus fields and open triggers, so state-dependent classes are checked too. */
function interact(container: HTMLElement) {
  for (const el of container.querySelectorAll("input, textarea")) {
    act(() => {
      fireEvent.focus(el);
    });
  }
  const trigger = container.querySelector('[role="combobox"], [aria-haspopup]');
  if (trigger) act(() => fireEvent.click(trigger));
}

describe("no overlapping classes", () => {
  const table = props as Record<string, Row[]>;
  for (const [name, factory] of Object.entries(BASE)) {
    it(
      name,
      () => {
        const found = new Set<string>();
        for (const p of combos(table[name] ?? [])) {
          const { container } = render(factory(p));
          interact(container);
          for (const c of findConflicts(document.body)) found.add(`${c}   (${JSON.stringify(p)})`);
          cleanup();
        }
        expect([...found]).toEqual([]);
        // each case renders every prop combination: the pickers take seconds on a CI runner
      },
      30_000,
    );
  }
});

describe("fields line up", () => {
  it("Select uses the same height and look as Input for each size and variant", () => {
    for (const size of ["sm", "md", "lg"] as const) {
      for (const variant of ["filled", "outlined", "underlined"] as const) {
        const { container } = render(
          <>
            <S.Input aria-label="i" size={size} variant={variant} />
            <S.Select aria-label="s" options={opts} size={size} variant={variant} />
          </>,
        );
        const input = container.querySelector("input")!;
        const trigger = container.querySelector('[role="combobox"]')!;
        const height = (el: Element) => [...el.classList].find((c) => /^min-h-/.test(c));
        const look = (el: Element) =>
          [...el.classList].filter((c) => /^(bg-|border)/.test(c)).sort();
        expect(height(trigger)).toBe(height(input));
        expect(look(trigger)).toEqual(look(input));
        cleanup();
      }
    }
  });
});
