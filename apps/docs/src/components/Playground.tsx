import { useId, useMemo, useState, type ComponentType, type ReactNode } from "react";
import generatedProps from "../generated/props.json";
import { usePageDark } from "../theme";
import { CodeView } from "./DocComponents";
import { MoonIcon, SunIcon } from "./icons";
import { useT } from "../i18n";

interface PropRow {
  name: string;
  type: string;
  default?: string;
}

type Value = string | boolean | undefined;

export type Control =
  | { name: string; kind: "enum"; options: string[]; fallback?: string }
  | { name: string; kind: "boolean"; fallback: boolean }
  | { name: string; kind: "text"; fallback?: string };

const generated = generatedProps as Record<string, PropRow[]>;

/** `"sm" | "md" | "lg"` → ["sm", "md", "lg"]; anything else → null. */
const literalUnion = (type: string): string[] | null => {
  const parts = type.split("|").map((p) => p.trim());
  if (!parts.every((p) => /^"[^"]*"$/.test(p))) return null;
  return parts.map((p) => p.slice(1, -1));
};

const unquote = (v?: string) => (v ? v.replace(/^["']|["']$/g, "") : undefined);

/** Builds a control for each listed prop from the library's TypeScript types. */
const controlsFor = (of: string, include: string[]): Control[] => {
  const rows = generated[of] ?? [];
  const out: Control[] = [];
  for (const name of include) {
    const row = rows.find((r) => r.name === name);
    if (!row) continue;
    const union = literalUnion(row.type.replace(/\s*\|\s*undefined$/, ""));
    if (union)
      out.push({
        name,
        kind: "enum",
        options: union,
        fallback: unquote(row.default),
      });
    else if (row.type === "boolean")
      out.push({ name, kind: "boolean", fallback: row.default === "true" });
    else out.push({ name, kind: "text", fallback: unquote(row.default) });
  }
  return out;
};

const attr = (name: string, value: Value, fallback: Value) => {
  if (value === undefined || value === "" || value === fallback) return null;
  if (value === true) return name;
  if (value === false) return `${name}={false}`;
  return `${name}="${value}"`;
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

const segBase =
  "h-7 rounded-md px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent";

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
  const pageDark = usePageDark();
  const [flipped, setFlipped] = useState(false);
  const dark = flipped ? !pageDark : pageDark;
  const id = useId();

  const set = (name: string, value: Value) => setValues((v) => ({ ...v, [name]: value }));
  const live: Record<string, unknown> = { ...fixedProps };
  for (const [k, v] of Object.entries(values)) if (v !== undefined && v !== "") live[k] = v;

  const code = call
    ? toCall(call, values, controls, fixedCode)
    : toCode(tag ?? of, values, controls, text ?? childrenCode, fixedCode);
  if (text !== undefined) live.children = text;

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-line">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div
          className={`${dark ? "dark" : ""} relative flex flex-col`}
          data-theme={dark ? "dark" : "light"}
        >
          <div className="preview-canvas relative flex min-h-56 flex-1 items-center justify-center px-5 py-10 sm:px-8">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={dark ? t("example.light") : t("example.dark")}
              aria-pressed={flipped}
              className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-md text-ink-faint transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              {dark ? <SunIcon size={14} /> : <MoonIcon size={14} />}
            </button>
            {frame(<Component {...live} />)}
          </div>
        </div>

        <form
          aria-label={t("playground.controls")}
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-col gap-4 border-t border-line bg-panel p-4 lg:max-h-[28rem] lg:overflow-y-auto lg:border-l lg:border-t-0"
        >
          {text !== undefined && (
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-ink-muted">children</span>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="h-8 rounded-md border border-line bg-canvas px-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
              />
            </label>
          )}
          {controls.map((c) => {
            const labelId = `${id}-${c.name}`;
            if (c.kind === "boolean")
              return (
                <label key={c.name} className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-ink-muted">{c.name}</span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={!!values[c.name]}
                    onChange={(e) => set(c.name, e.target.checked)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="relative h-5 w-9 shrink-0 rounded-full bg-line-strong transition-colors peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4"
                  />
                </label>
              );
            if (c.kind === "enum")
              return (
                <div
                  key={c.name}
                  role="radiogroup"
                  aria-labelledby={labelId}
                  className="flex flex-col gap-1.5"
                >
                  <span id={labelId} className="font-mono text-xs text-ink-muted">
                    {c.name}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {c.options.map((o) => {
                      const on = values[c.name] === o;
                      return (
                        <button
                          key={o}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => set(c.name, o)}
                          className={`${segBase} ${on ? "bg-accent-soft text-accent-ink" : "text-ink-muted hover:bg-sunken hover:text-ink"}`}
                        >
                          {o}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            return (
              <label key={c.name} className="flex flex-col gap-1.5">
                <span className="font-mono text-xs text-ink-muted">{c.name}</span>
                <input
                  value={(values[c.name] as string) ?? ""}
                  onChange={(e) => set(c.name, e.target.value)}
                  className="h-8 rounded-md border border-line bg-canvas px-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
                />
              </label>
            );
          })}
          <button
            type="button"
            onClick={() => {
              const v: Record<string, Value> = {};
              for (const c of controls) v[c.name] = initial[c.name] ?? c.fallback;
              setValues(v);
              setText(children);
            }}
            className={`${segBase} self-start text-ink-muted hover:bg-sunken hover:text-ink`}
          >
            {t("playground.reset")}
          </button>
        </form>
      </div>
      <div className="border-t border-line">
        <CodeView code={code} framed={false} />
      </div>
    </div>
  );
};
