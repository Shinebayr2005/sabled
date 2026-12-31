import { Button } from "sabled";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useT } from "../i18n";
import { CheckIcon, CopyIcon } from "./icons";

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
