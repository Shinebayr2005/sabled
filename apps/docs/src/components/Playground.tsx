import { PlaygroundControl, PlaygroundToggle } from "./PlaygroundControl";
import { Button, Input } from "sabled";
import { useMemo, useState, type ComponentType, type ReactNode } from "react";
import { propsOf } from "./pageProps";
import { PreviewPanel } from "./Preview";
import { useT } from "../i18n";

import { controlFor, type Value, type Control } from "./playgroundOptions";
export type { Control } from "./playgroundOptions";
function controlsFor(of: string, include: string[]) {
  const rows = propsOf(of) ?? [];
  return include.flatMap((name) => {
    const row = rows.find((r) => r.name === name);
    return row ? [controlFor(row, of)] : [];
  });
}

const attr = (name: string, value: Value, fallback: Value) => {
  if (value === undefined || value === "" || value === fallback) return null;
  if (typeof value === "number") return name + "={" + value + "}";
  if (value === true) return name;
  if (value === false) return `${name}={false}`;
  return /["&<>\n]/.test(value) ? `${name}={${JSON.stringify(value)}}` : `${name}="${value}"`;
};

/** `fn({ a: "x", b: true })` for imperative APIs such as confirm(). */
const toCall = (
  fn: string,
  values: Record<string, Value>,
  controls: Control[],
  fixed: string[] = [],
) => {
  const entries = [
    ...fixed,
    ...controls
      .filter((c) => {
        const v = values[c.name];
        return v !== undefined && v !== "" && v !== c.fallback;
      })
      .map((c) => {
        const v = values[c.name];
        const key = /^[A-Za-z_$][\w$]*$/.test(c.name) ? c.name : JSON.stringify(c.name);
        return `${key}: ${typeof v === "string" ? JSON.stringify(v) : String(v)}`;
      }),
  ];
  if (!entries.length) return `${fn}({})`;
  return `${fn}({\n  ${entries.join(",\n  ")},\n})`;
};

/** Without the blank lines around the text and the indent its lines share. */
const dedent = (text: string) => {
  const lines = text.replace(/^(?: *\n)+|\s+$/g, "").split("\n");
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.search(/\S/)));
  return lines.map((l) => l.slice(indent)).join("\n");
};

/** JSX for the current values: only the props that differ from the default. */
const toCode = (
  tag: string,
  values: Record<string, Value>,
  controls: Control[],
  children?: string,
  fixed: string[] = [],
) => {
  const attrs = [
    ...fixed,
    ...controls
      .map((c) => attr(c.name, values[c.name], c.fallback))
      .filter((a): a is string => a !== null),
  ];
  const open = attrs.length
    ? attrs.join(" ").length > 60
      ? `<${tag}\n  ${attrs.join("\n  ")}\n`
      : `<${tag} ${attrs.join(" ")}`
    : `<${tag}`;
  if (children !== undefined) {
    if (children.includes("\n")) children = dedent(children);
    // several lines of children go on their own lines, indented
    if (children.includes("\n"))
      return `${open}>\n  ${children.split("\n").join("\n  ")}\n</${tag}>`;
    return `${open}>${children}</${tag}>`;
  }
  return open.endsWith("\n") ? `${open}/>` : `${open} />`;
};

interface PlaygroundProps {
  /** Component name in props.json, also the JSX tag in the code. */
  of: string;
  component: ComponentType<Record<string, unknown>>;
  /** Props that get a control, in this order. */
  include: string[];
  /** Starting values (otherwise each prop's default). */
  initial?: Record<string, Value>;
  /** Text children, editable in the panel. */
  children?: string;
  /** Props always passed, not editable (e.g. options for Select). */
  fixedProps?: Record<string, unknown>;
  /** How fixedProps appear in the code, e.g. `options={options}`. */
  fixedCode?: string[];
  /** Wrap the preview, e.g. to give a Progress some width. */
  frame?: (node: ReactNode) => ReactNode;
  /** Children as shown in the code when they are elements in fixedProps. */
  childrenCode?: string;
  /** Controls for props the type data does not cover, e.g. an options object. */
  extraControls?: Control[];
  /**
   * Show the code as a function call, e.g. "confirm" → `confirm({ ... })`.
   * fixedCode entries are then object entries such as `title: "Delete?"`.
   */
  call?: string;
  /** JSX tag in the code when it differs from `of`, e.g. controls from Radio, tag RadioGroup. */
  tag?: string;
}

/**
 * Live props playground: change a control, the preview and its code update.
 * Controls come from the component's TypeScript types (props.json), so a new
 * variant or size shows up here without touching the page.
 */
export const Playground = ({
  of,
  component: Component,
  include,
  initial = {},
  children,
  fixedProps = {},
  fixedCode = [],
  frame = (n) => n,
  childrenCode,
  extraControls,
  call,
  tag,
}: PlaygroundProps) => {
  const t = useT();
  const controls = useMemo(
    () => [...controlsFor(of, include), ...(extraControls ?? [])],
    [of, include, extraControls],
  );
  const [values, setValues] = useState<Record<string, Value>>(() => {
    const v: Record<string, Value> = {};
    for (const c of controls) v[c.name] = initial[c.name] ?? c.fallback;
    return v;
  });
  const [text, setText] = useState(children);
  const [narrow, setNarrow] = useState(false);
  const [flipped, setFlipped] = useState(false);

  const set = (name: string, value: Value) => setValues((v) => ({ ...v, [name]: value }));
  const live: Record<string, unknown> = { ...fixedProps };
  for (const [k, v] of Object.entries(values)) if (v !== undefined && v !== "") live[k] = v;

  const code = call
    ? toCall(call, values, controls, fixedCode)
    : toCode(
        tag ?? of,
        values,
        controls,
        text !== undefined && /[<>{}&\n]/.test(text)
          ? "{" + JSON.stringify(text) + "}"
          : (text ?? childrenCode),
        fixedCode,
      );
  if (text !== undefined) live.children = text;

  return (
    <PreviewPanel
      flipped={flipped}
      setFlipped={setFlipped}
      code={code}
      controls={
        <>
          {text !== undefined && (
            <Input label="children" size="sm" value={text} onValueChange={setText} />
          )}
          {controls.map((c) => (
            <PlaygroundControl
              key={c.name}
              control={c}
              value={values[c.name]}
              onChange={(v) => set(c.name, v ?? c.fallback)}
            />
          ))}
          <PlaygroundToggle label="320 px" checked={narrow} onChange={setNarrow} />
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={() => {
              const v: Record<string, Value> = {};
              for (const c of controls) v[c.name] = initial[c.name] ?? c.fallback;
              setValues(v);
              setText(children);
              setFlipped(false);
              setNarrow(false);
            }}
            className="self-start"
          >
            {t("playground.reset")}
          </Button>
        </>
      }
    >
      <div
        className="flex min-w-0 w-full items-center justify-center"
        style={narrow ? { maxWidth: 320 } : undefined}
      >
        {frame(<Component {...live} />)}
      </div>
    </PreviewPanel>
  );
};
