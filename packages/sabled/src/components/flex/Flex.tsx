import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import {
  alignValue,
  justifyValue,
  gapStyle,
  type FlexAlign,
  type FlexJustify,
  type Space,
} from "../../utils/layout";

export interface FlexProps extends React.HTMLAttributes<HTMLElement> {
  /** Column instead of row. */
  vertical?: boolean;
  /** Space between children: a token (`xs`–`xl`), pixels, or any CSS length. */
  gap?: Space;
  /** Separate row and column gaps (override `gap`). */
  rowGap?: Space;
  columnGap?: Space;
  align?: FlexAlign;
  justify?: FlexJustify;
  /** `true` wraps; `"reverse"` wraps upwards. */
  wrap?: boolean | "reverse";
  /** Reverse the order of the children. */
  reverse?: boolean;
  /** Render as `inline-flex`. */
  inline?: boolean;
  /** Element to render. */
  as?: React.ElementType;
}

/** A flexbox container with props for the common settings. */
const Flex = forwardRef<HTMLElement, FlexProps>(
  (
    {
      vertical = false,
      gap,
      rowGap,
      columnGap,
      align,
      justify,
      wrap = false,
      reverse = false,
      inline = false,
      as: Comp = "div",
      className,
      style,
      ...props
    },
    ref,
  ) => (
    <Comp
      ref={ref}
      className={merge(
        cx(
          "sb",
          inline ? "inline-flex" : "flex",
          vertical
            ? reverse
              ? "flex-col-reverse"
              : "flex-col"
            : reverse
              ? "flex-row-reverse"
              : "flex-row",
          wrap === "reverse" ? "flex-wrap-reverse" : wrap && "flex-wrap",
        ),
        className,
      )}
      style={{
        ...gapStyle(gap, rowGap, columnGap),
        alignItems: alignValue(align),
        justifyContent: justifyValue(justify),
        ...style,
      }}
      {...props}
    />
  ),
);
Flex.displayName = "Flex";
export default Flex;
