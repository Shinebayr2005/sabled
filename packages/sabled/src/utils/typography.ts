/** Text colour, size and weight classes shared by Text, Heading, Link and friends. */
import type { SbColor } from "./props";

export type TextColor = SbColor | "foreground" | "muted" | "inherit";
export type TextSize = "xs" | "sm" | "md" | "lg" | "xl";
export type TextWeight = "normal" | "medium" | "semibold" | "bold";

export const textColor: Record<TextColor, string> = {
  inherit: "",
  foreground: "text-foreground",
  muted: "text-default-500",
  default: "text-default-700",
  primary: "text-primary-700",
  secondary: "text-secondary-700",
  success: "text-success-700",
  warning: "text-warning-700",
  danger: "text-danger-700",
};

export const textSize: Record<TextSize, string> = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
  xl: "text-xl",
};

export const textWeight: Record<TextWeight, string> = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
};

export const textAlign = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
  justify: "text-justify",
} as const;
export type TextAlign = keyof typeof textAlign;

/** Inline styles that clamp text to `lines` lines with an ellipsis. */
export const clampStyle = (lines?: number) =>
  lines && lines > 0
    ? {
        display: "-webkit-box",
        WebkitBoxOrient: "vertical" as const,
        WebkitLineClamp: lines,
        overflow: "hidden",
      }
    : undefined;
