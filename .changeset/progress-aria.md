---
"sabled": patch
---

Progress is now announced as a progressbar: it exposes its range, current value and `valueLabel`, takes its name from an `aria-label` you pass, then `label`, then "Progress" (as CircularProgress does), drops the value while indeterminate and marks itself busy. Before, screen readers saw only a plain `div`.
