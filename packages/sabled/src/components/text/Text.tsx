import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useRef } from "react";
import { cx, merge } from "../../utils/cx";
import {
  clampStyle,
  textAlign,
  textColor,
  textSize,
  textWeight,
  type TextAlign,
  type TextColor,
  type TextSize,
  type TextWeight,
} from "../../utils/typography";
import { InlineCopy } from "./CopyButton";

export interface TextProps extends Omit<React.HTMLAttributes<HTMLElement>, "color"> {
  classNames?: Partial<Record<"base" | "content", string>>;
  styles?: Partial<Record<"base" | "content", React.CSSProperties>>;

  /** Element to render: `p` (default), `span`, `div`, `label`... */
  as?: React.ElementType;
  /** Inherits the surrounding size when not set. */
  size?: TextSize;
  weight?: TextWeight;
  /** `foreground` (default), `muted` for secondary text, or a theme colour. */
  color?: TextColor;
  align?: TextAlign;
  /** One line with an ellipsis. */
  truncate?: boolean;
  /** Clamp to this many lines with an ellipsis. */
  lineClamp?: number;
  /** Show a copy button. `true` copies the text itself, a string copies that string. */
  copyable?: boolean | string;
  italic?: boolean;
  /** Use a monospace font. */
  mono?: boolean;
}

/** Body text with size, weight, colour, truncation and an optional copy button. */
const Text = forwardRef<HTMLElement, TextProps>(
  (
    {
      classNames,
      styles,
      as: Comp = "p",
      size,
      weight,
      color = "foreground",
      align,
      truncate = false,
      lineClamp,
      copyable = false,
      italic = false,
      mono = false,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const content = useRef<HTMLSpanElement>(null);
    const classes = cx(
      "sb",
      size && textSize[size],
      weight && textWeight[weight],
      textColor[color],
      align && textAlign[align],
      truncate && "truncate",
      italic && "italic",
      mono && "font-mono",
    );
    if (!copyable)
      return (
        <Comp
          ref={ref}
          className={merge(cx(classes), className, classNames?.base)}
          style={{ ...clampStyle(lineClamp), ...style, ...styles?.base }}
          {...props}
        >
          {children}
        </Comp>
      );
    return (
      <Comp
        ref={ref}
        className={merge(
          cx(classes, "inline-flex max-w-full items-center gap-1"),
          className,
          classNames?.base,
        )}
        style={{ ...style, ...styles?.base }}
        {...props}
      >
        <span
          ref={content}
          className={merge(cx("min-w-0", truncate && "truncate"), classNames?.content)}
          style={{ ...clampStyle(lineClamp), ...styles?.content }}
        >
          {children}
        </span>
        <InlineCopy
          value={() =>
            typeof copyable === "string" ? copyable : (content.current?.textContent ?? "")
          }
        />
      </Comp>
    );
  },
);
Text.displayName = "Text";
export default Text;
