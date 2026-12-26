import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";

export interface VisuallyHiddenProps extends React.AnchorHTMLAttributes<HTMLElement> {
  /** Become visible when focused (for "Skip to content" links). */
  focusable?: boolean;
  as?: React.ElementType;
}

/** Content for screen readers only: hidden on screen, still read aloud. */
const VisuallyHidden = forwardRef<HTMLElement, VisuallyHiddenProps>(
  ({ focusable = false, as: Comp = "span", className, ...props }, ref) => (
    <Comp
      ref={ref}
      className={merge(
        cx(
          "sb sr-only",
          focusable &&
            "focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:shadow-large focus:outline-2 focus:outline-focus",
        ),
        className,
      )}
      {...props}
    />
  ),
);
VisuallyHidden.displayName = "VisuallyHidden";
export default VisuallyHidden;
