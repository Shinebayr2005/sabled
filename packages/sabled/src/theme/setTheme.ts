/**
 * Runtime theming without a Provider.
 *
 *   setTheme({ primary: "#3cd763", radius: "lg", mode: "dark" });
 *
 * It only writes CSS variables (and the `dark` class) on <html>, or on the
 * element you pass as `target` to theme just one subtree. Every 50–900 shade
 * is derived from the base colour by the stylesheet, so one value per colour
 * is enough.
 */

export type ThemeColor = "primary" | "secondary" | "success" | "warning" | "danger" | "info";
export type ThemeRadius = "none" | "sm" | "md" | "lg";
export type ThemeMode = "light" | "dark";

export type ThemeDensity = "compact" | "regular" | "comfortable";

export interface ThemeOptions extends Partial<Record<ThemeColor, string>> {
  /** Text colour on solid fills of each colour, e.g. { warning: "#000" }. */
  foreground?: Partial<Record<ThemeColor, string>>;
  /** Corner roundness of every component. */
  radius?: ThemeRadius;
  /** Font for components; any CSS font-family value. */
  fontFamily?: string;
  /** Base spacing unit, e.g. "0.25rem". */
  spacing?: string;
  /** Base type size for the component scale. */
  fontSize?: string;
  /** CSS box-shadow for standard elevations. */
  shadow?: string;
  /** Border width for outlined components. */
  borderWidth?: string;
  /** Multiplier applied to the spacing unit. */
  density?: ThemeDensity;
  /** Switch light/dark (toggles the `dark` / `light` class). */
  mode?: ThemeMode;
  /** Element to theme. Defaults to <html> (the whole page). */
  target?: HTMLElement;
}

const COLORS: ThemeColor[] = ["primary", "secondary", "success", "warning", "danger", "info"];

/** Tailwind radius scale for each preset (rounded-sm … rounded-xl read these). */
const RADII: Record<ThemeRadius, Record<string, string>> = {
  none: { xs: "0px", sm: "0px", md: "0px", lg: "0px", xl: "0px", "2xl": "0px" },
  sm: {
    xs: "0.0625rem",
    sm: "0.125rem",
    md: "0.25rem",
    lg: "0.375rem",
    xl: "0.5rem",
    "2xl": "0.75rem",
  },
  md: { xs: "0.125rem", sm: "0.25rem", md: "0.375rem", lg: "0.5rem", xl: "0.75rem", "2xl": "1rem" },
  lg: { xs: "0.25rem", sm: "0.375rem", md: "0.5rem", lg: "0.75rem", xl: "1rem", "2xl": "1.25rem" },
};

const tokens = {
  fontFamily: "--sb-font-family",
  fontSize: "--sb-font-size",
  spacing: "--sb-spacing",
  shadow: "--sb-shadow",
  borderWidth: "--sb-border-width",
} as const;
const density = { compact: "0.875", regular: "1", comfortable: "1.125" };

/** Every variable setTheme may write, so resetTheme can remove them. */
const THEME_VARS = [
  ...COLORS.flatMap((c) => [`--color-${c}`, `--color-${c}-foreground`]),
  ...Object.keys(RADII.md).map((k) => `--radius-${k}`),
  ...Object.values(tokens),
  "--sb-density",
];

const rootOf = (target?: HTMLElement) =>
  target ?? (typeof document !== "undefined" ? document.documentElement : undefined);

/** Create CSS custom properties for SSR, static stylesheets or inline themes. */
export function themeVariables(options: Omit<ThemeOptions, "target">): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const color of COLORS) {
    const value = options[color];
    if (value) vars[`--color-${color}`] = value;
    const fg = options.foreground?.[color];
    if (fg) vars[`--color-${color}-foreground`] = fg;
  }

  if (options.radius) {
    for (const [k, v] of Object.entries(RADII[options.radius])) {
      vars[`--radius-${k}`] = v;
    }
  }

  for (const key of Object.keys(tokens) as (keyof typeof tokens)[]) {
    const value = options[key];
    // Tailwind composes several shadows. A literal "none" cannot be one item in that list.
    if (value) vars[tokens[key]] = key === "shadow" && value === "none" ? "0 0 transparent" : value;
  }
  if (options.density) vars["--sb-density"] = density[options.density];
  return vars;
}

export function setTheme(options: ThemeOptions): void {
  const el = rootOf(options.target);
  if (!el) return;
  for (const [name, value] of Object.entries(themeVariables(options)))
    el.style.setProperty(name, value);

  if (options.mode) {
    el.classList.toggle("dark", options.mode === "dark");
    el.classList.toggle("light", options.mode === "light");
  }
}

/** Undo everything setTheme wrote on `target` (default <html>). */
export function resetTheme(target?: HTMLElement): void {
  const el = rootOf(target);
  if (!el) return;
  for (const name of THEME_VARS) el.style.removeProperty(name);
  el.classList.remove("dark", "light");
}
