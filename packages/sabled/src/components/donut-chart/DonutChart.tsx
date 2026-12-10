import "../../styles/base.css";
import "../../styles/chart.css";
import "./styles.css";
import React, { forwardRef, useState } from "react";
import { cx } from "../../utils/cx";
import { ChartTable, resolveColor, type ChartColor } from "../../utils/chart";

export interface DonutSlice {
  name: string;
  value: number;
  color?: ChartColor;
}

export interface DonutChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
  data: DonutSlice[];
  /** Diameter in px. Default 160. */
  size?: number;
  /** Ring width in px. Default size / 7. */
  thickness?: number;
  /** Centre text. Default the total, or the hovered slice. */
  label?: React.ReactNode;
  /** Small text under the centre value. Default "Total". */
  sublabel?: React.ReactNode;
  /** Legend position. Default "right". */
  legend?: "right" | "bottom" | "none";
  format?: (v: number) => string;
  /** Names the chart (also the table caption). Required. */
  "aria-label": string;
  /** "pie" fills the centre. */
  variant?: "donut" | "pie";
}

/** Parts of a whole as a ring, with a legend, centre total, hover detail and a screen-reader table. Up to 8 slices; fold the rest into "Other". */
const DonutChart = forwardRef<HTMLDivElement, DonutChartProps>(
  (
    {
      data,
      size = 160,
      thickness,
      label,
      sublabel = "Total",
      legend = "right",
      format = (v) => v.toLocaleString(),
      "aria-label": ariaLabel,
      variant = "donut",
      className,
      ...props
    },
    ref,
  ) => {
    const [active, setActive] = useState<number | null>(null);
    const total = data.reduce((s, d) => s + Math.max(0, d.value), 0);
    const t = variant === "pie" ? size / 2 : (thickness ?? Math.round(size / 7));
    const r = (size - t) / 2;
    const c = 2 * Math.PI * r;
    const gap = data.filter((d) => d.value > 0).length > 1 ? 2 : 0; // 2px surface gap between slices
    let acc = 0;
    const pct = (v: number) => (total ? `${Math.round((v / total) * 1000) / 10}%` : "0%");
    const a = active !== null ? data[active] : null;
    return (
      <div
        ref={ref}
        className={cx(
          "sb sb-chart inline-flex items-center gap-6",
          legend === "bottom" && "flex-col",
          className,
        )}
        {...props}
      >
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90"
            aria-hidden
          >
            {total === 0 && (
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                strokeWidth={t}
                className="stroke-default-200"
              />
            )}
            {data.map((d, i) => {
              const len = (Math.max(0, d.value) / (total || 1)) * c;
              const seg = Math.max(0, len - gap);
              const el = (
                <circle
                  key={d.name}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  strokeWidth={active === i ? t + 4 : t}
                  stroke={resolveColor(d.color, i)}
                  strokeDasharray={`${seg} ${c - seg}`}
                  strokeDashoffset={-(acc + gap / 2)}
                  opacity={active !== null && active !== i ? 0.45 : 1}
                  className="cursor-pointer transition-[opacity,stroke-width] duration-150"
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                />
              );
              acc += len;
              return el;
            })}
          </svg>
          {variant === "donut" && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
            >
              <span className="text-xl font-semibold text-foreground tabular-nums">
                {a ? format(a.value) : (label ?? format(total))}
              </span>
              <span className="max-w-[70%] truncate text-xs text-default-600">
                {a ? `${a.name} · ${pct(a.value)}` : sublabel}
              </span>
            </div>
          )}
        </div>
        {legend !== "none" && (
          <ul
            aria-hidden
            className={cx(
              "m-0 flex list-none gap-x-4 gap-y-1.5 p-0 text-sm",
              legend === "bottom" ? "flex-wrap justify-center" : "flex-col",
            )}
          >
            {data.map((d, i) => (
              <li
                key={d.name}
                className={cx(
                  "flex items-center gap-2 transition-opacity",
                  active !== null && active !== i && "opacity-50",
                )}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
              >
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: resolveColor(d.color, i) }}
                />
                <span className="text-default-700">{d.name}</span>
                <span className="ms-auto ps-3 font-medium text-foreground tabular-nums">
                  {format(d.value)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <ChartTable
          caption={ariaLabel}
          head={["Name", "Value", "Share"]}
          rows={data.map((d) => [d.name, format(d.value), pct(d.value)])}
        />
      </div>
    );
  },
);
DonutChart.displayName = "DonutChart";
export default DonutChart;
