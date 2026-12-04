---
"sabled": patch
---

Imperative APIs share one React root: `message()` and `confirm()` used to create a separate React root per message/dialog; they now render as portals from a single host. Page scroll locking is shared by Modal and confirm (nested overlays unlock only when the last one closes) and compensates for the scrollbar width, so the page no longer jumps sideways when a dialog opens.
