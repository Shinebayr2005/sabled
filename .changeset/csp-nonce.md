---
"sabled": patch
---

Works under a strict Content-Security-Policy: injected style sheets take the nonce of `<meta property="csp-nonce">` (what Vite's `html.cspNonce` writes). Without a nonce, import `sabled/styles.css`. SECURITY.md describes how to report a vulnerability.
