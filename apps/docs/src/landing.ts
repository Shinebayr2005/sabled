import { pages } from "./nav";
export const componentPages = pages.filter((p) => p.path.startsWith("/components/"));
export const primaryCta =
  "inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-canvas transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0";
