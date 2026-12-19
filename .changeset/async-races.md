---
"sabled": patch
---

Async races. A `Form` whose `onSubmit` or `validate` promise rejects now unlocks for a retry without an unhandled rejection; a rejected `validate` never submits. `Combobox` keeps the same option highlighted when new results (a server search answer) reorder the list, so Enter picks what is highlighted. Tests cover double submit, repeated Enter, unmount during submit and validation, out-of-order validation and late search results.
