import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";
import {
  alignValue,
  justifyValue,
  space,
  type FlexAlign,
  type FlexJustify,
  type Space,
} from "../../utils/layout";

export interface StackProps extends React.HTMLAttributes<HTMLElement> {
  /** `vertical` (default) puts children in a column, `horizontal` in a row. */
  direction?: "vertical" | "horizontal";
  /** Space between children: a token (`xs`–`xl`), pixels, or any CSS length. */
  gap?: Space;
  align?: FlexAlign;
  justify?: FlexJustify;
  /** Let a horizontal stack wrap onto more lines. */
  wrap?: boolean;
  /** Put this between every two children (e.g. `<Divider />`). */
  divider?: React.ReactNode;
  /** Element to render, e.g. `"ul"` or `"section"`. */
  as?: React.ElementType;
}

/** Lays children out in a column or row with even spacing. */
const Stack = forwardRef<HTMLElement, StackProps>(
  (
    {
      direction = "vertical",
      gap = "md",
      align,
      justify,
      wrap = false,
      divider,
      as: Comp = "div",
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const items = divider
      ? React.Children.toArray(children).flatMap((child, i) =>
          i === 0 ? [child] : [<React.Fragment key={`d${i}`}>{divider}</React.Fragment>, child],
        )
      : children;
    return (
      <Comp
        ref={ref}
        className={cx(
          "sb flex",
          direction === "horizontal" ? "flex-row" : "flex-col",
          wrap && "flex-wrap",
          className,
        )}
        style={{
          gap: space(gap),
          alignItems: alignValue(align),
          justifyContent: justifyValue(justify),
          ...style,
        }}
        {...props}
      >
        {items}
      </Comp>
    );
  },
);
Stack.displayName = "Stack";
export default Stack;
