import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";

type Color = "warning" | "primary" | "secondary" | "success" | "danger";

const marks: Record<Color, string> = {
  warning: "bg-warning/35",
  primary: "bg-primary/25",
  secondary: "bg-secondary/25",
  success: "bg-success/30",
  danger: "bg-danger/25",
};

export interface HighlightProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  classNames?: Partial<Record<"base" | "mark", string>>;
  styles?: Partial<Record<"base" | "mark", React.CSSProperties>>;

  /** The text to search in. */
  children: string;
  /** One or more terms to mark (every match, case- and accent-insensitive). */
  highlight: string | string[];
  color?: Color;
  /** Class for each <mark>. */
  markClassName?: string;
}

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Splits text into parts, marking every occurrence of the terms. */
export function highlightParts(text: string, terms: string | string[]) {
  const list = (Array.isArray(terms) ? terms : [terms]).map((t) => t.trim()).filter(Boolean);
  if (!list.length) return [{ text, match: false }];
  const f = fold(text);
  const hits: [number, number][] = [];
  for (const t of list) {
    const ft = fold(t);
    for (let i = f.indexOf(ft); i >= 0; i = f.indexOf(ft, i + ft.length))
      hits.push([i, i + ft.length]);
  }
  hits.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const parts: { text: string; match: boolean }[] = [];
  let at = 0;
  for (const [s, e] of hits) {
    if (e <= at) continue;
    const start = Math.max(s, at);
    if (start > at) parts.push({ text: text.slice(at, start), match: false });
    parts.push({ text: text.slice(start, e), match: true });
    at = e;
  }
  if (at < text.length) parts.push({ text: text.slice(at), match: false });
  return parts;
}

/** Marks search terms inside text (search results, filtered lists). */
const Highlight = forwardRef<HTMLSpanElement, HighlightProps>(
  (
    {
      classNames,
      styles,
      children,
      highlight,
      color = "warning",
      markClassName,
      className,
      ...props
    },
    ref,
  ) => (
    <span
      ref={ref}
      className={cx("sb", className, classNames?.base)}
      {...props}
      style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
    >
      {highlightParts(children, highlight).map((p, i) =>
        p.match ? (
          <mark
            key={i}
            className={cx(
              "rounded-sm px-0.5 text-inherit",
              marks[color],
              markClassName,
              classNames?.mark,
            )}
            style={styles?.mark}
          >
            {p.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{p.text}</React.Fragment>
        ),
      )}
    </span>
  ),
);
Highlight.displayName = "Highlight";
export default Highlight;
