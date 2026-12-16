---
"sabled": patch
---

Progress is now announced as a progressbar: it exposes its range, current value, `valueLabel` and `label` (or an `aria-label` you pass), drops the value while indeterminate and marks itself busy. Before, screen readers saw only a plain `div`.
