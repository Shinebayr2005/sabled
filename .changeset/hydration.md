---
"sabled": patch
---

Server-rendered pages now hydrate without mismatches. A Tooltip, CommandPalette or other portal panel that starts open (`defaultOpen`) used to make React discard the server HTML and render the whole tree again; it now opens in the commit after hydration. RadarChart rounds its points so Node and the browser agree on the last digit. Countdown, Statistic values and RelativeTime, whose server time, time zone or locale can differ from the browser's, no longer log hydration warnings. `npm run check:hydration` hydrates all 182 docs examples from server HTML on React 19 and 18 in CI.
