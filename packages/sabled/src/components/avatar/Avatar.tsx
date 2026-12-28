import { merge } from "../../utils/cx";
import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useState } from "react";

export type AvatarSize = "sm" | "md" | "lg";
export type AvatarRadius = "none" | "sm" | "md" | "lg" | "full";
export type AvatarColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

/** Inner parts of Avatar that `classNames` can style. */
export type AvatarSlot = "base" | "img" | "fallback";

export interface AvatarProps {
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<AvatarSlot, string>>;
  styles?: Partial<Record<AvatarSlot, React.CSSProperties>>;
  src?: string;
  alt?: string;
  size?: AvatarSize;
  radius?: AvatarRadius;
  /** `auto` picks a colour from `name`, always the same one for the same person. */
  color?: AvatarColor | "auto";
  name?: string;
  className?: string;
  onClick?: () => void;
  bordered?: boolean;
  disabled?: boolean;
  showFallback?: boolean;
  fallback?: React.ReactNode;
  imgProps?: React.ImgHTMLAttributes<HTMLImageElement>;
  /** Icon shown when there is no image and no name (replaces the default person icon). */
  icon?: React.ReactNode;
  /** Custom initials from `name` (default: first letters of the first two words). */
  getInitials?: (name: string) => string;
}

const autoColors: AvatarColor[] = ["primary", "secondary", "success", "warning", "danger"];
const colorOf = (name = ""): AvatarColor => {
  const key = name.trim().toLowerCase();
  if (!key) return "default";
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return autoColors[hash % autoColors.length];
};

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
    color: colorProp = "default",
    name,
    className = "",
    classNames,
    styles,
    onClick,
    bordered: isBordered = false,
    disabled: isDisabled = false,
    showFallback = true,
    fallback,
    imgProps,
    icon,
    getInitials = defaultInitials,
  },
  ref,
) {
  const color = colorProp === "auto" ? colorOf(name || alt) : colorProp;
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
    primary: "bg-primary/10 text-primary-700",
    secondary: "bg-secondary-100 text-secondary-700",
    success: "bg-success-100 text-success-700",
    warning: "bg-warning-100 text-warning-700",
    danger: "bg-danger-100 text-danger-700",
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
      className={merge(
        `sb
        relative inline-flex items-center justify-center
        font-medium select-none overflow-hidden
        ${sizeClasses[size]}
        ${radiusClasses[radius]}
        ${shouldShowFallback ? colorClasses[color] : ""}
        ${isBordered ? `ring-2 ring-offset-2 ${ringClasses[color]}` : ""}
        ${onClick && !isDisabled ? "cursor-pointer sb-press sb-press-sm" : ""}
        ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}
        transition-transform duration-200 ease-out`,
        className,
        classNames?.base,
      )
        .replace(/\s+/g, " ")
        .trim()}
      style={styles?.base}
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
          className={merge(`w-full h-full object-cover ${radiusClasses[radius]}`, classNames?.img)}
          onError={handleImageError}
          {...imgProps}
          style={styles?.img ? { ...imgProps?.style, ...styles?.img } : imgProps?.style}
        />
      )}

      {shouldShowFallback && (
        <>
          {fallback ||
            (name && (
              <span
                aria-hidden
                className={merge("font-semibold", classNames?.fallback)}
                style={styles?.fallback}
              >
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
