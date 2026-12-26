import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";

export interface CenterProps extends React.HTMLAttributes<HTMLElement> {
  /** `inline-flex` in a `<span>`, to centre an icon or badge inside text. */
  inline?: boolean;
  as?: React.ElementType;
}

/** Centres its children horizontally and vertically. */
const Center = forwardRef<HTMLElement, CenterProps>(
  ({ inline = false, as, className, ...props }, ref) => {
    // inline content goes in a <span>, so it can sit inside a paragraph
    const Comp = as ?? (inline ? "span" : "div");
    return (
      <Comp
        ref={ref}
        className={merge(
          cx("sb items-center justify-center", inline ? "inline-flex" : "flex"),
          className,
        )}
        {...props}
      />
    );
  },
);
Center.displayName = "Center";
export default Center;
