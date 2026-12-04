---
"sabled": minor
---

`confirm()` now returns `Promise<boolean>` (true = confirmed, false = cancelled/Escape/closed). `onConfirm` may return a promise: the confirm button shows a spinner (Cancel is disabled) until it settles, and a rejection keeps the dialog open. New `afterClose` prop on `<Confirm>`.
