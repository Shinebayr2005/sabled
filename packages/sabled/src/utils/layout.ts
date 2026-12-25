/** Spacing and responsive helpers shared by the layout components. */
import type React from "react";

export type SpaceToken = "none" | "xs" | "sm" | "md" | "lg" | "xl";
/** A token, a number of pixels, or any CSS length. */
export type Space = SpaceToken | number | string;

const TOKENS: Record<SpaceToken, string> = {
  none: "0",
  xs: "0.25rem",
  sm: "0.5rem",
  md: "1rem",
  lg: "1.5rem",
  xl: "2rem",
};

/** Resolve a `Space` to a CSS length. */
export const space = (v: Space | undefined): string | undefined =>
  v === undefined ? undefined : typeof v === "number" ? `${v}px` : (TOKENS[v as SpaceToken] ?? v);

export const BREAKPOINTS = ["base", "sm", "md", "lg", "xl"] as const;
export type Breakpoint = (typeof BREAKPOINTS)[number];
/** One value, or one per breakpoint (`{ base: 1, md: 3 }`); larger screens inherit from smaller. */
export type Responsive<T> = T | Partial<Record<Breakpoint, T>>;

/**
 * Write a responsive value as custom properties (`--sb-cols-base`, `--sb-cols-md`, ...).
 * The component's stylesheet picks the right one per breakpoint.
 */
export function responsiveVars<T>(
  name: string,
  value: Responsive<T> | undefined,
  format: (v: T) => string = String,
): React.CSSProperties {
  if (value === undefined) return {};
  const out: Record<string, string> = {};
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    for (const bp of BREAKPOINTS) {
      const v = (value as Partial<Record<Breakpoint, T>>)[bp];
      if (v !== undefined) out[`--sb-${name}-${bp}`] = format(v);
    }
  } else out[`--sb-${name}-base`] = format(value as T);
  return out as React.CSSProperties;
}

export type FlexAlign = "start" | "center" | "end" | "stretch" | "baseline";
export type FlexJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

const ALIGN: Record<FlexAlign, string> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
  baseline: "baseline",
};
const JUSTIFY: Record<FlexJustify, string> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  between: "space-between",
  around: "space-around",
  evenly: "space-evenly",
};
/**
 * gap / rowGap / columnGap as the one `gap` shorthand: React warns, and can lose a
 * gap, when a rerender mixes the shorthand with the two longhands.
 */
export const gapStyle = (gap?: Space, rowGap?: Space, columnGap?: Space): React.CSSProperties => {
  const row = space(rowGap ?? gap);
  const column = space(columnGap ?? gap);
  if (row === undefined && column === undefined) return {};
  return { gap: row === column ? row : `${row ?? "normal"} ${column ?? "normal"}` };
};

export const alignValue = (a?: FlexAlign) => (a ? ALIGN[a] : undefined);
export const justifyValue = (j?: FlexJustify) => (j ? JUSTIFY[j] : undefined);
