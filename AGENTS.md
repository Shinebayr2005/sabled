# Sabled UI motion

Every interactive element should respond with subtle, consistent motion. Check hover, focus, press, selection, opening, closing and layout changes on desktop and touch screens. Keep focus indicators immediate.

Reuse existing motion primitives. Floating panels use usePresence and styles/float.css with sb-float and the correct data-side. Keep exits visible but noninteractive. Prefer opacity and transform, short durations and no added dependencies. Respect prefers-reduced-motion and verify rapid reversal, keyboard dismissal and reduced motion in browser tests.
