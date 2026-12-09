import { MARK_VIEWBOX, markShapes } from "./mark";

// Colours follow the docs theme through its CSS variables.
const THEMED = {
  ink: "var(--d-ink)",
  accent: "var(--d-accent)",
  soft: "var(--d-mark-soft)",
  paper: "var(--d-canvas)",
};
const AWAKE = markShapes(THEMED);
const ASLEEP = markShapes(THEMED, { sleeping: true });

/** The sabled mark (decorative: pair it with visible text or a label). */
export const SabledMark = ({
  className = "",
  sleeping = false,
}: {
  className?: string;
  sleeping?: boolean;
}) => (
  <svg
    viewBox={MARK_VIEWBOX}
    aria-hidden="true"
    className={`sabled-mark ${className}`}
    // static markup from mark.ts, the one source of the logo's shapes
    dangerouslySetInnerHTML={{ __html: sleeping ? ASLEEP : AWAKE }}
  />
);
