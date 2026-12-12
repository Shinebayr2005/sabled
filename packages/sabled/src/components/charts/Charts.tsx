import "../../styles/base.css";
import "../../styles/chart.css";
import "./styles.css";
import React, { useState, useId } from "react";
import { ChartTable, resolveColor, type ChartColor } from "../../utils/chart";
import { monotone } from "../../utils/monotone";
import { useResizeObserver } from "../../hooks/useObservers";
import { cx } from "../../utils/cx";

export interface ChartSeries {
  name: string;
  values: readonly (number | null)[];
  color?: ChartColor;
  type?: "line" | "area" | "bar";
}
export interface CartesianChartProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onSelect"
> {
  "aria-label": string;
  /** Category labels in display order. Each category has one value per series. */
  labels: readonly string[];
  /** A name and values for each series. Use null for gaps, color for a CSS color or slot 1–8, and type for CompositeChart. */
  series: readonly ChartSeries[];
  height?: number;
  curve?: "linear" | "smooth";
  grid?: boolean;
  legend?: boolean;
  dots?: boolean;
  animate?: boolean;
  interactive?: boolean;
  format?: (value: number) => string;
  emptyContent?: React.ReactNode;
  /** Selected category index, starting at zero. Triggered by click, Enter or Space. */
  onSelect?: (index: number) => void;
}
type Kind = NonNullable<ChartSeries["type"]> | "mixed";
const decimal = /* @__PURE__ */ new Intl.NumberFormat("en-US", { maximumSignificantDigits: 5 });
function Plot({
  kind,
  labels,
  series,
  height = 260,
  curve = "linear",
  grid = true,
  legend = true,
  dots = false,
  animate = true,
  interactive = true,
  format = decimal.format,
  emptyContent = "No data",
  onSelect,
  className,
  "aria-label": label,
  ...props
}: CartesianChartProps & { kind: Kind }) {
  const { ref, width } = useResizeObserver<HTMLDivElement>();
  const id = useId();
  const [focus, setFocus] = useState<number | null>(null);
  const n = labels.length;
  const items = series.map((s, i) => ({
    ...s,
    index: i,
    color: resolveColor(s.color, i),
    kind: kind === "mixed" ? (s.type ?? "line") : kind,
  }));
  const bars = items.filter((s) => s.kind === "bar");
  const value = (s: ChartSeries, i: number) => {
    const v = s.values[i];
    return typeof v === "number" && Number.isFinite(v) ? v : null;
  };
  let min = Infinity,
    max = -Infinity;
  for (const s of items)
    for (let i = 0; i < n; i++) {
      const v = value(s, i);
      if (v !== null) {
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
  if (min === Infinity)
    return (
      <div {...props} className={cx("sb", className)} role="status">
        {emptyContent}
      </div>
    );
  if (items.some((s) => s.kind !== "line")) {
    min = Math.min(0, min);
    max = Math.max(0, max);
  }
  if (min === max) {
    const pad = Math.abs(min) * 0.1 || 1;
    min -= pad;
    max += pad;
  }
  const w = Math.max(160, width || 560),
    h = Number.isFinite(height) ? Math.max(120, height) : 260;
  const ticks = Array.from({ length: 5 }, (_, i) => max - ((max - min) * i) / 4);
  const left = Math.min(w * 0.36, Math.max(36, ...ticks.map((v) => format(v).length * 7 + 12)));
  const right = w - 16,
    bottom = h - 30,
    top = 14;
  const step = (right - left) / Math.max(1, bars.length ? n : n - 1);
  const x = (i: number) =>
    n === 1 ? (left + right) / 2 : left + (i + (bars.length ? 0.5 : 0)) * step;
  const y = (v: number) => top + ((max - v) / (max - min)) * (bottom - top);
  const active = interactive && focus !== null && focus < n ? focus : null;
  const summary = (i: number) =>
    [
      labels[i],
      ...items.map((s) => {
        const v = value(s, i);
        return s.name + " " + (v === null ? "—" : format(v));
      }),
    ].join(" · ");
  const stride = Math.max(1, Math.ceil(62 / step));
  function draw(s: (typeof items)[number]) {
    const color = s.color;
    if (s.kind === "bar") {
      const size = (step * 0.74) / bars.length;
      return labels.map((_, i) => {
        const v = value(s, i);
        if (v === null) return null;
        return (
          <rect
            key={i}
            x={x(i) - step * 0.37 + bars.indexOf(s) * size}
            y={y(Math.max(v, 0))}
            width={size * 0.92}
            height={Math.abs(y(v) - y(0))}
            rx={Math.min(size * 0.15, 4)}
            fill={color}
          />
        );
      });
    }
    const runs: [number, number][][] = [];
    let run: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const v = value(s, i);
      if (v === null) {
        run = [];
        continue;
      }
      if (!run.length) runs.push(run);
      run.push([x(i), y(v)]);
    }
    const gradient = id + "-fill-" + s.index;
    return (
      <>
        {s.kind === "area" && (
          <defs>
            <linearGradient id={gradient} x2="0" y2="1">
              <stop stopColor={color} stopOpacity=".34" />
              <stop offset="1" stopColor={color} stopOpacity=".04" />
            </linearGradient>
          </defs>
        )}
        {runs.map((points, k) => {
          const path =
            curve === "smooth" && points.length > 1 ? monotone(points) : "M" + points.join(" L");
          return (
            <g key={k}>
              {s.kind === "area" && (
                <path
                  d={
                    path +
                    " L" +
                    points[points.length - 1][0] +
                    "," +
                    y(0) +
                    " L" +
                    points[0][0] +
                    "," +
                    y(0) +
                    " Z"
                  }
                  fill={"url(#" + gradient + ")"}
                />
              )}
              <path
                d={path}
                stroke={color}
                strokeWidth={2.5}
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {(dots || points.length === 1) &&
                points.map(([px, py], j) => <circle key={j} cx={px} cy={py} r={3} fill={color} />)}
            </g>
          );
        })}
      </>
    );
  }
  function point(e: React.PointerEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.min(
      n - 1,
      Math.max(0, Math.round((((e.clientX - r.left) * w) / (r.width || w) - x(0)) / step)),
    );
  }
  return (
    <div
      {...props}
      ref={ref}
      className={cx("sb sb-chart sb-plot", className)}
      role="group"
      aria-label={label}
    >
      {legend && (
        <div className="sb-plot-key">
          {items.map((s) => (
            <span key={s.index}>
              <i style={{ background: s.color }} />
              {s.name}
            </span>
          ))}
        </div>
      )}
      <div
        className="sb-plot-body"
        role={interactive ? "slider" : "img"}
        tabIndex={interactive ? 0 : undefined}
        aria-label={label}
        aria-valuemin={interactive ? 1 : undefined}
        aria-valuemax={interactive ? n : undefined}
        aria-valuenow={interactive ? (active ?? 0) + 1 : undefined}
        aria-valuetext={interactive ? summary(active ?? 0) : undefined}
        onFocus={() => setFocus((i) => i ?? 0)}
        onBlur={() => setFocus(null)}
        onPointerCancel={() => setFocus(null)}
        onPointerMove={interactive ? (e) => setFocus(point(e)) : undefined}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch" && !e.currentTarget.matches(":focus-visible"))
            setFocus(null);
        }}
        onClick={
          interactive
            ? (e) => {
                const i = e.detail === 0 ? (active ?? 0) : point(e);
                e.currentTarget.focus({ preventScroll: true });
                setFocus(i);
                onSelect?.(i);
              }
            : undefined
        }
        onKeyDown={
          interactive
            ? (e) => {
                const i = active ?? 0;
                switch (e.key) {
                  case "ArrowUp":
                  case "ArrowRight":
                    setFocus(Math.min(n - 1, i + 1));
                    break;
                  case "ArrowDown":
                  case "ArrowLeft":
                    setFocus(Math.max(0, i - 1));
                    break;
                  case "Home":
                    setFocus(0);
                    break;
                  case "End":
                    setFocus(n - 1);
                    break;
                  case "Escape":
                    setFocus(null);
                    break;
                  case "Enter":
                  case " ":
                    onSelect?.(i);
                    break;
                  default:
                    return;
                }
                e.preventDefault();
              }
            : undefined
        }
      >
        <svg
          aria-hidden="true"
          width="100%"
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
          style={{ display: "block" }}
        >
          {ticks.map((v, i) => (
            <g key={i}>
              {grid && (
                <line
                  x1={left}
                  x2={right}
                  y1={y(v)}
                  y2={y(v)}
                  stroke="currentColor"
                  opacity=".15"
                  strokeDasharray="3 4"
                />
              )}
              <text x={left - 8} y={y(v) + 4} textAnchor="end" fill="currentColor">
                {format(v)}
              </text>
            </g>
          ))}
          {min <= 0 && max >= 0 && (
            <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke="currentColor" opacity=".35" />
          )}
          {labels.map(
            (t, i) =>
              i % stride === 0 && (
                <text
                  key={i}
                  x={x(i)}
                  y={h - 8}
                  fill="currentColor"
                  textAnchor={
                    n === 1 ? "middle" : i === 0 ? "start" : i === n - 1 ? "end" : "middle"
                  }
                >
                  {t.length > 10 ? t.slice(0, 9) + "…" : t}
                </text>
              ),
          )}
          <g className={animate ? "sb-plot-in" : undefined}>
            {["area", "bar", "line"].map((type) =>
              items.filter((s) => s.kind === type).map((s) => <g key={s.index}>{draw(s)}</g>),
            )}
          </g>
          {active !== null && (
            <g>
              <line
                x1={x(active)}
                x2={x(active)}
                y1={top}
                y2={bottom}
                stroke="currentColor"
                opacity=".4"
              />
              {items.map((s) => {
                const v = value(s, active);
                return v === null || s.kind === "bar" ? null : (
                  <circle
                    key={s.index}
                    cx={x(active)}
                    cy={y(v)}
                    r={5}
                    stroke="var(--color-content1)"
                    strokeWidth={2}
                    fill={s.color}
                  />
                );
              })}
            </g>
          )}
        </svg>
        {active !== null && (
          <div
            className="sb-plot-tip"
            aria-hidden="true"
            style={x(active) > w / 2 ? { left: 8 } : { right: 8 }}
          >
            {summary(active)}
          </div>
        )}
      </div>
      <ChartTable
        caption={label}
        head={["Category", ...items.map((s) => s.name)]}
        rows={labels.map((t, i) => [t, ...items.map((s) => value(s, i) ?? "—")])}
      />
    </div>
  );
}
export function LineChart(props: CartesianChartProps) {
  return <Plot {...props} kind="line" />;
}
export function AreaChart(props: CartesianChartProps) {
  return <Plot {...props} kind="area" />;
}
export function BarChart(props: CartesianChartProps) {
  return <Plot {...props} kind="bar" />;
}
export function CompositeChart(props: CartesianChartProps) {
  return <Plot {...props} kind="mixed" />;
}
