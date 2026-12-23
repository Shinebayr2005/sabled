---
"sabled": patch
---

Keyboard focus is visible again on Tabs, Accordion, Pagination, ScrollArea, Code and Stepper, and on ColorPicker's hex field. Their outline was written but never drawn, because `outline-none` on the same element also switches off the outline's style in Tailwind 4. Slider's thumb now has the same solid ring in place of a faint glow, and an empty Tabs panel is no longer an invisible tab stop.
