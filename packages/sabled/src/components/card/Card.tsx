import { merge } from "../../utils/cx";
import "../../styles/base.css";
import "./styles.css";
import { setPressDepth } from "../../utils/press";
import React, { forwardRef } from "react";

export type CardVariant = "flat" | "faded" | "outlined" | "shadow" | "filled";
export type CardSize = "sm" | "md" | "lg";
export type CardRadius = "none" | "sm" | "md" | "lg" | "xl";

/** Inner parts of Card that `classNames` can style. */
export type CardSlot = "base" | "cover" | "header" | "title" | "extra" | "body" | "footer";

export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onClick" | "title"> {
  children?: React.ReactNode;
  variant?: CardVariant;
  size?: CardSize;
  radius?: CardRadius;
  className?: string;
  hoverable?: boolean;
  pressable?: boolean;
  blurred?: boolean;
  footerBlurred?: boolean;
  onClick?: (event: React.MouseEvent<HTMLDivElement> | React.KeyboardEvent<HTMLDivElement>) => void;
  /** Custom header content. Overrides `title` / `extra`. */
  header?: React.ReactNode;
  /** Header title (antd style). Rendered with `extra` on the right. */
  title?: React.ReactNode;
  /** Content at the right end of the header, e.g. a link or action. */
  extra?: React.ReactNode;
  /** Media shown edge to edge above the header, e.g. an image. */
  cover?: React.ReactNode;
  /** Shows a placeholder in place of the body and sets `aria-busy`. */
  loading?: boolean;
  /** Dims the card and blocks presses. */
  disabled?: boolean;
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<CardSlot, string>>;
  styles?: Partial<Record<CardSlot, React.CSSProperties>>;
  footer?: React.ReactNode;
  shadow?: "none" | "sm" | "md" | "lg" | "xl";
  fullWidth?: boolean;
  disableAnimation?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    children,
    variant = "flat",
    size = "md",
    radius = "lg",
    className = "",
    classNames,
    styles,
    hoverable: isHoverable = false,
    pressable: isPressable = false,
    blurred: isBlurred = false,
    footerBlurred: isFooterBlurred = false,
    onClick,
    header,
    footer,
    shadow = "sm",
    fullWidth = false,
    disableAnimation = false,
    title,
    extra,
    cover,
    loading: isLoading = false,
    disabled: isDisabled = false,
    ...rest
  },
  ref,
) {
  const pressable = isPressable && !isDisabled;
  const sizeClasses = {
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
  };

  const radiusClasses = {
    none: "rounded-none",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    xl: "rounded-xl",
  };

  const variantClasses = {
    flat: "bg-content1 border border-default-200",
    faded: "bg-content1/70 border border-default-200 backdrop-blur-md",
    outlined: "bg-transparent border-2 border-default-200",
    shadow: "bg-content1 border border-default-200",
    // no line around it: a quiet block, or cards inside a card
    filled: "bg-default-100",
  };

  const shadowClasses = {
    none: "",
    sm: "shadow-sm",
    md: "shadow-md",
    lg: "shadow-lg",
    xl: "shadow-xl",
  };

  const hoverClasses =
    isHoverable && !disableAnimation
      ? "hover:shadow-lg hover:-translate-y-1 transition-[box-shadow,translate] duration-300"
      : "";

  const pressableClasses = pressable ? "cursor-pointer sb-press" : "";

  const blurClasses = isBlurred ? "backdrop-blur-md bg-content1/70" : "";

  return (
    <div
      {...rest}
      ref={ref}
      aria-busy={isLoading || undefined}
      aria-disabled={isDisabled || undefined}
      className={merge(
        `sb
        overflow-hidden
        ${fullWidth ? "w-full" : ""}
        ${radiusClasses[radius]}
        ${variantClasses[variant]}
        ${variant === "shadow" ? shadowClasses[shadow] : ""}
        ${hoverClasses}
        ${pressableClasses}
        ${blurClasses}
        ${isDisabled ? "opacity-50 pointer-events-none" : ""}`,
        className,
        classNames?.base,
      )
        .replace(/\s+/g, " ")
        .trim()}
      role={isPressable ? "button" : rest.role}
      tabIndex={pressable ? 0 : isPressable ? -1 : rest.tabIndex}
      onClick={pressable ? onClick : undefined}
      onPointerDown={(e: React.PointerEvent<HTMLDivElement>) => {
        rest.onPointerDown?.(e);
        if (pressable) setPressDepth(e.currentTarget);
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => {
        rest.onKeyDown?.(e);
        // Enter / Space activate it like a native button
        if (pressable && !e.defaultPrevented && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick?.(e);
        }
      }}
      style={styles?.base ? { ...rest.style, ...styles?.base } : rest.style}
    >
      {cover && (
        <div className={merge("overflow-hidden", classNames?.cover)} style={styles?.cover}>
          {cover}
        </div>
      )}
      {!header && (title || extra) && (
        <div
          className={merge(
            "flex items-center justify-between gap-3 border-b border-default-200/80 px-4 py-3 bg-default-50/50",
            classNames?.header,
          )}
          style={styles?.header}
        >
          {title && (
            <div
              className={merge("min-w-0 truncate font-semibold text-foreground", classNames?.title)}
              style={styles?.title}
            >
              {title}
            </div>
          )}
          {extra && (
            <div className={merge("shrink-0 text-sm", classNames?.extra)} style={styles?.extra}>
              {extra}
            </div>
          )}
        </div>
      )}
      {header && (
        <div
          className={merge(
            `border-b border-default-200/80 px-4 py-3 ${isFooterBlurred ? "backdrop-blur-md bg-content1/70" : "bg-default-50/50"}`,
            classNames?.header,
          )}
          style={styles?.header}
        >
          {header}
        </div>
      )}

      <div className={merge(`${sizeClasses[size]}`, classNames?.body)} style={styles?.body}>
        {isLoading ? (
          <div className="flex flex-col gap-2.5" aria-hidden="true">
            <div className="h-3 w-2/5 rounded-full bg-default-200 motion-safe:animate-pulse" />
            <div className="h-3 w-full rounded-full bg-default-200 motion-safe:animate-pulse" />
            <div className="h-3 w-4/5 rounded-full bg-default-200 motion-safe:animate-pulse" />
          </div>
        ) : (
          children
        )}
      </div>

      {footer && (
        <div
          className={merge(
            `border-t border-default-200/80 px-4 py-3 ${isFooterBlurred ? "backdrop-blur-md bg-content1/70" : "bg-default-50/50"}`,
            classNames?.footer,
          )}
          style={styles?.footer}
        >
          {footer}
        </div>
      )}
    </div>
  );
});

Card.displayName = "Card";

export default Card;
