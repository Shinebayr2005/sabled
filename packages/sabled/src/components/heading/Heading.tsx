import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import {
  clampStyle,
  textAlign,
  textColor,
  textWeight,
  type TextAlign,
  type TextColor,
  type TextWeight,
} from "../../utils/typography";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface HeadingProps extends Omit<React.HTMLAttributes<HTMLHeadingElement>, "color"> {
  /** h1–h6. Default 2. Sets the document outline; `size` changes only the look. */
  level?: HeadingLevel;
  /** Visual size, if it should differ from the level. */
  size?: HeadingLevel;
  weight?: TextWeight;
  color?: TextColor;
  align?: TextAlign;
  truncate?: boolean;
  lineClamp?: number;
}

const sizes: Record<HeadingLevel, string> = {
  1: "text-4xl leading-tight tracking-[-0.03em]",
  2: "text-3xl leading-tight tracking-[-0.025em]",
  3: "text-2xl leading-snug tracking-[-0.02em]",
  4: "text-xl leading-snug tracking-[-0.015em]",
  5: "text-lg leading-snug",
  6: "text-base leading-normal",
};

/** A section heading, h1–h6, with a size scale that can differ from its level. */
const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  (
    {
      level = 2,
      size,
      weight = "semibold",
      color = "foreground",
      align,
      truncate = false,
      lineClamp,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const Tag = `h${level}` as "h2";
    return (
      <Tag
        ref={ref}
        className={merge(
          cx(
            "sb",
            !truncate && "text-balance",
            sizes[size ?? level],
            textWeight[weight],
            textColor[color],
            align && textAlign[align],
            truncate && "truncate",
          ),
          className,
        )}
        style={{ ...clampStyle(lineClamp), ...style }}
        {...props}
      />
    );
  },
);
Heading.displayName = "Heading";
export default Heading;
