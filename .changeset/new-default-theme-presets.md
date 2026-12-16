---
"sabled": patch
---

A new default theme and three built-in presets.

- The default theme now uses sabled's brand indigo (`#4f46e5`) as primary with a pink secondary (`#db2777`). Success, warning, danger and info move to crisper hues (`#16a34a`, `#f59e0b`, `#dc2626`, `#0891b2`), and every fill keeps its text at WCAG AA. Shadows are softer, two-layer elevations. Radius stays `md`. To keep the old colours, set them with `setTheme({ primary: "#006fee", secondary: "#9353d3", ... })` or the matching `--color-*` variables.
- `setTheme({ preset: "rose" | "emerald" | "mono" })` picks a ready-made theme in one line. Each preset sets primary, secondary, their foregrounds and a radius, with separate light and dark values written as CSS `light-dark()`, so a dark subtree gets the dark fills from its own `color-scheme` (2024+ browsers). Options passed next to a preset override it, and `themeVariables` expands presets for SSR and static CSS.
- Intentional additions to the frozen 0.9.18 API: `ThemeOptions.preset` and the `ThemePreset` type.
- A selected primary or secondary Switch now draws its thumb in that colour's foreground (white in the default theme), so the thumb stays visible when a theme makes the fill light, as the mono preset does in dark mode.
- The Theming docs page shows the presets in light and dark side by side and switches them live.
- Shadow fallbacks are now written on one line, which drops whitespace the minifier kept inside `var()`. The full CJS bundle budget rises by 0.2 kB for the preset data.
