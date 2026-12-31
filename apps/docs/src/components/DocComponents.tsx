import { Button } from "sabled";
import { useEffect, useState, type ReactNode } from "react";
import commonProps from "../common-props.json";
import generatedProps from "../generated/props.json";
import { heading, useLang, useT } from "../i18n";
import { PlaygroundControl, PlaygroundToggle } from "./PlaygroundControl";
import { controlFor, literalUnion } from "./playgroundOptions";
import { PreviewPanel } from "./Preview";

// Everything a component page needs. The guide and the page frame import the
// parts themselves: this file brings the prop data of every component.
export { CodeBlock } from "./Code";
export { Section, SubSection } from "./Section";

interface ExampleProps {
  playground?: string;
  children: ReactNode | ((props: Record<string, string | boolean>) => ReactNode);
  /** Source shown under the preview. Omit for a preview on its own. */
  code?: string;
  /** Layout classes for the preview area, e.g. "flex flex-wrap gap-4". */
  className?: string;
}

/**
 * A live example: rendered components on a canvas, its source below.
 * The canvas can be switched to the other theme on its own, which works
 * because a sabled app's dark mode is just a `dark` class on any ancestor.
 */
export const Example = ({ children, code, playground, className = "" }: ExampleProps) => {
  const [narrow, setNarrow] = useState(false);
  const [rtl, setRtl] = useState(false);
  const [revision, reset] = useState(0);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const tag = "<" + playground;
  const controls =
    typeof children === "function" && playground && code?.match(new RegExp(tag + "(?=[\\s/>])"))
      ? ((generatedProps as Record<string, { name: string; type: string }[]>)[playground] ?? [])
          .filter(
            (p) =>
              /^(size|color|variant|radius|bordered|disabled|compact|striped|orientation|placement|shadow|align|direction|fullWidth|clearable|readOnly|showValueLabel|animated|loop|vertical|gap|wrap|inverted|withBorder|underline)$/.test(
                p.name,
              ) &&
              (p.type === "boolean" || (literalUnion(p.type)?.length ?? 0) > 1) &&
              !new RegExp("\\s" + p.name + "(?:=|\\s|/|>)").test(code),
          )
          .map((row) => controlFor(row, playground))
      : [];
  const attrs = Object.entries(values)
    .map(
      ([key, v]) => " " + key + "=" + (typeof v === "boolean" ? "{" + v + "}" : JSON.stringify(v)),
    )
    .join("");
  const edited = attrs ? code?.replace(new RegExp(tag + "(?=[\\s/>])"), tag + attrs) : code;
  const previewCode =
    (narrow || rtl) && edited?.trimStart().startsWith("<")
      ? "<div" +
        (rtl ? ' dir="rtl"' : "") +
        (narrow ? " style={{maxWidth: 320}}" : "") +
        ">\n" +
        edited +
        "\n</div>"
      : edited;
  const t = useT();
  const [flipped, setFlipped] = useState(false);
  return (
    <PreviewPanel
      flipped={flipped}
      setFlipped={setFlipped}
      code={previewCode}
      controls={
        playground && (
          <>
            {controls.map((p) => (
              <PlaygroundControl
                key={p.name}
                control={p}
                value={values[p.name]}
                onChange={(value) => {
                  const next = { ...values };
                  if (value === undefined || value === p.fallback) delete next[p.name];
                  else if (typeof value !== "number") next[p.name] = value;
                  setValues(next);
                }}
              />
            ))}
            <PlaygroundToggle label="320 px" checked={narrow} onChange={setNarrow} />
            <PlaygroundToggle label="RTL" checked={rtl} onChange={setRtl} />
            <Button
              variant="ghost"
              size="sm"
              type="button"
              className="self-start"
              onClick={() => {
                setValues({});
                setNarrow(false);
                setRtl(false);
                setFlipped(false);
                reset(revision + 1);
              }}
            >
              {t("playground.reset")}
            </Button>
          </>
        )
      }
    >
      <div
        key={revision}
        dir={rtl ? "rtl" : undefined}
        style={narrow ? { maxWidth: 320, marginInline: "auto" } : undefined}
        className={
          playground
            ? "w-full min-w-0 " + (className || "grid grid-cols-1 justify-items-center")
            : className
        }
      >
        {typeof children === "function" ? children(values) : children}
      </div>
    </PreviewPanel>
  );
};

/** Preview without code (legacy name, used across the pages). */
export const DemoBox = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => <Example className={className}>{children}</Example>;

interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
  required?: boolean;
}

interface PropTableProps {
  /** Hand-written rows (also the fallback descriptions for `of`). */
  props?: PropRow[];
  /**
   * Component whose props are read from the library's TypeScript types
   * (src/generated/props.json, built by scripts/gen-props.mjs). Types and
   * defaults always come from the code; a description comes from the code's
   * JSDoc, or else from the matching hand-written row.
   */
  of?: string;
}

/** `code` spans in JSDoc descriptions, rendered as inline code. */
const withCode = (text: string) =>
  text.split(/`([^`]+)`/).map((part, i) =>
    i % 2 ? (
      <code key={i} className="prose-code">
        {part}
      </code>
    ) : (
      part
    ),
  );

const generated = generatedProps as Record<string, PropRow[]>;
/** Shared wording for props the source leaves undocumented (size, color…). */
const common = commonProps as Record<string, string>;

// Mongolian prop descriptions (keyed by the English text), loaded the first
// time a table is shown in Mongolian so English readers never download them.
let mnDescriptions: Record<string, string> | null = null;
let mnLoading: Promise<void> | null = null;
const useMnDescriptions = () => {
  const lang = useLang();
  const [, setLoaded] = useState(false);
  useEffect(() => {
    if (lang !== "mn" || mnDescriptions) return;
    mnLoading ??= import("../props-mn.json").then((m) => {
      mnDescriptions = m.default;
    });
    let live = true;
    mnLoading.then(() => live && setLoaded(true));
    return () => {
      live = false;
    };
  }, [lang]);
  return (text: string) => (lang === "mn" && mnDescriptions?.[text]) || text;
};

const mergeRows = (of: string | undefined, manual: PropRow[]): PropRow[] => {
  const gen = of ? generated[of] : undefined;
  if (!gen) return manual;
  const byName = new Map(manual.map((r) => [r.name, r]));
  const rows = gen.map((g) => ({
    ...g,
    // the JSDoc wins, then the shared wording, then the page's own row
    description: g.description || common[g.name] || byName.get(g.name)?.description || "",
  }));
  // keep hand-written rows the types don't cover (e.g. options passed through)
  for (const m of manual) if (!gen.some((g) => g.name === m.name)) rows.push(m);
  return rows;
};

const Code = ({
  children,
  tone = "ink",
}: {
  children: ReactNode;
  tone?: "ink" | "type" | "faint";
}) => (
  <code
    className={`font-mono text-[0.78rem] break-words ${
      tone === "type" ? "text-accent-ink" : tone === "faint" ? "text-ink-muted" : "text-ink"
    }`}
  >
    {children}
  </code>
);

/**
 * API table. A real table from md up; on phones each prop becomes a block
 * (name, type, default, description) so nothing scrolls sideways.
 */
export const PropTable = ({ props: manual = [], of }: PropTableProps) => {
  const t = useT();
  const describe = useMnDescriptions();
  const rows = mergeRows(of, manual);
  return (
    <div className="my-5">
      {of && <p className="mb-3 font-mono text-sm font-medium text-ink">{`<${of}>`}</p>}

      <div className="hidden overflow-hidden rounded-xl border border-line md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-sunken text-xs text-ink-muted">
            <tr>
              <th scope="col" className="w-[24%] px-4 py-2.5 font-medium">
                {t("props.prop")}
              </th>
              <th scope="col" className="w-[34%] px-4 py-2.5 font-medium">
                {t("props.type")}
              </th>
              <th scope="col" className="w-[14%] px-4 py-2.5 font-medium">
                {t("props.default")}
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                {t("props.description")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((p) => (
              <tr key={p.name} className="align-top">
                <td className="px-4 py-3">
                  <Code>{p.name}</Code>
                  {p.required && (
                    <span
                      className="ml-1 text-xs text-red-600 dark:text-red-400"
                      title={t("props.required")}
                    >
                      *<span className="sr-only"> ({t("props.required")})</span>
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Code tone="type">{p.type}</Code>
                </td>
                <td className="px-4 py-3">
                  {p.default ? (
                    <Code tone="faint">{p.default}</Code>
                  ) : (
                    <span className="text-ink-faint" aria-label="none">
                      –
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 leading-relaxed text-ink-muted">
                  {withCode(describe(p.description))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line rounded-xl border border-line md:hidden">
        {rows.map((p) => (
          <li key={p.name} className="px-4 py-3 text-sm">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <Code>{p.name}</Code>
              {p.required && (
                <span className="text-xs text-red-600 dark:text-red-400">
                  {t("props.required")}
                </span>
              )}
              {p.default && (
                <span className="text-xs text-ink-faint">
                  {t("props.default")} <Code tone="faint">{p.default}</Code>
                </span>
              )}
            </div>
            <div className="mt-1">
              <Code tone="type">{p.type}</Code>
            </div>
            {p.description && (
              <p className="mt-1.5 leading-relaxed text-ink-muted">
                {withCode(describe(p.description))}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

interface CalloutProps {
  title?: string;
  tone?: "note" | "tip";
  children: ReactNode;
}

/** A short aside in the reading flow (not an alert: nothing went wrong). */
export const Callout = ({ title, tone = "note", children }: CalloutProps) => {
  const lang = useLang();
  return (
    <div
      role="note"
      className={`my-5 rounded-xl border px-4 py-3.5 text-sm leading-relaxed ${
        tone === "tip"
          ? "border-emerald-500/25 bg-emerald-500/[0.06] text-ink-muted"
          : "border-line bg-sunken text-ink-muted"
      }`}
    >
      {title && (
        <p
          className={`mb-1 font-semibold ${tone === "tip" ? "text-emerald-700 dark:text-emerald-400" : "text-ink"}`}
        >
          {heading(lang, title)}
        </p>
      )}
      {children}
    </div>
  );
};
