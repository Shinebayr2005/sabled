import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";

type Color = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

export interface TimelineItem {
  key?: string;
  title?: React.ReactNode;
  children?: React.ReactNode;
  /** Time or date, shown above the title (or on the opposite side with `mode="alternate"`). */
  time?: React.ReactNode;
  color?: Color;
  /** Replace the dot with an icon. */
  icon?: React.ReactNode;
  /** Draw this point as in progress (a hollow, pulsing dot). */
  pending?: boolean;
}

/** Inner parts of Timeline that `classNames` can style. */
export type TimelineSlot = "base" | "item" | "dot" | "line" | "time" | "title" | "content";

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  items: TimelineItem[];
  /** `left` (default), `right`, or `alternate` sides. */
  mode?: "left" | "right" | "alternate";
  /** Newest first. */
  reverse?: boolean;
  /** Dashed line. */
  dashed?: boolean;
  classNames?: Partial<Record<TimelineSlot, string>>;
  styles?: Partial<Record<TimelineSlot, React.CSSProperties>>;
}

const dotColor: Record<Color, string> = {
  default: "bg-default-400",
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};
const ringColor: Record<Color, string> = {
  default: "border-default-400",
  primary: "border-primary",
  secondary: "border-secondary",
  success: "border-success",
  warning: "border-warning",
  danger: "border-danger",
};
const iconColor: Record<Color, string> = {
  default: "text-default-600",
  primary: "text-primary-600",
  secondary: "text-secondary-600",
  success: "text-success-600",
  warning: "text-warning-600",
  danger: "text-danger-600",
};

/** Events in order (activity feeds, order tracking, changelogs). An ordered list. */
const Timeline = forwardRef<HTMLOListElement, TimelineProps>(
  (
    {
      items,
      mode = "left",
      reverse = false,
      dashed = false,
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => {
    const list = reverse ? [...items].reverse() : items;
    return (
      <ol
        ref={ref}
        className={merge("sb m-0 list-none p-0 text-sm", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {list.map((it, i) => {
          const color = it.color ?? "primary";
          const last = i === list.length - 1;
          const side = mode === "alternate" ? (i % 2 ? "right" : "left") : mode;
          const body = (
            <div
              className={cx(
                "min-w-0 flex-1",
                !last && "pb-6",
                side === "right" && mode !== "left" && "text-end",
              )}
            >
              {it.time && mode !== "alternate" && (
                <div
                  className={merge("mb-0.5 text-xs text-default-600", classNames?.time)}
                  style={styles?.time}
                >
                  {it.time}
                </div>
              )}
              {it.title && (
                <div
                  className={merge("font-medium text-foreground", classNames?.title)}
                  style={styles?.title}
                >
                  {it.title}
                </div>
              )}
              {it.children && (
                <div
                  className={merge("mt-0.5 text-default-600", classNames?.content)}
                  style={styles?.content}
                >
                  {it.children}
                </div>
              )}
            </div>
          );
          const opposite = (
            <div
              className={merge(
                cx("min-w-0 flex-1 pt-px text-xs text-default-600", side === "left" && "text-end"),
                classNames?.time,
              )}
              style={styles?.time}
            >
              {it.time}
            </div>
          );
          return (
            <li
              key={it.key ?? i}
              className={merge("relative flex gap-3", classNames?.item)}
              style={styles?.item}
            >
              {mode === "alternate" && (side === "left" ? opposite : body)}
              {mode === "right" && body}
              <div className="relative flex w-4 shrink-0 flex-col items-center">
                <span className="flex h-5 items-center">
                  {it.icon ? (
                    <span
                      className={merge(
                        cx(
                          "flex size-4 items-center justify-center [&>svg]:size-4",
                          iconColor[color],
                        ),
                        classNames?.dot,
                      )}
                      style={styles?.dot}
                    >
                      {it.icon}
                    </span>
                  ) : it.pending ? (
                    <span
                      className={merge(
                        cx(
                          "relative size-2.5 rounded-full border-2 bg-background",
                          ringColor[color],
                        ),
                        classNames?.dot,
                      )}
                      style={styles?.dot}
                    >
                      <span
                        className={cx(
                          "absolute -inset-1 animate-ping rounded-full opacity-40 motion-reduce:animate-none",
                          dotColor[color],
                        )}
                      />
                    </span>
                  ) : (
                    <span
                      className={merge(
                        cx("size-2.5 rounded-full ring-4 ring-background", dotColor[color]),
                        classNames?.dot,
                      )}
                      style={styles?.dot}
                    />
                  )}
                </span>
                {!last && (
                  <span
                    aria-hidden
                    className={merge(
                      cx("w-0 flex-1 border-s-2 border-default-200", dashed && "border-dashed"),
                      classNames?.line,
                    )}
                    style={styles?.line}
                  />
                )}
              </div>
              {mode === "alternate" ? (side === "left" ? body : opposite) : mode === "left" && body}
            </li>
          );
        })}
      </ol>
    );
  },
);
Timeline.displayName = "Timeline";
export default Timeline;
