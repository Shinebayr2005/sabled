---
"sabled": minor
---

Tree-shakeable build. The ESM build (`exports.import`, `module`) now has one file per module and each component injects only its own CSS, plus a small shared base stylesheet once: `import { Button } from "sabled"` ships about 4.9 kB (brotli) instead of the whole library (about 20 kB before). `require("sabled")` still gets a single CommonJS bundle. Every module carries `"use client"`. Generated `.d.ts` files no longer contain CSS imports (which broke TypeScript with `noUncheckedSideEffectImports`). Styles target browsers with `color-mix()` and `@property` support (2023+).
