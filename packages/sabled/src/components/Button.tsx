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
        solid: "bg-gray-900 text-white hover:bg-gray-800 active:bg-gray-700",
        flat: "bg-gray-100 text-gray-900 hover:bg-gray-200 active:bg-gray-300",
        faded: "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100",
        shadow: "bg-gray-900 text-white shadow-lg shadow-gray-900/25 hover:shadow-gray-900/40",
        bordered: "bg-transparent text-gray-700 border-2 border-gray-300 hover:border-gray-400",
        ghost: "bg-transparent text-gray-700 hover:bg-gray-100",
      },
      primary: {
        solid: "bg-primary text-white hover:bg-primary/90 active:bg-primary/80",
        flat: "bg-primary/10 text-primary hover:bg-primary/20 active:bg-primary/30",
        faded: "bg-primary/5 text-primary border border-primary/20 hover:bg-primary/10",
        shadow: "bg-primary text-white shadow-lg shadow-primary/25 hover:shadow-primary/40",
        bordered: "bg-transparent text-primary border-2 border-primary hover:border-primary/80",
        ghost: "bg-transparent text-primary hover:bg-primary/10",
      },
      secondary: {
        solid: "bg-secondary text-white hover:bg-secondary active:bg-secondary/80",
        flat: "bg-secondary/10 text-secondary hover:bg-secondary/20 active:bg-secondary/30",
        faded: "bg-secondary/5 text-secondary border border-secondary/20 hover:bg-secondary/10",
        shadow: "bg-secondary text-white shadow-lg shadow-secondary/25 hover:shadow-secondary/40",
        bordered:
          "bg-transparent text-secondary border-2 border-secondary/30 hover:border-secondary/40",
        ghost: "bg-transparent text-secondary hover:bg-secondary/5",
      },
      success: {
        solid: "bg-green-600 text-white hover:bg-green-700 active:bg-green-800",
        flat: "bg-green-100 text-green-700 hover:bg-green-200 active:bg-green-300",
        faded: "bg-green-50 text-green-600 border border-green-200 hover:bg-green-100",
        shadow: "bg-green-600 text-white shadow-lg shadow-green-600/25 hover:shadow-green-600/40",
        bordered: "bg-transparent text-green-600 border-2 border-green-300 hover:border-green-400",
        ghost: "bg-transparent text-green-600 hover:bg-green-50",
      },
      warning: {
        solid: "bg-yellow-500 text-black hover:bg-yellow-600 active:bg-yellow-700",
        flat: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 active:bg-yellow-300",
        faded: "bg-yellow-50 text-yellow-700 border border-yellow-200 hover:bg-yellow-100",
        shadow:
          "bg-yellow-500 text-black shadow-lg shadow-yellow-500/25 hover:shadow-yellow-500/40",
        bordered:
          "bg-transparent text-yellow-700 border-2 border-yellow-300 hover:border-yellow-400",
        ghost: "bg-transparent text-yellow-700 hover:bg-yellow-50",
      },
      danger: {
        solid: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
        flat: "bg-red-100 text-red-700 hover:bg-red-200 active:bg-red-300",
        faded: "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100",
        shadow: "bg-red-600 text-white shadow-lg shadow-red-600/25 hover:shadow-red-600/40",
        bordered: "bg-transparent text-red-600 border-2 border-red-300 hover:border-red-400",
        ghost: "bg-transparent text-red-600 hover:bg-red-50",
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
      default: "focus-visible:ring-gray-500",
      primary: "focus-visible:ring-primary",
      secondary: "focus-visible:ring-secondary",
      success: "focus-visible:ring-green-500",
      warning: "focus-visible:ring-yellow-500",
      danger: "focus-visible:ring-red-500",
    };

    return (
      <button
        {...rest}
        ref={ref}
        type={type}
        aria-busy={loading || undefined}
        disabled={disabled || loading}
        onClick={handleRippleClick}
        className={`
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
