import { useEffect, useRef, useState, type ReactNode } from "react";
import generatedProps from "../generated/props.json";
import { Button, Card, Tooltip } from "sabled";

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

const CopyIcon = () => (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
    />
  </svg>
);

const CheckIcon = () => (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

interface CodeBlockProps {
  code: string;
  language?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = "tsx" }) => {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setStatus("idle"), 2000);
  };

  const label = status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy";

  return (
    <div className="code-block relative rounded-xl overflow-hidden border border-gray-800/40">
      <div className="flex items-center justify-between px-4 py-1.5 bg-gray-900/80 border-b border-gray-700/50">
        <span className="text-xs text-gray-500 font-mono">{language}</span>
        <Tooltip
          content={status === "idle" ? "Copy to clipboard" : label}
          placement="left"
          delay={300}
          size="sm"
        >
          <Button
            size="sm"
            variant="ghost"
            onClick={copyToClipboard}
            aria-label="Copy code"
            disableAnimation
            className={`min-h-7 px-2 py-1 text-xs gap-1.5 hover:bg-white/10 ${
              status === "copied" ? "text-green-400" : "text-gray-400 hover:text-white"
            }`}
            startContent={status === "copied" ? <CheckIcon /> : <CopyIcon />}
          >
            <span aria-live="polite">{label}</span>
          </Button>
        </Tooltip>
      </div>
      <pre className="overflow-x-auto">
        <code>{highlight(code)}</code>
      </pre>
    </div>
  );
};

interface DemoBoxProps {
  children: ReactNode;
  className?: string;
}

export const DemoBox: React.FC<DemoBoxProps> = ({ children, className = "" }) => {
  return (
    <Card variant="shadow" radius="xl" size="lg">
      <div className={className}>{children}</div>
    </Card>
  );
};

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

const generated = generatedProps as Record<string, PropRow[]>;

const mergeRows = (of: string | undefined, manual: PropRow[]): PropRow[] => {
  const gen = of ? generated[of] : undefined;
  if (!gen) return manual;
  const byName = new Map(manual.map((r) => [r.name, r]));
  const rows = gen.map((g) => ({
    ...g,
    description: g.description || byName.get(g.name)?.description || "",
  }));
  // keep hand-written rows the types don't cover (e.g. options passed through)
  for (const m of manual) if (!gen.some((g) => g.name === m.name)) rows.push(m);
  return rows;
};

export const PropTable: React.FC<PropTableProps> = ({ props: manual = [], of }) => {
  const props = mergeRows(of, manual);
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="bg-gray-50/80">
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs uppercase tracking-wide border-b border-gray-200 w-36">
              Prop
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs uppercase tracking-wide border-b border-gray-200">
              Type
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs uppercase tracking-wide border-b border-gray-200 w-24">
              Default
            </th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs uppercase tracking-wide border-b border-gray-200">
              Description
            </th>
          </tr>
        </thead>
        <tbody>
          {props.map((prop, i) => (
            <tr
              key={prop.name}
              className={`border-b border-gray-100 last:border-0 ${i % 2 === 1 ? "bg-gray-50/40" : "bg-white"}`}
            >
              <td className="py-3 px-4">
                <code className="text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded text-xs font-mono font-medium">
                  {prop.name}
                </code>
                {prop.required && (
                  <span className="ml-1 text-red-500 text-xs" title="Required">
                    *
                  </span>
                )}
              </td>
              <td className="py-3 px-4 min-w-48 max-w-xs">
                <code className="text-violet-700 bg-violet-50/60 px-1.5 py-0.5 rounded text-xs font-mono break-words">
                  {prop.type}
                </code>
              </td>
              <td className="py-3 px-4">
                {prop.default ? (
                  <code className="text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">
                    {prop.default}
                  </code>
                ) : (
                  <span className="text-gray-400 text-xs">—</span>
                )}
              </td>
              <td className="py-3 px-4 text-gray-600 text-sm leading-relaxed">
                {prop.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

interface SectionProps {
  title: string;
  children: ReactNode;
}

export const Section: React.FC<SectionProps> = ({ title, children }) => {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2.5 border-b border-gray-100 flex items-center gap-2">
        {title}
      </h2>
      {children}
    </section>
  );
};

interface SubSectionProps {
  title: string;
  children: ReactNode;
}

export const SubSection: React.FC<SubSectionProps> = ({ title, children }) => {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-gray-600 mb-3 flex items-center gap-2">
        <span className="w-1 h-4 rounded-full bg-indigo-300 inline-block" />
        {title}
      </h3>
      {children}
    </div>
  );
};
