import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { breakable } from "../../utils/breakable";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { textSize, textWeight, type TextSize, type TextWeight } from "../../utils/typography";
import type { SbColor } from "../../utils/props";
import { t, useWords } from "../../utils/locale";

export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "color"> {
  classNames?: Partial<Record<"base", string>>;
  styles?: Partial<Record<"base", React.CSSProperties>>;

  color?: SbColor | "foreground" | "inherit";
  /** When to underline: on `hover` (default), `always` or `none`. */
  underline?: "hover" | "always" | "none";
  size?: TextSize;
  weight?: TextWeight;
  /** Opens in a new tab, with an icon and a note for screen readers. */
  external?: boolean;
  /** Hide the icon `external` adds. */
  hideExternalIcon?: boolean;
  /** Looks and acts disabled: no navigation, `aria-disabled`. */
  disabled?: boolean;
  /** Render your router's link instead of `<a>`, e.g. `as={NextLink}`. */
  as?: React.ElementType;
}

const colors = {
  inherit: "",
  foreground: "text-foreground",
  default: "text-default-700",
  // 700, like the other colours: the scale flips in dark mode, so this is
  // the step that keeps 4.5:1 on dark cards (content1), not only the page
  primary: "text-primary-700",
  secondary: "text-secondary-700",
  success: "text-success-700",
  warning: "text-warning-700",
  danger: "text-danger-700",
};

const lines = {
  hover: "no-underline hover:underline",
  always: "underline",
  none: "no-underline",
};

/** A text link, with an external-link mode and support for router links via `as`. */
const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      classNames,
      styles,
      color = "primary",
      underline = "hover",
      size,
      weight = "medium",
      external = false,
      hideExternalIcon = false,
      disabled = false,
      as: Comp = "a",
      className,
      href,
      target,
      rel,
      onClick,
      children,
      ...props
    },
    ref,
  ) => {
    useWords();
    return (
      <Comp
        ref={ref}
        href={disabled ? undefined : href}
        target={external ? "_blank" : target}
        rel={external ? cx("noopener noreferrer", rel) || undefined : rel}
        role={disabled ? "link" : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
          if (disabled) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
        }}
        className={merge(
          cx(
            "sb inline-flex max-w-full items-center gap-1 rounded-sm underline-offset-4 transition-[color,opacity] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
            colors[color],
            lines[underline],
            size && textSize[size],
            textWeight[weight],
            disabled ? "pointer-events-none opacity-50" : "cursor-pointer hover:opacity-85",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {breakable(children)}
        {external && (
          <>
            {!hideExternalIcon && <Icon name="external" size={13} className="shrink-0" />}
            <span className="sr-only">{` (${t("opens in a new tab")})`}</span>
          </>
        )}
      </Comp>
    );
  },
);
Link.displayName = "Link";
export default Link;
