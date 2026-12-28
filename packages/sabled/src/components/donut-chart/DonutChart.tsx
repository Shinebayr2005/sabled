import { useChartTip } from "../../utils/useChartTip";
import "../../styles/base.css";
import "../../styles/chart.css";
import "./styles.css";
import React, { forwardRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import {
  ChartTable,
  paletteColor,
  useDrawIn,
  type ChartColor,
  type ChartPalette,
} from "../../utils/chart";
import { t as word, useWords } from "../../utils/locale";

export interface DonutSlice {
  name: string;
  value: number;
  color?: ChartColor;
}

export interface DonutChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
  classNames?: Partial<
    Record<
      | "base"
      | "chart"
      | "track"
      | "segment"
      | "tooltip"
      | "center"
      | "value"
      | "label"
      | "legend"
      | "item"
      | "swatch"
      | "name"
      | "amount"
      | "detail"
      | "percent",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "base"
      | "chart"
      | "track"
      | "segment"
      | "tooltip"
      | "center"
      | "value"
      | "label"
      | "legend"
      | "item"
      | "swatch"
      | "name"
      | "amount"
      | "detail"
      | "percent",
      React.CSSProperties
    >
  >;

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
  /** "pie" fills the centre; "semi" is a half ring (a gauge). */
  variant?: "donut" | "pie" | "semi";
  /** Where slice colours come from (see ChartPalette). A slice's own `color` wins. */
  palette?: ChartPalette;
  /** Draw the ring in on mount. Default true. */
  animate?: boolean;
}

/** Parts of a whole as a ring, with a legend, centre total, hover detail and a screen-reader table. Up to 8 slices; fold the rest into "Other". */
const DonutChart = forwardRef<HTMLDivElement, DonutChartProps>(
  (
    {
      classNames,
      styles,
      data,
      size = 160,
      thickness,
      label,
      sublabel = word("Total"),
      legend = "right",
      format = (v) => v.toLocaleString(),
      "aria-label": ariaLabel,
      variant = "donut",
      palette = "categorical",
      animate = true,
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [active, setActive] = useState<number | null>(null);
    const tip = useChartTip(active ?? -1);
    const [overSlice, setOverSlice] = useState(false);
    const drawn = useDrawIn() || !animate;
    const total = data.reduce((s, d) => s + Math.max(0, d.value), 0);
    const semi = variant === "semi";
    const pad = 3; // room for the hovered slice to grow without clipping
    const t = variant === "pie" ? (size - pad * 2) / 2 : (thickness ?? Math.round(size / 7));
    const r = (size - pad * 2 - t) / 2;
    const c = 2 * Math.PI * r;
    const span = semi ? c / 2 : c; // the part of the circle the slices share
    const shown = data.filter((d) => d.value > 0).length;
    const gap = shown > 1 ? 2 : 0; // 2px surface gap between slices
    const colour = (d: DonutSlice, i: number) =>
      d.color === undefined
        ? paletteColor(palette, i, data.length)
        : typeof d.color === "number"
          ? paletteColor("categorical", d.color - 1)
          : d.color;
    let acc = 0;
    const pct = (v: number) => (total ? `${Math.round((v / total) * 1000) / 10}%` : "0%");
    const a = active !== null ? data[active] : null;
    const h = semi ? size / 2 + pad : size;
    return (
      <div
        ref={ref}
        data-motion={animate}
        className={merge(
          cx(
            "sb sb-chart inline-flex max-w-full flex-wrap items-center justify-center gap-4",
            legend === "bottom" && "flex-col",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <div
          data-motion={animate}
          onPointerMove={tip.track}
          onPointerCancel={() => {
            setActive(null);
            setOverSlice(false);
          }}
          className={merge("relative shrink-0", classNames?.chart)}
          style={{ width: size, height: h, ...styles?.chart }}
        >
          <svg width={size} height={h} viewBox={`0 0 ${size} ${h}`} aria-hidden>
            <g
              transform={`rotate(${semi ? 180 : -90} ${size / 2} ${size / 2})`}
              onPointerLeave={() => {
                setOverSlice(false);
                setActive(null);
              }}
            >
              {(total === 0 || variant !== "pie") && (
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  strokeWidth={t}
                  strokeDasharray={semi ? `${span} ${c}` : undefined}
                  className={merge(
                    cx(total === 0 ? "stroke-default-200" : "stroke-default-100"),
                    classNames?.track,
                  )}
                  style={styles?.track}
                />
              )}
              {data.map((d, i) => {
                const len = (Math.max(0, d.value) / (total || 1)) * span;
                const seg = drawn ? Math.max(0, len - gap) : 0;
                const offset = drawn ? acc + gap / 2 : 0;
                const el = (
                  <circle
                    key={d.name}
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    strokeWidth={active === i ? t + pad * 2 : t}
                    stroke={colour(d, i)}
                    strokeDasharray={`${seg} ${c - seg}`}
                    strokeDashoffset={-offset}
                    opacity={active !== null && active !== i ? 0.4 : 1}
                    className={merge("cursor-pointer", classNames?.segment)}
                    style={{
                      transition:
                        "stroke-dasharray 700ms cubic-bezier(0.65,0,0.35,1), stroke-dashoffset 700ms cubic-bezier(0.65,0,0.35,1), opacity 150ms, stroke-width 150ms",
                      ...styles?.segment,
                    }}
                    onPointerEnter={() => {
                      setOverSlice(true);
                      setActive(i);
                    }}
                  />
                );
                acc += len;
                return el;
              })}
            </g>
          </svg>
          {overSlice && a && (
            <div
              aria-hidden
              ref={tip.ref}
              className={cx("sb-plot-tip", classNames?.tooltip)}
              style={styles?.tooltip}
            >
              {a.name} · {format(a.value)} ({pct(a.value)})
            </div>
          )}
          {variant !== "pie" && (
            <div
              aria-hidden
              className={merge(
                cx(
                  "pointer-events-none absolute inset-x-0 flex flex-col items-center text-center",
                  semi ? "bottom-0" : "inset-y-0 justify-center",
                ),
                classNames?.center,
              )}
              style={styles?.center}
            >
              <span
                className={merge(
                  "text-2xl leading-tight font-semibold tracking-tight text-foreground tabular-nums",
                  classNames?.value,
                )}
                style={styles?.value}
              >
                {a ? format(a.value) : (label ?? format(total))}
              </span>
              <span
                className={merge(
                  "max-w-[70%] truncate text-xs font-medium text-default-500",
                  classNames?.label,
                )}
                style={styles?.label}
              >
                {a ? `${a.name} · ${pct(a.value)}` : sublabel}
              </span>
            </div>
          )}
        </div>
        {legend !== "none" && (
          <ul
            aria-hidden
            className={merge(
              cx(
                "m-0 list-none p-0 text-sm",
                legend === "bottom"
                  ? "flex flex-wrap justify-center gap-x-1 gap-y-1"
                  : "grid grid-cols-[auto_minmax(0,1fr)_auto_auto] gap-y-0.5",
              ),
              classNames?.legend,
            )}
            style={styles?.legend}
          >
            {data.map((d, i) => (
              <li
                key={d.name}
                className={merge(
                  cx(
                    "items-center gap-x-2.5 rounded-md px-2 py-1 transition-[opacity,background-color] duration-150",
                    legend === "bottom" ? "flex" : "col-span-4 grid grid-cols-subgrid",
                    active === i && "bg-default-100/70",
                    active !== null && active !== i && "opacity-45",
                  ),
                  classNames?.item,
                )}
                style={styles?.item}
                onPointerEnter={() => {
                  setOverSlice(false);
                  setActive(i);
                }}
                onPointerLeave={() => setActive(null)}
              >
                <span
                  className={merge("size-2.5 shrink-0 rounded-[3px]", classNames?.swatch)}
                  style={{ background: colour(d, i), ...styles?.swatch }}
                />
                <span
                  className={merge("truncate text-default-700", classNames?.name)}
                  style={styles?.name}
                >
                  {d.name}
                </span>
                {legend === "bottom" ? (
                  <span
                    className={merge("text-default-500 tabular-nums", classNames?.amount)}
                    style={styles?.amount}
                  >
                    {pct(d.value)}
                  </span>
                ) : (
                  <>
                    <span
                      className={merge(
                        "ps-4 text-end font-semibold text-foreground tabular-nums",
                        classNames?.detail,
                      )}
                      style={styles?.detail}
                    >
                      {format(d.value)}
                    </span>
                    <span
                      className={merge(
                        "w-12 text-end text-xs text-default-500 tabular-nums",
                        classNames?.percent,
                      )}
                      style={styles?.percent}
                    >
                      {pct(d.value)}
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
        <ChartTable
          caption={ariaLabel}
          head={[word("Name"), word("Value"), word("Share")]}
          rows={data.map((d) => [d.name, format(d.value), pct(d.value)])}
        />
      </div>
    );
  },
);
DonutChart.displayName = "DonutChart";
export default DonutChart;
