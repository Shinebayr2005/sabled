---
"sabled": patch
---

Every component now reads at APCA contrast in light and dark mode. The theme changes:

- Dark mode's darker shades (`-700`, `-800`, `-900`) sit closer to white, so soft and flat status text stays readable.
- Dark muted text (`default-500`) is `#babac1`.
- Success is `#15803d` and info is `#0e7490`, both with white text.

To keep the old hues, set `setTheme({ success: "#16a34a", info: "#0891b2" })`.
