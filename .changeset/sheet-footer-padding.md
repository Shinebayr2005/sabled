---
"sabled": patch
---

Fix the Sheet footer's bottom padding: it no longer sets the bottom twice, so the safe-area inset always applies regardless of the host app's CSS order.
