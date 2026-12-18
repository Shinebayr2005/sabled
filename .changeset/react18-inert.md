---
"sabled": patch
---

On React 18, closing popovers, dropdowns, menus, selects, date pickers and messages now become inert while they fade out, as they already did on React 19: React 18 dropped `inert={true}` with a warning, so a closing panel could still take a click or focus. `message()` with a `key` no longer warns about a spread `key` on React 18. The unit suite now runs on React 18.3 in CI as well as React 19.
