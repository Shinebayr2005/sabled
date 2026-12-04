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

export interface ThemeOptions extends Partial<Record<ThemeColor, string>> {
  /** Text colour on solid fills of each colour, e.g. { warning: "#000" }. */
  foreground?: Partial<Record<ThemeColor, string>>;
  /** Corner roundness of every component. */
  radius?: ThemeRadius;
  /** Font for components; any CSS font-family value. */
  fontFamily?: string;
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

/** Every variable setTheme may write, so resetTheme can remove them. */
const THEME_VARS = [
  ...COLORS.flatMap((c) => [`--color-${c}`, `--color-${c}-foreground`]),
  ...Object.keys(RADII.md).map((k) => `--radius-${k}`),
  "--sb-font-family",
];

const rootOf = (target?: HTMLElement) =>
  target ?? (typeof document !== "undefined" ? document.documentElement : undefined);

export function setTheme(options: ThemeOptions): void {
  const el = rootOf(options.target);
  if (!el) return; // server rendering: nothing to do

  for (const color of COLORS) {
    const value = options[color];
    if (value) el.style.setProperty(`--color-${color}`, value);
    const fg = options.foreground?.[color];
    if (fg) el.style.setProperty(`--color-${color}-foreground`, fg);
  }

  if (options.radius) {
    for (const [k, v] of Object.entries(RADII[options.radius])) {
      el.style.setProperty(`--radius-${k}`, v);
    }
  }

  if (options.fontFamily) el.style.setProperty("--sb-font-family", options.fontFamily);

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
