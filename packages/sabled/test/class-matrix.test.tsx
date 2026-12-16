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
import { waveB } from "./wave-b-cases";
import { waveC } from "./wave-c-cases";
import { waveD, waveDNoRef } from "./wave-d-cases";
import { findConflicts } from "./classConflicts";

type Row = { name: string; type?: string };
type Factory = (p: Record<string, unknown>) => React.ReactElement;

const opts = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];

const BASE: Record<string, Factory> = {
  ...waveB,
  ...waveC,
  ...waveD,
  ...waveDNoRef,
  Accordion: (p) => (
    <S.Accordion {...p} defaultExpandedKeys={["a"]}>
      <S.AccordionItem key="a" id="a" title="A">
        Body
      </S.AccordionItem>
      <S.AccordionItem key="b" id="b" title="B" disabled>
        Body
      </S.AccordionItem>
    </S.Accordion>
  ),
  Alert: (p) => <S.Alert title="Title" description="Text" {...p} />,
  Avatar: (p) => <S.Avatar name="Ada Lovelace" {...p} />,
  AvatarGroup: (p) => (
    <S.AvatarGroup max={2} {...p}>
      <S.Avatar name="A B" />
      <S.Avatar name="C D" />
      <S.Avatar name="E F" />
    </S.AvatarGroup>
  ),
  Badge: (p) => (
    <S.Badge content={5} {...p}>
      <span>x</span>
    </S.Badge>
  ),
  Button: (p) => <S.Button {...p}>Go</S.Button>,
  ButtonGroup: (p) => (
    <S.ButtonGroup {...p}>
      <S.Button>One</S.Button>
      <S.Button>Two</S.Button>
      <S.Button>Three</S.Button>
    </S.ButtonGroup>
  ),
  Card: (p) => (
    <S.Card title="Title" extra={<a href="#x">More</a>} {...p}>
      Body
    </S.Card>
  ),
  Checkbox: (p) => <S.Checkbox {...p}>Label</S.Checkbox>,
  CheckboxGroup: (p) => <S.CheckboxGroup label="Group" options={opts} {...p} />,
  Chip: (p) => (
    <S.Chip onClose={() => {}} {...p}>
      Chip
    </S.Chip>
  ),
  Calendar: (p) => <S.Calendar {...p} />,
  DatePicker: (p) => <S.DatePicker label="Date" {...p} />,
  Divider: (p) => <S.Divider {...p}>Label</S.Divider>,
  Empty: (p) => <S.Empty description="Nothing" {...p} />,
  Input: (p) => (
    <S.Input
      label="Field"
      startContent={<span>@</span>}
      endContent={<span>.com</span>}
      defaultValue="text"
      {...p}
    />
  ),
  NumberInput: (p) => <S.NumberInput label="Count" defaultValue={2} {...p} />,
  Pagination: (p) => <S.Pagination total={20} defaultPage={10} showControls {...p} />,
  Progress: (p) => <S.Progress value={40} label="Load" showValueLabel {...p} />,
  Radio: (p) => (
    <S.RadioGroup aria-label="r" defaultValue="a">
      <S.Radio value="a" {...p}>
        A
      </S.Radio>
    </S.RadioGroup>
  ),
  RadioGroup: (p) => <S.RadioGroup label="Plan" options={opts} defaultValue="a" {...p} />,
  Select: (p) => (
    <S.Select label="Pick" options={opts} defaultValue="a" clearable searchable {...p} />
  ),
  Skeleton: (p) => <S.Skeleton {...p} />,
  Slider: (p) => <S.Slider label="Vol" defaultValue={30} showValue {...p} />,
  Spinner: (p) => <S.Spinner label="Loading" {...p} />,
  Steps: (p) => (
    <S.Steps
      current={1}
      items={[{ title: "One" }, { title: "Two", description: "d" }, { title: "Three" }]}
      {...p}
    />
  ),
  Switch: (p) => <S.Switch {...p}>Wifi</S.Switch>,
  Tabs: (p) => (
    <S.Tabs aria-label="t" {...p}>
      <S.Tab key="a" id="a" title="A">
        A
      </S.Tab>
      <S.Tab key="b" id="b" title="B">
        B
      </S.Tab>
    </S.Tabs>
  ),
  Textarea: (p) => <S.Textarea label="Notes" defaultValue="hi" {...p} />,
  Tooltip: (p) => (
    <S.Tooltip content="Tip" defaultOpen {...p}>
      <button>t</button>
    </S.Tooltip>
  ),
  Upload: (p) => <S.Upload {...p} />,
  // Wave A
  Stack: (p) => (
    <S.Stack {...p}>
      <span>a</span>
      <span>b</span>
    </S.Stack>
  ),
  Flex: (p) => <S.Flex {...p}>x</S.Flex>,
  Grid: (p) => (
    <S.Grid {...p}>
      <S.GridItem span={2}>a</S.GridItem>
    </S.Grid>
  ),
  Container: (p) => <S.Container {...p}>x</S.Container>,
  Center: (p) => <S.Center {...p}>x</S.Center>,
  Space: (p) => (
    <S.Space split="|" {...p}>
      <span>a</span>
      <span>b</span>
    </S.Space>
  ),
  AspectRatio: (p) => <S.AspectRatio {...p}>x</S.AspectRatio>,
  ScrollArea: (p) => <S.ScrollArea {...p}>x</S.ScrollArea>,
  Splitter: (p) => (
    <S.Splitter {...p}>
      <S.SplitterPanel>a</S.SplitterPanel>
      <S.SplitterPanel>b</S.SplitterPanel>
    </S.Splitter>
  ),
  Affix: (p) => <S.Affix {...p}>x</S.Affix>,
  AppShell: (p) => (
    <S.AppShell header="h" sidebar="s" aside="a" footer="f" {...p}>
      x
    </S.AppShell>
  ),
  Text: (p) => <S.Text {...p}>x</S.Text>,
  Heading: (p) => <S.Heading {...p}>x</S.Heading>,
  Link: (p) => (
    <S.Link href="#a" {...p}>
      x
    </S.Link>
  ),
  Kbd: (p) => <S.Kbd keys={["mod", "K"]} {...p} />,
  Code: (p) => <S.Code {...p}>x</S.Code>,
  CodeBlock: (p) => (
    <S.CodeBlock
      code={"a" + String.fromCharCode(10) + "b"}
      language="ts"
      highlightLines={[1]}
      {...p}
    />
  ),
  Blockquote: (p) => (
    <S.Blockquote cite="c" {...p}>
      x
    </S.Blockquote>
  ),
  Mark: (p) => <S.Mark {...p}>x</S.Mark>,
  List: (p) => (
    <S.List {...p}>
      <S.ListItem>a</S.ListItem>
    </S.List>
  ),
  VisuallyHidden: (p) => <S.VisuallyHidden {...p}>x</S.VisuallyHidden>,
};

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
