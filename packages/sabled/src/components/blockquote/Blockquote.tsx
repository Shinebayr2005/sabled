import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import type { SbColor } from "../../utils/props";

export interface BlockquoteProps extends Omit<
  React.BlockquoteHTMLAttributes<HTMLElement>,
  "color" | "cite"
> {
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
  ({ cite, source, color = "primary", icon = false, className, children, ...props }, ref) => (
    <figure ref={ref} className={cx("sb m-0", className)} {...props}>
      <blockquote
        cite={source}
        className={cx(
          "relative m-0 rounded-e-lg border-s-4 bg-default-50 py-3 ps-5 text-foreground",
          bar[color],
          icon ? "pe-12" : "pe-4",
        )}
      >
        {icon && (
          <span aria-hidden className={cx("absolute end-3 top-3", ink[color])}>
            {icon === true ? <Icon name="quote" size={22} /> : icon}
          </span>
        )}
        {children}
      </blockquote>
      {cite && <figcaption className="mt-2 ps-5 text-small text-default-500">— {cite}</figcaption>}
    </figure>
  ),
);
Blockquote.displayName = "Blockquote";
export default Blockquote;
