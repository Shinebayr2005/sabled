import "../../styles/base.css";
import "../../styles/chart.css";
import "./styles.css";
import React, { forwardRef, useId, useState } from "react";
import { cx } from "../../utils/cx";
import { resolveColor, type ChartColor } from "../../utils/chart";

export interface SparklineProps extends Omit<
  React.SVGAttributes<SVGSVGElement>,
  "color" | "values" | "format"
> {
  data: number[];
  /** Px. Default 120 × 32. */
  width?: number;
  height?: number;
  /** Series slot 1-8 or a CSS colour. Default slot 1. */
  color?: ChartColor;
  /** Fill under the line. Default true. */
  area?: boolean;
  /** Dot on the last value. Default true. */
  showLast?: boolean;
  /** Show the value under the pointer. Default true. */
  interactive?: boolean;
  /** Names the trend for screen readers, e.g. "Revenue, last 12 weeks". Required. */
  "aria-label": string;
  /** Format values in the summary and tooltip. */
  format?: (v: number) => string;
}

/** A tiny line chart for a trend inside text, tables or stat cards. */
const Sparkline = forwardRef<SVGSVGElement, SparklineProps>(
  (
    {
      data,
      width = 120,
      height = 32,
      color,
      area = true,
      showLast = true,
      interactive = true,
      format = (v) => v.toLocaleString(),
      className,
      "aria-label": label,
      ...props
    },
    ref,
  ) => {
    const id = useId();
    const [hover, setHover] = useState<number | null>(null);
    const c = resolveColor(color, 0);
    const n = data.length;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const pad = 3;
    const x = (i: number) => (n < 2 ? width / 2 : pad + (i / (n - 1)) * (width - pad * 2));
    const y = (v: number) =>
      max === min ? height / 2 : pad + (1 - (v - min) / (max - min)) * (height - pad * 2);
    const line = data
      .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
      .join("");
    const summary = n
      ? `${label}. ${n} values from ${format(data[0])} to ${format(data[n - 1])}, low ${format(min)}, high ${format(max)}.`
      : `${label}. No data.`;
    const h = hover ?? (showLast ? n - 1 : null);
    return (
      <svg
        ref={ref}
        role="img"
        aria-label={summary}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className={cx("sb sb-chart inline-block overflow-visible align-middle", className)}
        onPointerMove={
          interactive && n
            ? (e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const px = ((e.clientX - r.left) / r.width) * width;
                setHover(
                  Math.max(
                    0,
                    Math.min(n - 1, Math.round(((px - pad) / (width - pad * 2)) * (n - 1))),
                  ),
                );
              }
            : undefined
        }
        onPointerLeave={() => setHover(null)}
        {...props}
      >
        {area && n > 1 && (
          <>
            <defs>
              <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={c} stopOpacity="0.25" />
                <stop offset="1" stopColor={c} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${line}L${x(n - 1)},${height}L${x(0)},${height}Z`} fill={`url(#${id})`} />
          </>
        )}
        <path
          d={line}
          fill="none"
          stroke={c}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {h !== null && n > 0 && (
          <g>
            {hover !== null && (
              <line
                x1={x(h)}
                x2={x(h)}
                y1={0}
                y2={height}
                className="stroke-default-300"
                strokeWidth="1"
              />
            )}
            <circle
              cx={x(h)}
              cy={y(data[h])}
              r="3.5"
              fill={c}
              className="stroke-background"
              strokeWidth="2"
            />
            {hover !== null && (
              <text
                x={Math.min(Math.max(x(h), 16), width - 16)}
                y={-6}
                textAnchor="middle"
                className="fill-foreground text-[10px] font-semibold tabular-nums"
              >
                {format(data[h])}
              </text>
            )}
          </g>
        )}
      </svg>
    );
  },
);
Sparkline.displayName = "Sparkline";
export default Sparkline;
