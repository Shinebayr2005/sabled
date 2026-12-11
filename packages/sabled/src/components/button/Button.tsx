import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useRef } from "react";
import { useButtonGroup } from "./context";
import { useFormSubmitting } from "../form/context";
import { setPressDepth } from "../../utils/press";
import { renamed, renamedValue } from "../../utils/deprecate";
import { OUTLINED_RENAMES } from "../../utils/renames";

/** Most ripples kept alive at once, so spam-clicking stays cheap. */
const MAX_RIPPLES = 3;

/**
 * Draw one ripple into `layer`, growing from (clientX, clientY), or from the
 * centre for keyboard presses. It is plain DOM (no React state), so a burst of
 * clicks never re-renders the button, and each wave removes itself when its
 * animation ends.
 */
function spawnRipple(layer: HTMLElement, clientX?: number, clientY?: number) {
  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  const rect = layer.getBoundingClientRect();
  const x = clientX === undefined ? rect.width / 2 : clientX - rect.left;
  const y = clientY === undefined ? rect.height / 2 : clientY - rect.top;
  // Reach the farthest corner, so the wave always covers the whole button.
  const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));

  const wave = document.createElement("span");
  wave.className = "sb-ripple";
  wave.style.width = wave.style.height = `${radius * 2}px`;
  wave.style.left = `${x - radius}px`;
  wave.style.top = `${y - radius}px`;
  // Earlier waves fade out quickly (they keep growing meanwhile), so rapid
  // presses don't stack into a washed-out button. A WAAPI animation added
  // later wins over the CSS one for opacity.
  for (const older of Array.from(layer.children) as HTMLElement[]) {
    if (older.dataset.leaving || !older.animate) continue;
    older.dataset.leaving = "true";
    const fade = older.animate([{ opacity: getComputedStyle(older).opacity }, { opacity: 0 }], {
      duration: 180,
      easing: "ease-out",
      fill: "forwards",
    });
    fade.onfinish = () => older.remove();
  }

  const remove = () => wave.remove();
  wave.addEventListener("animationend", remove, { once: true });
  // Safety net when animations don't run (background tab, test env).
  window.setTimeout(remove, 1000);
  layer.appendChild(wave);

  while (layer.childElementCount > MAX_RIPPLES) layer.firstElementChild?.remove();
}

export type ButtonVariant = "solid" | "flat" | "faded" | "shadow" | "outlined" | "ghost";
/** Old ButtonVariant values, accepted until 1.0. */
export type LegacyButtonVariant = "bordered";
export type ButtonColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonRadius = "none" | "sm" | "md" | "lg" | "full";

export interface ButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "color" | "type" | "onClick"
> {
  children?: React.ReactNode;
  variant?: ButtonVariant | LegacyButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  radius?: ButtonRadius;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  /** Shows a spinner and blocks presses. */
  loading?: boolean;
  /** @deprecated Use `loading`. Removed in 1.0. */
  isLoading?: boolean;
  /** Square button for a single icon. Give it an `aria-label`. */
  iconOnly?: boolean;
  /** @deprecated Use `iconOnly`. Removed in 1.0. */
  isIconOnly?: boolean;
  /** Render a link (`<a>`) styled as a button. */
  href?: string;
  /** Link target, used with `href`. */
  target?: string;
  /** Link rel, used with `href` (defaults to "noopener noreferrer" for `target="_blank"`). */
  rel?: string;
  onClick?: (event: React.MouseEvent) => void;
  className?: string;
  startContent?: React.ReactNode;
  endContent?: React.ReactNode;
  /** Extra classes for inner parts (the button itself takes `className`). */
  classNames?: Partial<Record<ButtonSlot, string>>;
  type?: "button" | "submit" | "reset";
  style?: React.CSSProperties;
  fullWidth?: boolean;
  disableAnimation?: boolean;
}

/** Inner parts of Button that `classNames` can style. */
export type ButtonSlot = "spinner" | "startContent" | "endContent";

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant: rawVariantProp,
      color: colorProp,
      size: sizeProp,
      radius: radiusProp,
      disabled: rawDisabledProp = false,
      isDisabled: legacyIsDisabled,
      loading: rawLoadingProp = false,
      isLoading: legacyIsLoading,
      iconOnly: rawIsIconOnly = false,
      isIconOnly: legacyIsIconOnly,
      href,
      target,
      rel,
      onClick,
      className = "",
      startContent,
      endContent,
      classNames,
      type = "button",
      style,
      fullWidth = false,
      disableAnimation = false,
      ...rest
    },
    ref,
  ) => {
    const variantProp = renamedValue<ButtonVariant, LegacyButtonVariant>(
      "Button",
      "variant",
      rawVariantProp,
      OUTLINED_RENAMES,
    );
    const disabledProp = renamed(
      "Button",
      "isDisabled",
      "disabled",
      legacyIsDisabled,
      rawDisabledProp,
    );
    const loadingProp = renamed("Button", "isLoading", "loading", legacyIsLoading, rawLoadingProp);
    const isIconOnly = renamed("Button", "isIconOnly", "iconOnly", legacyIsIconOnly, rawIsIconOnly);
    // inside a ButtonGroup, unset props come from the group
    const group = useButtonGroup();
    const variant = variantProp ?? group?.variant ?? "solid";
    const color = colorProp ?? group?.color ?? "default";
    const size = sizeProp ?? group?.size ?? "md";
    const radius = radiusProp ?? group?.radius ?? "md";
    const disabled = disabledProp || !!group?.isDisabled;
    // a submit button shows loading while its <Form>'s async onSubmit runs
    const submitting = useFormSubmitting();
    const loading = loadingProp || (type === "submit" && submitting);
    const rippleLayerRef = useRef<HTMLSpanElement>(null);
    const { onPointerDown, ...buttonProps } = rest;

    const sizeClasses = isIconOnly
      ? { sm: "w-8 h-8 text-sm", md: "w-10 h-10 text-sm", lg: "w-12 h-12 text-base" }
      : {
          sm: "px-3 py-1.5 text-sm min-h-8",
          md: "px-4 py-2 text-sm min-h-10",
          lg: "px-6 py-3 text-base min-h-12",
        };

    const radiusClasses = {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    };

    const colorClasses = {
      default: {
        solid: "bg-default-900 text-default-50 hover:bg-default-800 active:bg-default-700",
        flat: "bg-default-100 text-default-900 hover:bg-default-200 active:bg-default-300",
        faded: "bg-default-50 text-default-700 border border-default-200 hover:bg-default-100",
        shadow:
          "bg-default-900 text-default-50 shadow-lg shadow-default-900/25 hover:shadow-default-900/40",
        outlined:
          "bg-transparent text-default-700 border-2 border-default-300 hover:border-default-400",
        ghost: "bg-transparent text-default-700 hover:bg-default-100",
      },
      primary: {
        solid: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80",
        flat: "bg-primary/10 text-primary-700 hover:bg-primary/20 active:bg-primary/30",
        faded: "bg-primary/5 text-primary-700 border border-primary/20 hover:bg-primary/10",
        shadow:
          "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40",
        outlined: "bg-transparent text-primary-700 border-2 border-primary hover:border-primary/80",
        ghost: "bg-transparent text-primary-700 hover:bg-primary/10",
      },
      secondary: {
        solid: "bg-secondary text-secondary-foreground hover:bg-secondary active:bg-secondary/80",
        flat: "bg-secondary/10 text-secondary-700 hover:bg-secondary/20 active:bg-secondary/30",
        faded: "bg-secondary/5 text-secondary-700 border border-secondary/20 hover:bg-secondary/10",
        shadow:
          "bg-secondary text-secondary-foreground shadow-lg shadow-secondary/25 hover:shadow-secondary/40",
        outlined:
          "bg-transparent text-secondary-700 border-2 border-secondary/30 hover:border-secondary/40",
        ghost: "bg-transparent text-secondary-700 hover:bg-secondary/5",
      },
      success: {
        solid: "bg-success text-success-foreground hover:bg-success/90 active:bg-success/80",
        flat: "bg-success-100 text-success-700 hover:bg-success-200 active:bg-success-300",
        faded: "bg-success-50 text-success-700 border border-success-200 hover:bg-success-100",
        shadow:
          "bg-success text-success-foreground shadow-lg shadow-success/25 hover:shadow-success/40",
        outlined:
          "bg-transparent text-success-700 border-2 border-success-300 hover:border-success-400",
        ghost: "bg-transparent text-success-700 hover:bg-success-50",
      },
      warning: {
        solid: "bg-warning text-warning-foreground hover:bg-warning/90 active:bg-warning/80",
        flat: "bg-warning-100 text-warning-800 hover:bg-warning-200 active:bg-warning-300",
        faded: "bg-warning-50 text-warning-700 border border-warning-200 hover:bg-warning-100",
        shadow:
          "bg-warning text-warning-foreground shadow-lg shadow-warning/25 hover:shadow-warning/40",
        outlined:
          "bg-transparent text-warning-700 border-2 border-warning-300 hover:border-warning-400",
        ghost: "bg-transparent text-warning-700 hover:bg-warning-50",
      },
      danger: {
        solid: "bg-danger text-danger-foreground hover:bg-danger/90 active:bg-danger/80",
        flat: "bg-danger-100 text-danger-700 hover:bg-danger-200 active:bg-danger-300",
        faded: "bg-danger-50 text-danger-700 border border-danger-200 hover:bg-danger-100",
        shadow:
          "bg-danger text-danger-foreground shadow-lg shadow-danger/25 hover:shadow-danger/40",
        outlined:
          "bg-transparent text-danger-700 border-2 border-danger-300 hover:border-danger-400",
        ghost: "bg-transparent text-danger-700 hover:bg-danger-50",
      },
    };

    const rippleEnabled = !disableAnimation && !disabled && !loading;

    // Start the wave on press, not on release, so it feels immediate.
    const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
      onPointerDown?.(event as React.PointerEvent<HTMLButtonElement>);
      // icon buttons press a little deeper; wide ones sink a fixed few px
      if (!disableAnimation && !isIconOnly) setPressDepth(event.currentTarget);
      if (rippleEnabled && event.button === 0 && rippleLayerRef.current) {
        spawnRipple(rippleLayerRef.current, event.clientX, event.clientY);
      }
    };

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
      if (disabled || loading) {
        event.preventDefault(); // links can't be disabled natively
        return;
      }
      // Keyboard activation (Enter/Space) has no pointer: ripple from the centre.
      if (rippleEnabled && event.detail === 0 && rippleLayerRef.current) {
        spawnRipple(rippleLayerRef.current);
      }
      onClick?.(event);
    };

    const baseClasses = `
    relative inline-flex items-center justify-center
    font-medium
    transition-[scale,background-color,border-color,color,box-shadow,opacity] duration-200 ease-out
    focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
    disabled:opacity-50 disabled:pointer-events-none
    overflow-hidden
    ${fullWidth ? "w-full" : ""}
    ${!disableAnimation ? "sb-press" : ""}
  `
      .replace(/\s+/g, " ")
      .trim();

    const focusClasses = {
      default: "focus-visible:ring-default-500",
      primary: "focus-visible:ring-primary",
      secondary: "focus-visible:ring-secondary",
      success: "focus-visible:ring-success-500",
      warning: "focus-visible:ring-warning-500",
      danger: "focus-visible:ring-danger-500",
    };

    const inactive = disabled || loading;
    const classes = `sb
        ${baseClasses}
        ${sizeClasses[size]}
        ${colorClasses[color][variant]}
        ${radiusClasses[radius]}
        ${focusClasses[color]}
        ${className}
      `
      .replace(/\s+/g, " ")
      .trim();

    const content = (
      <>
        {/* Ripple layer: waves are added here imperatively (see spawnRipple) */}
        {!disableAnimation && (
          <span
            ref={rippleLayerRef}
            aria-hidden="true"
            className="absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none"
          />
        )}

        {/* Loading Spinner */}
        {loading && (
          <span
            className={`${isIconOnly ? "" : "mr-2"} ${classNames?.spinner ?? ""}`}
            aria-hidden="true"
          >
            <span className="block w-4 h-4 border-2 border-x-current border-b-current border-t-transparent rounded-full animate-spin" />
          </span>
        )}

        {/* Start Content */}
        {!(isIconOnly && loading) && startContent && (
          <span
            className={`${children ? "mr-2" : ""} flex items-center ${classNames?.startContent ?? ""}`}
          >
            {startContent}
          </span>
        )}

        {/* Button Content */}
        {!(isIconOnly && loading) && children}

        {/* End Content */}
        {endContent && (
          <span
            className={`${children ? "ml-2" : ""} flex items-center ${classNames?.endContent ?? ""}`}
          >
            {endContent}
          </span>
        )}
      </>
    );

    const isLink = href !== undefined;
    // One element for both: a native <button>, or an <a> when `href` is set
    // (links can't be disabled natively, so an inactive link loses its href).
    const Tag = (isLink ? "a" : "button") as "button";
    const elementProps = isLink
      ? {
          href: inactive ? undefined : href,
          target,
          rel: rel ?? (target === "_blank" ? "noopener noreferrer" : undefined),
          role: inactive ? "link" : undefined,
          "aria-disabled": inactive || undefined,
          tabIndex: inactive ? -1 : buttonProps.tabIndex,
          style: {
            textDecoration: "none",
            ...(inactive && { opacity: 0.5, pointerEvents: "none" as const }),
            ...style,
          },
        }
      : { type, disabled: inactive, style };

    return (
      <Tag
        {...buttonProps}
        {...elementProps}
        ref={ref}
        aria-busy={loading || undefined}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        className={classes}
      >
        {content}
      </Tag>
    );
  },
);

Button.displayName = "Button";

export default Button;
