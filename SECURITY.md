# Security policy

## Supported versions

Security fixes go to the latest published `0.9.x` release, and to `1.x` once it is out. Upgrade to the newest patch to get them.

## Reporting a vulnerability

Please do not open a public issue. Report it privately through GitHub's **Report a vulnerability** button on the repository's Security tab (private vulnerability reporting). Include the sabled version, the component, and the smallest code that shows the problem.

You will get an answer within 7 days. A confirmed issue gets a patch release and a GitHub security advisory that credits you, unless you ask not to be named.

## What sabled guarantees, and how it is checked

- **User text stays text.** No component renders strings as HTML: there is no `dangerouslySetInnerHTML` in the library. `test/xss-fuzz.test.tsx` passes script, event-handler, `javascript:` URL and style payloads through labels, options, table cells, tabs, tooltips, modals, chart labels, messages and notifications, in the browser and in server-rendered HTML.
- **Strict Content-Security-Policy.** sabled runs under `default-src 'none'; script-src 'self'; style-src 'self' 'nonce-…'`. Its injected style sheets take the nonce of `<meta property="csp-nonce" nonce="…">` (what Vite's `html.cspNonce` writes). Without a nonce, import `sabled/styles.css` or let your bundler extract the CSS. `e2e/csp.spec.ts` checks all three setups in Chromium, Firefox and WebKit with zero policy violations.
- **No runtime dependencies** besides React. CI fails on any high or critical `npm audit` advisory in the whole dependency tree.
- **Provenance.** Releases are published from CI with npm provenance, from the exact archive the release checks verified (`scripts/publish-archive.mjs`).
