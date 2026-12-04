---
"sabled": patch
---

Accessibility and stability fixes: clickable `Avatar` and pressable `Card` are now keyboard buttons (focusable, Enter/Space); Select options respond to Enter/Space when focused and the Select label is a plain element named via `aria-labelledby`; Radio no longer sets the unsupported `aria-invalid` on each radio (the group carries it); Modal/Confirm backdrop clicks use a separate backdrop element; Modal and Message no longer restart timers or animations on unrelated re-renders.
