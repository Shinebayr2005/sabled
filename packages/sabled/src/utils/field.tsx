/**
 * Shared pieces for form fields: the label / description / error frame and
 * the field box classes. Every new field uses these so they line up with
 * Input and Select (same heights, colours, label sizes).
 */
import React from "react";
import { cx, merge } from "./cx";
import { fieldClasses, type FieldColor, type FieldVariant } from "./fieldStyles";
import type { SbSize } from "./props";

export type FieldRadius = "none" | "sm" | "md" | "lg" | "full";

/** Props every sabled field shares. */
export interface FieldBaseProps {
  label?: React.ReactNode;
  /** Names the field for screen readers when it has no visible `label`. */
  "aria-label"?: string;
  description?: React.ReactNode;
  /** Shown instead of the description when `invalid` (or when a surrounding Form reports an error). */
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  size?: SbSize;
  variant?: FieldVariant;
  color?: FieldColor;
  radius?: FieldRadius;
  /** Stretch to the width of the container. */
  fullWidth?: boolean;
}

export const fieldHeights: Record<SbSize, string> = {
  sm: "min-h-8 text-sm",
  md: "min-h-10 text-sm",
  lg: "min-h-12 text-base",
};
export const fieldPadX: Record<SbSize, string> = { sm: "px-3", md: "px-3", lg: "px-4" };
export const fieldRadius: Record<FieldRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};
const labelSize: Record<SbSize, string> = { sm: "text-xs", md: "text-sm", lg: "text-base" };
const helperSize: Record<SbSize, string> = {
  sm: "text-xs mt-1",
  md: "text-sm mt-1.5",
  lg: "text-sm mt-2",
};

/** The box around a field's control (background, border, height, radius, focus ring). */
export function fieldBox({
  size = "md",
  variant = "filled",
  color = "default",
  radius = "md",
  focused = false,
  invalid = false,
  disabled = false,
  padded = true,
}: {
  size?: SbSize;
  variant?: FieldVariant;
  color?: FieldColor;
  radius?: FieldRadius;
  focused?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  padded?: boolean;
}) {
  const tone = invalid ? "danger" : color;
  return cx(
    "flex w-full items-center transition-[background-color] duration-150",
    fieldHeights[size],
    padded && fieldPadX[size],
    fieldClasses(tone, variant, focused),
    variant !== "underlined" && fieldRadius[radius],
    "sb-field-focus",
    disabled ? "cursor-not-allowed opacity-50" : "",
  );
}

export interface FieldFrameProps {
  label?: React.ReactNode;
  description?: React.ReactNode;
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  required?: boolean;
  size?: SbSize;
  /** id of the control the label names (for <label htmlFor>). */
  htmlFor?: string;
  labelId?: string;
  helperId?: string;
  fullWidth?: boolean;
  /** Render as a fieldset with a legend (for groups of controls). */
  group?: boolean;
  className?: string;
  classNames?: { base?: string; label?: string; helper?: string };
  styles?: {
    base?: React.CSSProperties;
    label?: React.CSSProperties;
    helper?: React.CSSProperties;
  };
  children: React.ReactNode;
}

/** Label above, helper or error text below. */
export function FieldFrame({
  label,
  description,
  errorMessage,
  invalid = false,
  required = false,
  size = "md",
  htmlFor,
  labelId,
  helperId,
  fullWidth = true,
  group = false,
  className,
  classNames,
  styles,
  children,
}: FieldFrameProps) {
  const Root = group ? "fieldset" : "div";
  const labelCls = merge(
    cx(
      "mb-1.5 block font-medium",
      labelSize[size],
      invalid ? "text-danger-600" : "text-default-700",
    ),
    classNames?.label,
  );
  const showError = invalid && errorMessage != null && errorMessage !== "";
  const helper = showError ? errorMessage : description;
  return (
    <Root
      className={merge(
        cx("sb", group && "m-0 min-w-0 border-0 p-0", fullWidth ? "w-full" : "inline-block"),
        className,
        classNames?.base,
      )}
      style={styles?.base}
    >
      {label != null &&
        (group ? (
          <legend id={labelId} className={cx(labelCls, "p-0")} style={styles?.label}>
            {label}
            {required && <Star />}
          </legend>
        ) : htmlFor ? (
          <label id={labelId} htmlFor={htmlFor} className={labelCls} style={styles?.label}>
            {label}
            {required && <Star />}
          </label>
        ) : (
          <span id={labelId} className={labelCls} style={styles?.label}>
            {label}
            {required && <Star />}
          </span>
        ))}
      {children}
      {helper != null && helper !== "" && (
        <div
          id={helperId}
          className={merge(
            cx(helperSize[size], showError ? "text-danger-600" : "text-default-500"),
            classNames?.helper,
          )}
          style={styles?.helper}
        >
          {helper}
        </div>
      )}
    </Root>
  );
}

const Star = () => (
  <span aria-hidden className="ms-1 text-danger-500">
    *
  </span>
);
