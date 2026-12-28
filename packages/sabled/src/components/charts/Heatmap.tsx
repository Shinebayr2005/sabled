import { fraction } from "./shared";
import React from "react";
import { Frame, num, short, type ChartOptions } from "./frame";
import { resolveColor, type ChartColor } from "../../utils/chart";
import { t, useWords } from "../../utils/locale";
export interface HeatmapProps extends ChartOptions {
  columns: readonly string[];
  rows: readonly { name: string; values: readonly (number | null)[] }[];
  color?: ChartColor;
}
export function Heatmap(props: HeatmapProps) {
  useWords();
  const { columns, rows, color, format = num } = props;
  const n = columns.length;
  const width = 400 / n;
  const cells = rows.flatMap((row) =>
    columns.map((column, i) => ({ row: row.name, column, value: row.values[i] })),
  );
  let min = Infinity,
    max = -Infinity;
  for (const { value: v } of cells)
    if (v != null && Number.isFinite(v)) {
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
  const show = (v: number | null) => (v != null && Number.isFinite(v) ? format(v) : "-");
  return (
    <Frame
      shape="heatmap"
      options={props}
      columns={n}
      viewHeight={44 + rows.length * 42}
      head={[t("Row"), t("Column"), t("Value")]}
      rows={min === Infinity ? [] : cells.map((c) => [c.row, c.column, show(c.value)])}
    >
      {(active) => (
        <>
          {columns.map(
            (name, i) =>
              i % Math.ceil(48 / width) === 0 && (
                <text key={i} x={94 + (i + 0.5) * width} y="23" textAnchor="middle">
                  {short(name, 5)}
                </text>
              ),
          )}
          {rows.map((r, i) => (
            <text key={i} x={86} y={62 + i * 42} textAnchor="end">
              {short(r.name, 7)}
            </text>
          ))}
          {cells.map(({ value: v }, i) => {
            const valid = v != null && Number.isFinite(v);
            const intensity = valid ? (max === min ? 0.7 : fraction(v, min, max)) : 0;
            return (
              <g
                data-point={i}
                key={i}
                transform={
                  "translate(" + (94 + (i % n) * width) + " " + (36 + Math.floor(i / n) * 42) + ")"
                }
              >
                <rect
                  width={Math.max(0.1, width - 3)}
                  height="38"
                  rx="5"
                  fill={valid ? resolveColor(color, 0) : "currentColor"}
                  fillOpacity={valid ? 0.12 + 0.88 * intensity : 0.06}
                  stroke={active === i ? "currentColor" : "none"}
                  strokeWidth="2"
                />
                {width >= 40 && (
                  <text
                    x={width / 2 - 1}
                    y="25"
                    textAnchor="middle"
                    stroke="var(--color-background)"
                    strokeWidth="3"
                    paintOrder="stroke"
                  >
                    {short(show(v), Math.floor(width / 10))}
                  </text>
                )}
              </g>
            );
          })}
        </>
      )}
    </Frame>
  );
}
