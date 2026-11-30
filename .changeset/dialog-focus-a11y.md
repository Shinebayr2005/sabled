---
"sabled": patch
---

Modal and confirm(): keyboard and screen-reader support. Focus moves into the dialog when it opens (Cancel for `type: "danger"` confirms), Tab stays inside it, and focus returns to the opener on close. The confirm dialog now has `role="dialog"`, `aria-modal`, a label and description, and an accessible close button.
