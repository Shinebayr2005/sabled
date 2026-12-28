import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import type { SbColor } from "../../utils/props";
import { InlineCopy } from "../text/CopyButton";
import { t, useWords } from "../../utils/locale";

export type CodeBlockSlot = "base" | "header" | "pre" | "line" | "copy";

export interface CodeProps extends Omit<React.HTMLAttributes<HTMLElement>, "color"> {
  color?: SbColor;
}

export interface CodeBlockProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The code. */
  code?: string;
  /** Or pass it as children (a string). */
  children?: string;
  /** Shown in the header, e.g. `"tsx"` or a file name. */
  language?: string;
  /** Header title, e.g. a file name. Takes the place of `language` in the header. */
  title?: string;
  /** Copy button in the corner. On by default. */
  copyable?: boolean;
  /** Number each line. */
  lineNumbers?: boolean;
  /** 1-based lines to highlight. */
  highlightLines?: number[];
  /** Scroll after this height. */
  maxHeight?: number | string;
  /** Wrap long lines instead of scrolling sideways. */
  wrap?: boolean;
  classNames?: Partial<Record<CodeBlockSlot, string>>;
  styles?: Partial<Record<CodeBlockSlot, React.CSSProperties>>;
}

const tints: Record<SbColor, string> = {
  default: "bg-default-100 text-default-800",
  primary: "bg-primary-50 text-primary-700",
  secondary: "bg-secondary-50 text-secondary-700",
  success: "bg-success-50 text-success-700",
  warning: "bg-warning-50 text-warning-700",
  danger: "bg-danger-50 text-danger-700",
};

/** Inline code. */
const Code = forwardRef<HTMLElement, CodeProps>(
  ({ color = "default", className, ...props }, ref) => (
    <code
      ref={ref}
      className={merge(
        cx(
          "sb rounded-md px-1.5 py-0.5 font-mono text-[0.875em] [overflow-wrap:anywhere]",
          tints[color],
        ),
        className,
      )}
      {...props}
    />
  ),
);
Code.displayName = "Code";

/**
 * A block of code with a copy button, optional header, line numbers and
 * highlighted lines. It does not colour syntax (no dependencies); pass
 * pre-highlighted children of your own `pre` if you need that.
 */
export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(
  (
    {
      code,
      children,
      language,
      title,
      copyable = true,
      lineNumbers = false,
      highlightLines,
      maxHeight,
      wrap = false,
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => {
    useWords();
    const text = (code ?? children ?? "").replace(/\n$/, "");
    const lines = text.split("\n");
    const marked = new Set(highlightLines);
    const header = title ?? language;
    const perLine = lineNumbers || marked.size > 0;
    return (
      <div
        ref={ref}
        className={merge(
          "sb group relative overflow-hidden rounded-xl border border-default-200 bg-default-50 text-small",
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {header && (
          <div
            className={merge(
              "flex h-9 items-center border-b border-default-200 ps-4 pe-12 font-mono text-tiny text-default-500",
              classNames?.header,
            )}
            style={styles?.header}
          >
            {header}
          </div>
        )}
        {/* focusable so keyboard users can scroll long lines (axe: scrollable-region-focusable) */}
        <pre
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className={merge(
            cx(
              "m-0 overflow-auto py-3 font-mono leading-6 text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
              wrap ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "whitespace-pre",
              !perLine && "px-4",
            ),
            classNames?.pre,
          )}
          style={{
            maxHeight: typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
            ...styles?.pre,
          }}
        >
          <code className={perLine ? "grid min-w-max" : undefined}>
            {perLine
              ? lines.map((line, i) => (
                  <span
                    key={i}
                    data-highlighted={marked.has(i + 1) || undefined}
                    className={merge(
                      cx(
                        "flex ps-4 pe-4",
                        marked.has(i + 1)
                          ? "bg-primary-100/60 shadow-[inset_2px_0_0_var(--color-primary)]"
                          : "",
                      ),
                      classNames?.line,
                    )}
                    style={styles?.line}
                  >
                    {lineNumbers && (
                      <span
                        aria-hidden
                        className="me-4 inline-block w-[2ch] shrink-0 select-none text-end text-default-500"
                      >
                        {i + 1}
                      </span>
                    )}
                    <span>{line || " "}</span>
                  </span>
                ))
              : text}
          </code>
        </pre>
        {copyable && (
          <InlineCopy
            value={() => text}
            label={t("Copy code")}
            size="md"
            className={merge(
              cx("absolute end-2 bg-default-50", header ? "top-1" : "top-2"),
              classNames?.copy,
            )}
            style={styles?.copy}
          />
        )}
      </div>
    );
  },
);
CodeBlock.displayName = "CodeBlock";

export default Code;
