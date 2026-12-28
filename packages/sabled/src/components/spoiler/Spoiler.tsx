import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useLayoutEffect, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { t, useWords } from "../../utils/locale";

export interface SpoilerProps extends React.HTMLAttributes<HTMLDivElement> {
  classNames?: Partial<Record<"base" | "content" | "fade" | "toggle", string>>;
  styles?: Partial<Record<"base" | "content" | "fade" | "toggle", React.CSSProperties>>;

  children: React.ReactNode;
  /** Visible height in px while collapsed. Default 120. */
  maxHeight?: number;
  showLabel?: React.ReactNode;
  hideLabel?: React.ReactNode;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Animation ms. Default 200. */
  duration?: number;
}

/** Shows the first part of long content with a "Show more" button; the button appears only when the content is taller. */
const Spoiler = forwardRef<HTMLDivElement, SpoilerProps>(
  (
    {
      classNames,
      styles,
      children,
      maxHeight = 120,
      showLabel = t("Show more"),
      hideLabel = t("Show less"),
      expanded: expProp,
      defaultExpanded = false,
      onExpandedChange,
      duration = 200,
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const id = useId();
    const inner = useRef<HTMLDivElement>(null);
    const [exp, setExp] = useState(defaultExpanded);
    const expanded = expProp ?? exp;
    const [full, setFull] = useState(0);
    useLayoutEffect(() => {
      const el = inner.current;
      if (!el) return;
      const measure = () => setFull(el.scrollHeight);
      measure();
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }, []);
    const overflow = full > maxHeight;
    return (
      <div
        ref={ref}
        className={cx("sb", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <div
          id={id}
          className={merge(
            "relative overflow-hidden motion-reduce:!transition-none",
            classNames?.content,
          )}
          style={{
            maxHeight: !overflow || expanded ? full || undefined : maxHeight,
            transition: `max-height ${duration}ms ease`,
            ...styles?.content,
          }}
        >
          <div ref={inner}>{children}</div>
          {overflow && !expanded && (
            <span
              aria-hidden
              className={merge(
                "pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background to-transparent",
                classNames?.fade,
              )}
              style={styles?.fade}
            />
          )}
        </div>
        {overflow && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => {
              setExp(!expanded);
              onExpandedChange?.(!expanded);
            }}
            className={merge(
              "sb-touch mt-1 rounded text-sm font-medium text-primary-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              classNames?.toggle,
            )}
            style={styles?.toggle}
          >
            {expanded ? hideLabel : showLabel}
          </button>
        )}
      </div>
    );
  },
);
Spoiler.displayName = "Spoiler";
export default Spoiler;
