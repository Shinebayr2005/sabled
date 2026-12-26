import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";

export type DividerOrientation = "horizontal" | "vertical";
export type DividerVariant = "solid" | "dashed" | "dotted";
export type DividerLabelPlacement = "start" | "center" | "end";

/** Inner parts of Divider that `classNames` can style. */
export type DividerSlot = "base" | "line" | "label";

export interface DividerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Text or content shown in the line (horizontal only). */
  children?: React.ReactNode;
  orientation?: DividerOrientation;
  variant?: DividerVariant;
  /** Where the label sits along the line. */
  labelPlacement?: DividerLabelPlacement;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<DividerSlot, string>>;
  styles?: Partial<Record<DividerSlot, React.CSSProperties>>;
}

const borderStyle: Record<DividerVariant, string> = {
  solid: "border-solid",
  dashed: "border-dashed",
  dotted: "border-dotted",
};

/** A thin line that separates content, optionally with a label in it. */
const Divider = forwardRef<HTMLDivElement, DividerProps>(
  (
    {
      children,
      orientation = "horizontal",
      variant = "solid",
      labelPlacement = "center",
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => {
    const vertical = orientation === "vertical";

    if (vertical || children == null || children === false) {
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation={orientation}
          className={merge(
            cx(
              "sb shrink-0 border-divider",
              borderStyle[variant],
              vertical
                ? "mx-2 inline-block h-auto min-h-4 self-stretch border-s"
                : "w-full border-t",
            ),
            className,
            classNames?.base,
          )}
          {...props}
          style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
        />
      );
    }

    const line = merge(
      cx("flex-1 border-t border-divider", borderStyle[variant]),
      classNames?.line,
    );
    return (
      <div
        ref={ref}
        // separators hide their content from screen readers; the label must stay readable
        className={merge("sb flex w-full items-center gap-3", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <span
          aria-hidden
          className={cx(line, labelPlacement === "start" && "max-w-6")}
          style={styles?.line}
        />
        <span
          className={merge("shrink-0 text-small font-medium text-default-500", classNames?.label)}
          style={styles?.label}
        >
          {children}
        </span>
        <span
          aria-hidden
          className={cx(line, labelPlacement === "end" && "max-w-6")}
          style={styles?.line}
        />
      </div>
    );
  },
);

Divider.displayName = "Divider";

export default Divider;
