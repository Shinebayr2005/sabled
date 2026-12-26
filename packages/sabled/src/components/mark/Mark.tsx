import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import type { SbColor } from "../../utils/props";

export interface MarkProps extends Omit<React.HTMLAttributes<HTMLElement>, "color"> {
  /** Highlight colour. Default `warning` (a marker-pen yellow). */
  color?: SbColor;
}

const tones: Record<SbColor, string> = {
  default: "bg-default-200 text-foreground",
  primary: "bg-primary-100 text-primary-800",
  secondary: "bg-secondary-100 text-secondary-800",
  success: "bg-success-100 text-success-800",
  warning: "bg-warning-100 text-warning-800",
  danger: "bg-danger-100 text-danger-800",
};

/** Highlighted text (`<mark>`). */
const Mark = forwardRef<HTMLElement, MarkProps>(
  ({ color = "warning", className, ...props }, ref) => (
    <mark
      ref={ref}
      className={merge(
        cx("sb rounded-sm px-0.5 [box-decoration-break:clone]", tones[color]),
        className,
      )}
      {...props}
    />
  ),
);
Mark.displayName = "Mark";
export default Mark;
