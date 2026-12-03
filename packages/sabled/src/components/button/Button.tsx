import React, { forwardRef, useState, MouseEvent } from "react";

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
      disabled = false,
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
    const [ripples, setRipples] = useState<
      { id: number; x: number; y: number; size: number; color: string }[]
    >([]);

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

    const getRippleColor = () => {
      if (variant === "solid") {
        return color === "default" || color === "warning"
          ? "rgba(0, 0, 0, 0.3)"
          : "rgba(255, 255, 255, 0.4)";
      }
      // Follow the theme tokens so a custom primary/secondary is respected
      if (color === "primary") return "color-mix(in srgb, var(--color-primary) 30%, transparent)";
      if (color === "secondary")
        return "color-mix(in srgb, var(--color-secondary) 30%, transparent)";
      if (color === "danger") return "rgba(239, 68, 68, 0.3)";
      if (color === "success") return "rgba(34, 197, 94, 0.3)";
      if (color === "warning") return "rgba(245, 158, 11, 0.3)";
      return "rgba(107, 114, 128, 0.3)";
    };

    const handleRippleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (disabled || loading) return;
      // disableAnimation only turns off the ripple; the click must still fire
      if (!disableAnimation) spawnRipple(event);
      onClick?.(event);
    };

    const spawnRipple = (event: MouseEvent<HTMLButtonElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = event.clientX - rect.left - size / 2;
      const y = event.clientY - rect.top - size / 2;
      const rippleColor = getRippleColor();

      const id = Date.now() + Math.random();
      const newRipple = { id, x, y, size, color: rippleColor };
      setRipples((prev) => [...prev, newRipple]);

      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 600);
    };

    const baseClasses = `
    relative inline-flex items-center justify-center
    font-medium
    transition-all duration-200 ease-in-out
    focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
    disabled:opacity-50 disabled:pointer-events-none
    overflow-hidden
    ${fullWidth ? "w-full" : ""}
    ${!disableAnimation ? "transform hover:scale-[1.02] active:scale-[0.98]" : ""}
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
        {...rest}
        ref={ref}
        type={type}
        aria-busy={loading || undefined}
        disabled={disabled || loading}
        onClick={handleRippleClick}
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
        {/* Ripple Effect */}
        {!disableAnimation &&
          ripples.map((ripple) => (
            <span
              key={ripple.id}
              className="absolute animate-ping rounded-full pointer-events-none"
              style={{
                left: ripple.x,
                top: ripple.y,
                width: ripple.size,
                height: ripple.size,
                backgroundColor: ripple.color,
                animationDuration: "600ms",
              }}
            />
          ))}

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
