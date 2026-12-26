import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import type { SbColor } from "../../utils/props";

export interface BlockquoteProps extends Omit<
  React.BlockquoteHTMLAttributes<HTMLElement>,
  "color" | "cite"
> {
  classNames?: Partial<Record<"base" | "quote" | "icon" | "caption", string>>;
  styles?: Partial<Record<"base" | "quote" | "icon" | "caption", React.CSSProperties>>;

  /** Who said it, shown under the quote. */
  cite?: React.ReactNode;
  /** URL of the source (the `cite` attribute). */
  source?: string;
  /** Colour of the bar and the icon. */
  color?: SbColor;
  /** An icon in the corner; `true` for a quote mark. */
  icon?: React.ReactNode | boolean;
}

const bar: Record<SbColor, string> = {
  default: "border-default-300",
  primary: "border-primary",
  secondary: "border-secondary",
  success: "border-success",
  warning: "border-warning",
  danger: "border-danger",
};
const ink: Record<SbColor, string> = {
  default: "text-default-600",
  primary: "text-primary-700",
  secondary: "text-secondary-700",
  success: "text-success-700",
  warning: "text-warning-700",
  danger: "text-danger-700",
};

/** A quotation with an accent bar and an optional attribution. */
const Blockquote = forwardRef<HTMLElement, BlockquoteProps>(
  (
    {
      classNames,
      styles,
      cite,
      source,
      color = "primary",
      icon = false,
      className,
      children,
      ...props
    },
    ref,
  ) => (
    <figure
      ref={ref}
      className={merge("sb m-0", className, classNames?.base)}
      {...props}
      style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
    >
      <blockquote
        cite={source}
        className={merge(
          cx(
            "relative m-0 rounded-e-lg border-s-4 bg-default-50 py-3 ps-5 text-foreground",
            bar[color],
            icon ? "pe-12" : "pe-4",
          ),
          classNames?.quote,
        )}
        style={styles?.quote}
      >
        {icon && (
          <span
            aria-hidden
            className={merge(cx("absolute end-3 top-3", ink[color]), classNames?.icon)}
            style={styles?.icon}
          >
            {icon === true ? <Icon name="quote" size={22} /> : icon}
          </span>
        )}
        {children}
      </blockquote>
      {cite && (
        <figcaption
          className={merge("mt-2 ps-5 text-small text-default-500", classNames?.caption)}
          style={styles?.caption}
        >
          {cite}
        </figcaption>
      )}
    </figure>
  ),
);
Blockquote.displayName = "Blockquote";
export default Blockquote;
