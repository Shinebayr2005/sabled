import { usePath } from "../router";
import { useClient } from "../useClient";
import { controlFor, literalUnion } from "./playgroundOptions";
import { PlaygroundControl, PlaygroundToggle } from "./PlaygroundControl";
import { Button } from "sabled";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import commonProps from "../common-props.json";
import generatedProps from "../generated/props.json";
import { usePageDark } from "../theme";
import { Link } from "./Link";
import { CheckIcon, CopyIcon, HashIcon, MoonIcon, SunIcon } from "./icons";
import { heading, useLang, useT } from "../i18n";

// One pass over the source; each match becomes a coloured span. Working on raw
// text (instead of chained regex replaces on HTML) means a rule can never match
// markup produced by an earlier rule, and React escapes everything for us.
const TOKEN_RE = new RegExp(
  [
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/.source, // 1 comment
    /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)/.source, // 2 string
    /(<\/?[A-Za-z][\w.]*|(?<!=)\/?>)/.source, // 3 jsx tag (not the > of =>)
    /\b(import|export|from|const|let|var|function|return|if|else|default|type|interface|extends|async|await|new|true|false|null|undefined)\b/
      .source, // 4 keyword
    /\b(\d+(?:\.\d+)?)\b/.source, // 5 number
    /([A-Za-z_][\w-]*)(?==)/.source, // 6 jsx attribute
  ].join("|"),
  "g",
);
const TOKEN_CLASSES = ["comment", "string", "tag", "keyword", "number", "attr"];

const highlight = (code: string): ReactNode[] => {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(code.slice(last, index));
    const group = match.slice(1).findIndex((g) => g !== undefined);
    nodes.push(
      <span key={index} className={TOKEN_CLASSES[group]}>
        {match[0]}
      </span>,
    );
    last = index + match[0].length;
  }
  if (last < code.length) nodes.push(code.slice(last));
  return nodes;
};

const toolButton =
  "inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-ink-muted transition-colors hover:bg-line hover:text-ink focus-visible:outline-2 focus-visible:outline-accent";

/** Copy-to-clipboard button with a short "Copied" confirmation. */
const CopyButton = ({ text, className = "" }: { text: string; className?: string }) => {
  const t = useT();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 1800);
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      type="button"
      onClick={copy}
      className={`${toolButton} ${className}`}
    >
      {status === "copied" ? (
        <CheckIcon size={14} className="text-emerald-600 dark:text-emerald-400" />
      ) : (
        <CopyIcon size={14} />
      )}
      <span aria-live="polite" className="max-sm:sr-only">
        {status === "copied"
          ? t("code.copied")
          : status === "failed"
            ? t("code.failed")
            : t("code.copy")}
      </span>
    </Button>
  );
};

const COLLAPSE_AFTER = 12; // lines

/** Highlighted code. Long snippets start collapsed with a "Show all" toggle. */
export const CodeView = ({ code, framed }: { code: string; framed: boolean }) => {
  const t = useT();
  const trimmed = code.replace(/^\n+|\s+$/g, "");
  const lines = trimmed.split("\n").length;
  const long = lines > COLLAPSE_AFTER;
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const collapsed = long && !expanded;

  return (
    <div
      className={`code-block group/code relative bg-sunken ${framed ? "rounded-xl border border-line" : ""}`}
    >
      <CopyButton
        text={trimmed}
        className="absolute! right-2 top-2 z-10 bg-sunken max-sm:w-7 max-sm:justify-center max-sm:px-0"
      />
      <div
        id={id}
        className={`relative overflow-hidden ${collapsed ? "max-h-[17rem]" : ""}`}
        // collapsed code is still in the page for search and screen readers
      >
        <pre
          tabIndex={0}
          className="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
        >
          <code>{highlight(trimmed)}</code>
        </pre>
        {collapsed && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-sunken to-transparent" />
        )}
      </div>
      {long && (
        <div className="flex justify-center border-t border-line py-1.5">
          <Button
            variant="ghost"
            size="sm"
            type="button"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => setExpanded((e) => !e)}
            className={toolButton}
          >
            {expanded ? t("code.showLess") : t("code.showAll", { n: lines })}
          </Button>
        </div>
      )}
    </div>
  );
};

interface CodeBlockProps {
  code: string;
  /** Kept for old call sites; the language is always shown as code. */
  language?: string;
}

/** Standalone code snippet (install commands, setup files...). */
export const CodeBlock = ({ code }: CodeBlockProps) => (
  <div className="my-4">
    <CodeView code={code} framed />
  </div>
);

export function PreviewPanel({
  children,
  controls,
  code,
  flipped,
  setFlipped,
}: {
  children: ReactNode;
  controls?: ReactNode;
  code?: string;
  flipped: boolean;
  setFlipped: (value: boolean) => void;
}) {
  const t = useT();
  const client = useClient();
  // Locale, clock and browser color support can differ from the build machine.
  const dynamic =
    /^\/components\/(color-picker|number-formatter|statistic|relative-time|date-picker|event-calendar|scheduler|date-range-picker|month-picker|date-time-picker)$/.test(
      usePath(),
    );
  const pageDark = usePageDark();
  const dark = flipped ? !pageDark : pageDark;
  return (
    <div className="demo-panel my-5 overflow-hidden rounded-xl border border-line">
      <div className={controls ? "demo-layout" : undefined}>
        <div
          className={dark ? "dark flex min-w-0 flex-col" : "flex min-w-0 flex-col"}
          data-theme={dark ? "dark" : "light"}
        >
          <div
            className={
              controls
                ? "preview-canvas relative flex min-h-56 min-w-0 flex-1 items-center justify-center py-10"
                : "preview-canvas relative px-5 py-8 sm:px-8"
            }
          >
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => setFlipped(!flipped)}
              aria-label={dark ? t("example.light") : t("example.dark")}
              aria-pressed={flipped}
              className="absolute! right-2 top-2 inline-flex size-7 items-center justify-center rounded-md text-ink-faint transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              {dark ? <SunIcon size={14} /> : <MoonIcon size={14} />}
            </Button>

            {client || !dynamic ? children : <div className="min-h-36" aria-hidden="true" />}
          </div>
        </div>
        {controls && (
          <form
            aria-label={t("playground.controls")}
            onSubmit={(e) => e.preventDefault()}
            className="demo-controls min-w-0 border-line p-4"
          >
            {controls}
          </form>
        )}
      </div>
      {code && (
        <div className="border-t border-line">
          <CodeView code={code} framed={false} />
        </div>
      )}
    </div>
  );
}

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

/** URL-safe id from a heading ("Icon Only" -> "icon-only"). */
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Heading with an id (for the table of contents) and a "#" link on hover. */
const AnchorHeading = ({
  level,
  title,
  className,
}: {
  level: 2 | 3;
  title: string;
  className: string;
}) => {
  const id = slug(title);
  const Tag = level === 2 ? "h2" : "h3";
  const lang = useLang();
  const t = useT();
  const label = heading(lang, title);
  return (
    <Tag id={id} data-toc-label={label} className={`group ${className}`}>
      <Link
        href={`#${id}`}
        className="relative inline-flex items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {label}
        <HashIcon
          size={level === 2 ? 16 : 14}
          className="text-ink-faint opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
        />
        <span className="sr-only">{t("heading.link")}</span>
      </Link>
    </Tag>
  );
};

interface SectionProps {
  title: string;
  children: ReactNode;
}

export const Section = ({ title, children }: SectionProps) => (
  <section className="mb-14">
    <AnchorHeading
      level={2}
      title={title}
      className="mb-3 text-xl font-semibold tracking-tight text-ink"
    />
    {children}
  </section>
);

export const SubSection = ({ title, children }: SectionProps) => (
  <div className="mb-8">
    <AnchorHeading level={3} title={title} className="mb-2 text-base font-semibold text-ink" />
    {children}
  </div>
);
