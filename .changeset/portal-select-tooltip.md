---
"sabled": patch
---

Select and Tooltip: the dropdown list and the tooltip are now rendered in a portal on `document.body` and positioned against their trigger (following scroll and resize), so they are no longer cut off inside cards, tables, modals or any `overflow: hidden` container. Tooltip also sets `aria-describedby` on the child element itself (the element that receives focus), so screen readers announce it.
