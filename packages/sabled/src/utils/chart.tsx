import React from "react";

/** The colour for series `i` (0-based), as a CSS value. Wraps after 8: fold extras into "Other". */
export const seriesColor = (i: number) => `var(--sb-series-${(i % 8) + 1})`;

/** A colour prop: a series slot (1-8), or any CSS colour. */
export type ChartColor = number | string;
export const resolveColor = (c: ChartColor | undefined, i: number) =>
  c === undefined ? seriesColor(i) : typeof c === "number" ? seriesColor(c - 1) : c;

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
          {head.map((h) => (
            <th key={h} scope="col">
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
