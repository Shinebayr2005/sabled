import "../../styles/base.css";
import "../../styles/chart.css";
import "./styles.css";
import React, { forwardRef, useId, useState } from "react";
import { cx } from "../../utils/cx";
import { resolveColor, useDrawIn, type ChartColor } from "../../utils/chart";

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
  /** "area" (line with a soft fill, default), "line", or "bar" (one bar per value). */
  variant?: "area" | "line" | "bar";
  /** "smooth" bends through the points without overshooting. Default "linear". */
  curve?: "linear" | "smooth";
  /** @deprecated Use `variant="line"` for no fill. */
  area?: boolean;
  /** Draw the line in on mount. Default true. */
  animate?: boolean;
  /** Dot on the last value. Default true. */
  showLast?: boolean;
  /** Show the value under the pointer. Default true. */
  interactive?: boolean;
  /** Names the trend for screen readers, e.g. "Revenue, last 12 weeks". Required. */
  "aria-label": string;
  /** Format values in the summary and tooltip. */
  format?: (v: number) => string;
}

/** Monotone cubic path (no overshoot past the data), Fritsch–Carlson. */
function monotone(p: readonly (readonly [number, number])[]): string {
  const n = p.length;
  const d: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0] || 1));
  m.push(d[0]);
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const h = a * a + b * b;
    if (h > 9) {
      const t = 3 / Math.sqrt(h);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  let out = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = (p[i + 1][0] - p[i][0]) / 3;
    out += `C${(p[i][0] + dx).toFixed(1)},${(p[i][1] + m[i] * dx).toFixed(1)} ${(p[i + 1][0] - dx).toFixed(1)},${(p[i + 1][1] - m[i + 1] * dx).toFixed(1)} ${p[i + 1][0].toFixed(1)},${p[i + 1][1].toFixed(1)}`;
  }
  return out;
}

/** A tiny line chart for a trend inside text, tables or stat cards. */
const Sparkline = forwardRef<SVGSVGElement, SparklineProps>(
  (
    {
      data,
      width = 120,
      height = 32,
      color,
      variant: variantProp,
      curve = "linear",
      area,
      animate = true,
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
    const variant = variantProp ?? (area === false ? "line" : "area");
    const drawn = useDrawIn() || !animate;
    const [hover, setHover] = useState<number | null>(null);
    const c = resolveColor(color, 0);
    const n = data.length;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const pad = 3;
    const x = (i: number) => (n < 2 ? width / 2 : pad + (i / (n - 1)) * (width - pad * 2));
    const y = (v: number) =>
      max === min ? height / 2 : pad + (1 - (v - min) / (max - min)) * (height - pad * 2);
    const pts = data.map((v, i) => [x(i), y(v)] as const);
    const line =
      curve === "smooth" && n > 2
        ? monotone(pts)
        : pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join("");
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
        {variant === "bar" && (
          <defs>
            <linearGradient id={`${id}-bar`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={c} />
              <stop offset="1" stopColor={c} stopOpacity="0.55" />
            </linearGradient>
          </defs>
        )}
        {variant === "bar" &&
          data.map((v, i) => {
            const bw = Math.max(1, (width - pad * 2) / n - 2);
            const top = y(v);
            return (
              <rect
                key={i}
                x={x(i) - bw / 2}
                y={drawn ? top : height}
                width={bw}
                height={drawn ? Math.max(1, height - top) : 0}
                rx={Math.min(2, bw / 2)}
                fill={`url(#${id}-bar)`}
                opacity={hover === null || hover === i ? 1 : 0.45}
                style={{
                  transition: `y 500ms cubic-bezier(0.16,1,0.3,1) ${i * 15}ms, height 500ms cubic-bezier(0.16,1,0.3,1) ${i * 15}ms, opacity 120ms`,
                }}
              />
            );
          })}
        {variant === "area" && n > 1 && (
          <>
            <defs>
              <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={c} stopOpacity="0.3" />
                <stop offset="1" stopColor={c} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={`${line}L${x(n - 1)},${height}L${x(0)},${height}Z`}
              fill={`url(#${id})`}
              style={{ opacity: drawn ? 1 : 0, transition: "opacity 500ms ease-out 250ms" }}
            />
          </>
        )}
        {variant !== "bar" && (
          <path
            d={line}
            fill="none"
            stroke={c}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={drawn ? 0 : 1}
            style={{ transition: "stroke-dashoffset 800ms cubic-bezier(0.65,0,0.35,1)" }}
          />
        )}
        {h !== null && n > 0 && variant !== "bar" && (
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
              aria-hidden
              cx={x(h)}
              cy={y(data[h])}
              r="6"
              fill={c}
              opacity={drawn ? 0.18 : 0}
              style={{ transition: "opacity 200ms ease-out 600ms" }}
            />
            <circle
              style={{ opacity: drawn ? 1 : 0, transition: "opacity 200ms ease-out 600ms" }}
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
