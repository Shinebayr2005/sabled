import React, { useEffect, useState } from "react";

/** The colour for series `i` (0-based), as a CSS value. Wraps after 8: fold extras into "Other". */
export const seriesColor = (i: number) => `var(--sb-series-${(i % 8) + 1})`;

/** A colour prop: a series slot (1-8), a theme colour ("primary", "success"…) or any CSS colour. */
export type ChartColor = number | string;
const themeColor = /^(primary|secondary|success|warning|danger|default)$/;
const themeHue = (name: string) =>
  name === "default" ? "var(--color-default-500)" : `var(--color-${name})`;
export const resolveColor = (c: ChartColor | undefined, i: number) =>
  c === undefined
    ? seriesColor(i)
    : typeof c === "number"
      ? seriesColor(c - 1)
      : themeColor.test(c)
        ? themeHue(c)
        : c;

/**
 * Where a chart's colours come from:
 * - "categorical" (default): 8 hues checked for colour-blind separation.
 * - a theme colour ("primary", "success"…): shades of that one hue, darkest first.
 * - an array of CSS colours: your own order.
 */
export type ChartPalette =
  "categorical" | "primary" | "secondary" | "success" | "warning" | "danger" | "default" | string[];

/** Colour `i` of `n` from a palette. */
export function paletteColor(palette: ChartPalette = "categorical", i: number, n = 8): string {
  if (Array.isArray(palette)) return palette.length ? palette[i % palette.length] : seriesColor(i);
  if (palette === "categorical") return seriesColor(i);
  const hue = themeHue(palette);
  // 100% for the first slice down to 45% for the last, as tints toward white:
  // they stay visible on light and on dark surfaces alike
  const pct = n <= 1 ? 100 : Math.round(100 - (i / (n - 1)) * 55);
  return pct >= 100 ? hue : `color-mix(in oklab, ${hue} ${pct}%, white)`;
}

/**
 * False on the first paint, true one frame later: lets a chart draw itself in
 * with a CSS transition. True at once when the user prefers less motion.
 */
export function useDrawIn(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const r = requestAnimationFrame(() => setOn(true));
      return () => cancelAnimationFrame(r);
    }
    let r2 = 0;
    const r = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setOn(true));
    });
    return () => {
      cancelAnimationFrame(r);
      cancelAnimationFrame(r2);
    };
  }, []);
  return on;
}

/** Screen-reader table of the data behind a chart. */
export function ChartTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: string[];
  rows: (string | number)[][];
}) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {head.map((h, j) => (
            <th key={j} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) =>
              j === 0 ? (
                <th key={j} scope="row">
                  {c}
                </th>
              ) : (
                <td key={j}>{c}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
