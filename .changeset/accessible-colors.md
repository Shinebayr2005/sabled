---
"sabled": minor
---

Readable default colors (WCAG AA): `success` and `info` solid fills now use black text (white on the default green/cyan was about 2.2:1), and the default `danger` is `#e11d48` (white text 4.7:1, was 4.1:1 on `#f31260`). The Select placeholder is darker on the filled variant. Override `--color-*-foreground` or use `setTheme({ foreground })` to keep the old look.
