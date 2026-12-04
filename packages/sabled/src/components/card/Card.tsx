import "../../styles/base.css";
import "./styles.css";
import React from "react";

export type CardVariant = "flat" | "faded" | "bordered" | "shadow";
export type CardSize = "sm" | "md" | "lg";
export type CardRadius = "none" | "sm" | "md" | "lg" | "xl";

/** Inner parts of Card that `classNames` can style. */
export type CardSlot = "base" | "header" | "body" | "footer";

export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onClick"> {
  children: React.ReactNode;
  variant?: CardVariant;
  size?: CardSize;
  radius?: CardRadius;
  className?: string;
  isHoverable?: boolean;
  isPressable?: boolean;
  isBlurred?: boolean;
  isFooterBlurred?: boolean;
  onClick?: () => void;
  header?: React.ReactNode;
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<CardSlot, string>>;
  footer?: React.ReactNode;
  shadow?: "none" | "sm" | "md" | "lg" | "xl";
  fullWidth?: boolean;
  disableAnimation?: boolean;
}

const Card: React.FC<CardProps> = ({
  children,
  variant = "flat",
  size = "md",
  radius = "lg",
  className = "",
  classNames,
  isHoverable = false,
  isPressable = false,
  isBlurred = false,
  isFooterBlurred = false,
  onClick,
  header,
  footer,
  shadow = "sm",
  fullWidth = false,
  disableAnimation = false,
  ...rest
}) => {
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
    bordered: "bg-transparent border-2 border-default-200",
    shadow: "bg-content1 border border-default-200",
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
      ? "hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
      : "";

  const pressableClasses = isPressable
    ? "cursor-pointer active:scale-[0.97] transition-transform duration-150"
    : "";

  const blurClasses = isBlurred ? "backdrop-blur-md bg-content1/70" : "";

  return (
    <div
      {...rest}
      className={`sb 
        overflow-hidden
        ${fullWidth ? "w-full" : ""}
        ${radiusClasses[radius]}
        ${variantClasses[variant]}
        ${variant === "shadow" ? shadowClasses[shadow] : ""}
        ${hoverClasses}
        ${pressableClasses}
        ${blurClasses}
        ${className}
        ${classNames?.base ?? ""}
      `
        .replace(/\s+/g, " ")
        .trim()}
      role={isPressable ? "button" : rest.role}
      tabIndex={isPressable ? 0 : rest.tabIndex}
      onClick={isPressable ? onClick : undefined}
      onKeyDown={
        isPressable
          ? (e: React.KeyboardEvent<HTMLDivElement>) => {
              // Enter / Space activate it like a native button
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.currentTarget.click();
              }
            }
          : rest.onKeyDown
      }
    >
      {header && (
        <div
          className={`border-b border-default-200/80 px-4 py-3 ${isFooterBlurred ? "backdrop-blur-md bg-content1/70" : "bg-default-50/50"} ${classNames?.header ?? ""}`}
        >
          {header}
        </div>
      )}

      <div className={`${sizeClasses[size]} ${classNames?.body ?? ""}`}>{children}</div>

      {footer && (
        <div
          className={`border-t border-default-200/80 px-4 py-3 ${isFooterBlurred ? "backdrop-blur-md bg-content1/70" : "bg-default-50/50"} ${classNames?.footer ?? ""}`}
        >
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
