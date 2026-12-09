import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useState } from "react";
import { renamed } from "../../utils/deprecate";

export type AvatarSize = "sm" | "md" | "lg";
export type AvatarRadius = "none" | "sm" | "md" | "lg" | "full";
export type AvatarColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

/** Inner parts of Avatar that `classNames` can style. */
export type AvatarSlot = "base" | "img" | "fallback";

export interface AvatarProps {
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<AvatarSlot, string>>;
  src?: string;
  alt?: string;
  size?: AvatarSize;
  radius?: AvatarRadius;
  color?: AvatarColor;
  name?: string;
  className?: string;
  onClick?: () => void;
  bordered?: boolean;
  /** @deprecated Use `bordered`. Removed in 1.0. */
  isBordered?: boolean;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  showFallback?: boolean;
  fallback?: React.ReactNode;
  imgProps?: React.ImgHTMLAttributes<HTMLImageElement>;
  /** Icon shown when there is no image and no name (replaces the default person icon). */
  icon?: React.ReactNode;
  /** Custom initials from `name` (default: first letters of the first two words). */
  getInitials?: (name: string) => string;
}

const defaultInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase();

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(function Avatar(
  {
    src,
    alt = "",
    size = "md",
    radius = "full",
    color = "default",
    name,
    className = "",
    classNames,
    onClick,
    bordered: rawIsBordered = false,
    isBordered: legacyIsBordered,
    disabled: rawIsDisabled = false,
    isDisabled: legacyIsDisabled,
    showFallback = true,
    fallback,
    imgProps,
    icon,
    getInitials = defaultInitials,
  },
  ref,
) {
  const isBordered = renamed("Avatar", "isBordered", "bordered", legacyIsBordered, rawIsBordered);
  const isDisabled = renamed("Avatar", "isDisabled", "disabled", legacyIsDisabled, rawIsDisabled);
  const [imgError, setImgError] = useState(false);
  // A new src gets a fresh try, even after the previous one failed.
  useEffect(() => setImgError(false), [src]);

  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-lg",
  };

  const radiusClasses = {
    none: "rounded-none",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    full: "rounded-full",
  };

  const colorClasses = {
    default: "bg-default-100 text-default-600",
    primary: "bg-primary/10 text-primary-600",
    secondary: "bg-secondary-100 text-secondary-600",
    success: "bg-success-100 text-success-700",
    warning: "bg-warning-100 text-warning-700",
    danger: "bg-danger-100 text-danger-600",
  };

  // Colored ring with a gap (ring-offset), as in HeroUI. A white ring was
  // invisible on the usual white background.
  const ringClasses = {
    default: "ring-default-300",
    primary: "ring-primary",
    secondary: "ring-secondary-500",
    success: "ring-success-500",
    warning: "ring-warning-500",
    danger: "ring-danger-500",
  };

  const handleImageError = () => {
    setImgError(true);
  };

  const shouldShowFallback = !src || imgError;
  const labelled = shouldShowFallback && !fallback && !!(alt || name);

  return (
    <div
      ref={ref}
      className={`sb 
        relative inline-flex items-center justify-center
        font-medium select-none overflow-hidden
        ${sizeClasses[size]}
        ${radiusClasses[radius]}
        ${shouldShowFallback ? colorClasses[color] : ""}
        ${isBordered ? `ring-2 ring-offset-2 ${ringClasses[color]}` : ""}
        ${onClick && !isDisabled ? "cursor-pointer hover:scale-105 active:scale-95" : ""}
        ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}
        transition-transform duration-200 ease-out
        ${className}
        ${classNames?.base ?? ""}
      `
        .replace(/\s+/g, " ")
        .trim()}
      // initials or an icon: name the avatar so it isn't read as "AL"
      role={onClick ? "button" : labelled ? "img" : undefined}
      aria-label={labelled ? alt || name : undefined}
      tabIndex={onClick && !isDisabled ? 0 : undefined}
      aria-disabled={onClick && isDisabled ? true : undefined}
      onClick={!isDisabled ? onClick : undefined}
      onKeyDown={
        onClick && !isDisabled
          ? (e: React.KeyboardEvent<HTMLDivElement>) => {
              // Enter / Space activate it like a native button
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.currentTarget.click();
              }
            }
          : undefined
      }
    >
      {src && !imgError && (
        <img
          src={src}
          alt={alt}
          className={`w-full h-full object-cover ${radiusClasses[radius]} ${classNames?.img ?? ""}`}
          onError={handleImageError}
          {...imgProps}
        />
      )}

      {shouldShowFallback && (
        <>
          {fallback ||
            (name && (
              <span aria-hidden className={`font-semibold ${classNames?.fallback ?? ""}`}>
                {getInitials(name)}
              </span>
            )) ||
            (showFallback && icon && (
              <span aria-hidden className="inline-flex items-center justify-center">
                {icon}
              </span>
            )) ||
            (showFallback && (
              <svg
                className="w-2/3 h-2/3 text-current"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden
              >
                <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ))}
        </>
      )}
    </div>
  );
});

Avatar.displayName = "Avatar";

export default Avatar;
