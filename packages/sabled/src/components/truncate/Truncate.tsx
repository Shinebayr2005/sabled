import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";

export interface TruncateProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  classNames?: Partial<Record<"base" | "text" | "suffix" | "tooltip", string>>;
  styles?: Partial<Record<"base" | "text" | "suffix" | "tooltip", React.CSSProperties>>;

  children: string;
  /** Where to cut: "end" (default), "middle" (file names, hashes) or "start". */
  position?: "end" | "middle" | "start";
  /** Clamp to this many lines (end only). Default 1. */
  lines?: number;
  /** For "middle": characters kept at the end. Default 8. */
  endChars?: number;
  /** Show the full text in a native tooltip. Default true. */
  showTitle?: boolean;
}

/**
 * Cuts long text with an ellipsis, at the end, start or middle. CSS only,
 * so it follows the container's width; the full text stays readable to
 * screen readers.
 */
const Truncate = forwardRef<HTMLSpanElement, TruncateProps>(
  (
    {
      classNames,
      styles,
      children,
      position = "end",
      lines = 1,
      endChars = 8,
      showTitle = true,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const title = showTitle ? children : undefined;
    if (position === "middle" && children.length > endChars + 3) {
      return (
        <span
          ref={ref}
          title={title}
          className={merge("sb inline-flex max-w-full min-w-0", className, classNames?.base)}
          style={{ ...style, ...styles?.base }}
          {...props}
        >
          <span
            className={merge("overflow-hidden text-ellipsis whitespace-pre", classNames?.text)}
            style={styles?.text}
          >
            {children.slice(0, -endChars)}
          </span>
          <span
            className={merge("shrink-0 whitespace-pre", classNames?.suffix)}
            style={styles?.suffix}
          >
            {children.slice(-endChars)}
          </span>
        </span>
      );
    }
    if (position === "start") {
      return (
        <span
          ref={ref}
          title={title}
          className={merge("sb block max-w-full truncate", className, classNames?.base)}
          style={{ direction: "rtl", textAlign: "left", ...style, ...styles?.base }}
          {...props}
        >
          {/* keep the text left-to-right inside the rtl box */}
          <bdi dir="ltr">{children}</bdi>
        </span>
      );
    }
    return (
      <span
        ref={ref}
        title={title}
        className={merge(
          cx("sb max-w-full", lines > 1 ? "block overflow-hidden" : "block truncate"),
          className,
          classNames?.tooltip,
        )}
        style={{
          ...(lines > 1
            ? {
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: lines,
                ...style,
              }
            : style),
          ...styles?.tooltip,
        }}
        {...props}
      >
        {children}
      </span>
    );
  },
);
Truncate.displayName = "Truncate";
export default Truncate;
