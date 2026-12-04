import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useRef } from "react";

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

export type ButtonVariant = "solid" | "flat" | "faded" | "shadow" | "bordered" | "ghost";
export type ButtonColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonRadius = "none" | "sm" | "md" | "lg" | "full";

export interface ButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "color" | "type" | "onClick"
> {
  children?: React.ReactNode;
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  radius?: ButtonRadius;
  disabled?: boolean;
  /** Alias of `disabled`, matching the form components. */
  isDisabled?: boolean;
  loading?: boolean;
  onClick?: (event: React.MouseEvent) => void;
  className?: string;
  startContent?: React.ReactNode;
  endContent?: React.ReactNode;
  type?: "button" | "submit" | "reset";
  style?: React.CSSProperties;
  fullWidth?: boolean;
  disableAnimation?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "solid",
      color = "default",
      size = "md",
      radius = "md",
      disabled: disabledProp = false,
      isDisabled = false,
      loading = false,
      onClick,
      className = "",
      startContent,
      endContent,
      type = "button",
      style,
      fullWidth = false,
      disableAnimation = false,
      ...rest
    },
    ref,
  ) => {
    const disabled = disabledProp || isDisabled;
    const rippleLayerRef = useRef<HTMLSpanElement>(null);
    const { onPointerDown, ...buttonProps } = rest;

    const sizeClasses = {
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
        bordered:
          "bg-transparent text-default-700 border-2 border-default-300 hover:border-default-400",
        ghost: "bg-transparent text-default-700 hover:bg-default-100",
      },
      primary: {
        solid: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80",
        flat: "bg-primary/10 text-primary hover:bg-primary/20 active:bg-primary/30",
        faded: "bg-primary/5 text-primary border border-primary/20 hover:bg-primary/10",
        shadow:
          "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40",
        bordered: "bg-transparent text-primary border-2 border-primary hover:border-primary/80",
        ghost: "bg-transparent text-primary hover:bg-primary/10",
      },
      secondary: {
        solid: "bg-secondary text-secondary-foreground hover:bg-secondary active:bg-secondary/80",
        flat: "bg-secondary/10 text-secondary hover:bg-secondary/20 active:bg-secondary/30",
        faded: "bg-secondary/5 text-secondary border border-secondary/20 hover:bg-secondary/10",
        shadow:
          "bg-secondary text-secondary-foreground shadow-lg shadow-secondary/25 hover:shadow-secondary/40",
        bordered:
          "bg-transparent text-secondary border-2 border-secondary/30 hover:border-secondary/40",
        ghost: "bg-transparent text-secondary hover:bg-secondary/5",
      },
      success: {
        solid: "bg-success text-success-foreground hover:bg-success/90 active:bg-success/80",
        flat: "bg-success-100 text-success-700 hover:bg-success-200 active:bg-success-300",
        faded: "bg-success-50 text-success-600 border border-success-200 hover:bg-success-100",
        shadow:
          "bg-success text-success-foreground shadow-lg shadow-success/25 hover:shadow-success/40",
        bordered:
          "bg-transparent text-success-600 border-2 border-success-300 hover:border-success-400",
        ghost: "bg-transparent text-success-600 hover:bg-success-50",
      },
      warning: {
        solid: "bg-warning text-warning-foreground hover:bg-warning/90 active:bg-warning/80",
        flat: "bg-warning-100 text-warning-800 hover:bg-warning-200 active:bg-warning-300",
        faded: "bg-warning-50 text-warning-700 border border-warning-200 hover:bg-warning-100",
        shadow:
          "bg-warning text-warning-foreground shadow-lg shadow-warning/25 hover:shadow-warning/40",
        bordered:
          "bg-transparent text-warning-700 border-2 border-warning-300 hover:border-warning-400",
        ghost: "bg-transparent text-warning-700 hover:bg-warning-50",
      },
      danger: {
        solid: "bg-danger text-danger-foreground hover:bg-danger/90 active:bg-danger/80",
        flat: "bg-danger-100 text-danger-700 hover:bg-danger-200 active:bg-danger-300",
        faded: "bg-danger-50 text-danger-600 border border-danger-200 hover:bg-danger-100",
        shadow:
          "bg-danger text-danger-foreground shadow-lg shadow-danger/25 hover:shadow-danger/40",
        bordered:
          "bg-transparent text-danger-600 border-2 border-danger-300 hover:border-danger-400",
        ghost: "bg-transparent text-danger-600 hover:bg-danger-50",
      },
    };

    const rippleEnabled = !disableAnimation && !disabled && !loading;

    // Start the wave on press, not on release, so it feels immediate.
    const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
      onPointerDown?.(event);
      if (rippleEnabled && event.button === 0 && rippleLayerRef.current) {
        spawnRipple(rippleLayerRef.current, event.clientX, event.clientY);
      }
    };

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled || loading) return;
      // Keyboard activation (Enter/Space) has no pointer: ripple from the centre.
      if (rippleEnabled && event.detail === 0 && rippleLayerRef.current) {
        spawnRipple(rippleLayerRef.current);
      }
      onClick?.(event);
    };

    const baseClasses = `
    relative inline-flex items-center justify-center
    font-medium
    transition-[transform,background-color,border-color,color,box-shadow,opacity] duration-200 ease-out
    focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
    disabled:opacity-50 disabled:pointer-events-none
    overflow-hidden
    ${fullWidth ? "w-full" : ""}
    ${!disableAnimation ? "active:scale-[0.97]" : ""}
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

    return (
      <button
        {...buttonProps}
        ref={ref}
        type={type}
        aria-busy={loading || undefined}
        disabled={disabled || loading}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        className={`sb 
        ${baseClasses}
        ${sizeClasses[size]}
        ${colorClasses[color][variant]}
        ${radiusClasses[radius]}
        ${focusClasses[color]}
        ${className}
      `
          .replace(/\s+/g, " ")
          .trim()}
        style={style}
      >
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
          <span className="mr-2" aria-hidden="true">
            <span className="block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          </span>
        )}

        {/* Start Content */}
        {startContent && (
          <span className={`${children ? "mr-2" : ""} flex items-center`}>{startContent}</span>
        )}

        {/* Button Content */}
        {children}

        {/* End Content */}
        {endContent && (
          <span className={`${children ? "ml-2" : ""} flex items-center`}>{endContent}</span>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";

export default Button;
