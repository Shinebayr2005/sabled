import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { alignValue, space, type FlexAlign, type Space as SpaceValue } from "../../utils/layout";

export interface SpaceProps extends React.HTMLAttributes<HTMLDivElement> {
  classNames?: Partial<Record<"base" | "separator", string>>;
  styles?: Partial<Record<"base" | "separator", React.CSSProperties>>;

  /** Gap between items: `sm` 0.5rem (default), `md` 1rem, `lg` 1.5rem, pixels or a CSS length. */
  size?: SpaceValue;
  direction?: "horizontal" | "vertical";
  align?: FlexAlign;
  /** Wrap onto more lines when there is no room (horizontal). On by default. */
  wrap?: boolean;
  /** Shown between items, e.g. a vertical `<Divider />` or `"·"`. */
  split?: React.ReactNode;
}

/**
 * Puts a little space between inline items (buttons, tags, links) and wraps
 * them when the row is full. For page layout use Stack, Flex or Grid.
 */
const Space = forwardRef<HTMLDivElement, SpaceProps>(
  (
    {
      classNames,
      styles,
      size = "sm",
      direction = "horizontal",
      align,
      wrap = true,
      split,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const vertical = direction === "vertical";
    const items = React.Children.toArray(children);
    return (
      <div
        ref={ref}
        className={merge(
          cx(
            "sb",
            vertical ? "flex flex-col" : "inline-flex flex-row",
            !vertical && wrap && "flex-wrap",
          ),
          className,
          classNames?.base,
        )}
        style={{
          gap: space(size),
          alignItems: alignValue(align ?? (vertical ? undefined : "center")),
          ...style,
          ...styles?.base,
        }}
        {...props}
      >
        {items.map((child, i) => (
          <React.Fragment key={(React.isValidElement(child) && child.key) || i}>
            {i > 0 && split != null && (
              <span
                aria-hidden
                className={merge("text-default-400", classNames?.separator)}
                style={styles?.separator}
              >
                {split}
              </span>
            )}
            {child}
          </React.Fragment>
        ))}
      </div>
    );
  },
);
Space.displayName = "Space";
export default Space;
