import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { t, useWords } from "../../utils/locale";

export interface BurgerProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onToggle"
> {
  classNames?: Partial<Record<"base" | "line", string>>;
  styles?: Partial<Record<"base" | "line", React.CSSProperties>>;

  /** Shows the X. */
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  size?: "sm" | "md" | "lg";
  /** Default "Open menu" / "Close menu" by state. */
  "aria-label"?: string;
}

const box = { sm: "size-8", md: "size-10", lg: "size-12" };
const bar = { sm: "w-4", md: "w-5", lg: "w-6" };

/** The three-line menu button that turns into an X. Exposes `aria-expanded`. */
const Burger = forwardRef<HTMLButtonElement, BurgerProps>(
  (
    {
      classNames,
      styles,
      open,
      onOpenChange,
      size = "md",
      className,
      onClick,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    useWords();
    return (
      <button
        ref={ref}
        type="button"
        aria-expanded={open}
        aria-label={ariaLabel ?? (open ? t("Close menu") : t("Open menu"))}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) onOpenChange?.(!open);
        }}
        className={merge(
          cx(
            "sb-press sb-press-sm sb relative inline-flex shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-default-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
            box[size],
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden
            className={merge(
              cx(
                "absolute h-0.5 rounded-full bg-current transition-[opacity,translate,rotate,scale] duration-200 motion-reduce:transition-none",
                bar[size],
                i === 0 && (open ? "translate-y-0 rotate-45" : "-translate-y-1.5"),
                i === 1 && (open ? "scale-x-0 opacity-0" : "opacity-100"),
                i === 2 && (open ? "translate-y-0 -rotate-45" : "translate-y-1.5"),
              ),
              classNames?.line,
            )}
            style={styles?.line}
          />
        ))}
      </button>
    );
  },
);
Burger.displayName = "Burger";
export default Burger;
