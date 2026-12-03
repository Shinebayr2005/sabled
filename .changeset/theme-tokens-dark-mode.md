---
"sabled": minor
---

Theme tokens and dark mode. New semantic color tokens (HeroUI-style): `primary`, `secondary`, `success`, `warning`, `danger`, `info` with `-foreground` and `-50`…`-900` shades derived from the base color (override `--color-primary` and every shade follows), plus `default-50`…`-900`, `background`, `foreground`, `content1`…`content4` and `divider`. All components use them. Dark mode is opt-in: add `class="dark"` or `data-theme="dark"` to `<html>` or any ancestor. Solid success/warning/danger fills now use the token base colors, so they follow your theme.
