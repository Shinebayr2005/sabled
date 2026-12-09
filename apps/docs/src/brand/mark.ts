// The sabled mark: a sable's face built from the library's own shapes
// (circle ears, switch-thumb eyes, a soft muzzle). One source for the
// header logo, the favicon, the app icons and the social image, so they
// never drift apart. Plain TS (types only), so Node can run it as is from
// scripts/gen-brand.mjs.

export interface MarkColors {
  /** fur: head and ears */
  ink: string;
  /** inner ears and pupils */
  accent: string;
  /** muzzle */
  soft: string;
  /** eye whites and highlights: the background colour */
  paper: string;
}

/** Drawn on a 120 × 120 grid. */
export const MARK_VIEWBOX = "0 0 120 120";

export const LIGHT: MarkColors = {
  ink: "#18181b",
  accent: "#4f46e5",
  soft: "#c7d2fe",
  paper: "#ffffff",
};

export const DARK: MarkColors = {
  ink: "#f4f4f5",
  accent: "#8b8cf8",
  soft: "#3730a3",
  paper: "#0b0b0d",
};

/** The mark's shapes, as SVG markup without the outer <svg>. */
export function markShapes(
  { ink, accent, soft, paper }: MarkColors,
  { sleeping = false }: { sleeping?: boolean } = {},
): string {
  const eyes = sleeping
    ? // closed: two gentle arcs
      `<path d="M39 56Q46 61 53 56M67 56Q74 61 81 56" fill="none" stroke="${paper}" stroke-width="3.2" stroke-linecap="round"/>`
    : // open: switch thumbs with a pupil and a catch-light
      [
        `<rect x="38" y="51" width="16" height="9" rx="4.5" fill="${paper}"/>`,
        `<rect x="66" y="51" width="16" height="9" rx="4.5" fill="${paper}"/>`,
        `<circle cx="48.5" cy="55.5" r="3" fill="${accent}"/>`,
        `<circle cx="76.5" cy="55.5" r="3" fill="${accent}"/>`,
        `<circle cx="49.6" cy="54.3" r="1" fill="${paper}"/>`,
        `<circle cx="77.6" cy="54.3" r="1" fill="${paper}"/>`,
      ].join("");
  return [
    // ears
    `<circle cx="33" cy="35" r="14" fill="${ink}"/>`,
    `<circle cx="87" cy="35" r="14" fill="${ink}"/>`,
    `<circle cx="33" cy="35" r="6.5" fill="${accent}"/>`,
    `<circle cx="87" cy="35" r="6.5" fill="${accent}"/>`,
    // head and muzzle
    `<path d="M22 47Q60 22 98 47Q99 77 60 104Q21 77 22 47Z" fill="${ink}"/>`,
    `<path d="M41 70Q60 62 79 70Q75 90 60 99Q45 90 41 70Z" fill="${soft}"/>`,
    // eyes (grouped, so the site can make them blink)
    `<g class="mark-eyes">${eyes}</g>`,
    // nose
    `<path d="M55 82Q60 79 65 82Q62 88 60 88Q58 88 55 82Z" fill="${ink}"/>`,
  ].join("");
}

/** A standalone SVG file of the mark. */
export function markSvg(colors: MarkColors, size?: number): string {
  const dims = size ? ` width="${size}" height="${size}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_VIEWBOX}"${dims}>${markShapes(colors)}</svg>`;
}
