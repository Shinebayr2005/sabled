---
"sabled": patch
---

Server rendering: new optional `sabled/styles.css` with every stylesheet in one file. Import it once (e.g. in Next.js `app/layout.tsx`) to have styles in the server HTML without a flash of unstyled content; the runtime injector detects it and stands down, so nothing is added twice. Without it, nothing changes.
