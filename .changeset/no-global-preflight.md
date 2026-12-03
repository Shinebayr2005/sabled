---
"sabled": minor
---

Styles no longer reset your page. The injected stylesheet used to include Tailwind's global preflight, which restyled the host app (heading sizes, list bullets, link underlines, body margin, native buttons and inputs). It now resets only sabled's own elements (marked with an `sb` class). Components use a system font stack by default; set `--sb-font-family` to change it.
