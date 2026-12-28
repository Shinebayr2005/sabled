import React from "react";
import { Frame, num, short, type ChartOptions } from "./frame";
import { fraction, useLegend } from "./shared";
import { resolveColor, type ChartColor } from "../../utils/chart";
import { t, useWords } from "../../utils/locale";
export interface RadarChartProps extends ChartOptions {
  labels: readonly string[];
  series: readonly { name: string; color?: ChartColor; values: readonly number[] }[];
  max?: number;
  legend?: boolean;
}
export function RadarChart(props: RadarChartProps) {
  useWords();
  const { labels, series, format = num } = props;
  const { items, key, dim } = useLegend(series, props.legend !== false);
  const n = labels.length;
  const max =
    props.max ??
    series.reduce(
      (a, s) => s.values.reduce((v, t) => (Number.isFinite(t) ? Math.max(v, t) : v), a),
      1,
    );
  const valid =
    items.length > 0 &&
    n >= 3 &&
    Number.isFinite(max) &&
    max > 0 &&
    items.every((s) => labels.every((_, i) => Number.isFinite(s.values[i]) && s.values[i] >= 0));
  // Rounded to 1/100 px: Node and browsers can differ in the last digit of
  // sin and cos, which would make server-rendered points mismatch on hydration.
  const round = (v: number) => Math.round(v * 100) / 100;
  const point = (i: number, r: number) => [
    round(250 + r * Math.sin((2 * Math.PI * i) / n)),
    round(160 - r * Math.cos((2 * Math.PI * i) / n)),
  ];
  return (
    <Frame
      shape="radar"
      options={props}
      legend={key}
      viewHeight={320}
      head={[t("Axis"), ...items.map((s) => s.name)]}
      rows={valid ? labels.map((t, i) => [t, ...items.map((s) => format(s.values[i]))]) : []}
    >
      {(active) => (
        <>
          {[30, 60, 90, 120].map((r) => (
            <polygon
              key={r}
              points={labels.map((_, i) => point(i, r)).join(" ")}
              fill="none"
              stroke="currentColor"
              opacity=".22"
            />
          ))}
          {labels.map((t, i) => {
            const [x, y] = point(i, 144);
            return (
              <g key={i} data-point={i}>
                {/* The wedge selects the nearest axis even between grid lines. */}
                <path
                  fill="transparent"
                  d={
                    "M250 160L" +
                    point(i - 0.5, 154) +
                    " A154 154 0 0 1 " +
                    point(i + 0.5, 154) +
                    "Z"
                  }
                />
                <path
                  d={"M250 160L" + point(i, 120)}
                  stroke="currentColor"
                  opacity={active === i ? 1 : 0.2}
                />
                <text
                  x={x}
                  y={y + 5}
                  textAnchor={x > 290 ? "start" : x < 210 ? "end" : "middle"}
                  fontWeight={active === i ? 700 : 400}
                >
                  {short(t, 9)}
                </text>
              </g>
            );
          })}
          {items.map((s) => (
            <g key={s.index} data-dim={dim(s.name)} fill={s.color} stroke={s.color}>
              <polygon
                points={labels
                  .map((_, i) => point(i, 120 * Math.min(1, s.values[i] / max)))
                  .join(" ")}
                strokeWidth={2.5}
                fillOpacity=".13"
                pointerEvents="none"
              />
              {labels.map((_, i) => {
                const [x, y] = point(i, 120 * Math.min(1, s.values[i] / max));
                return <circle key={i} data-point={i} cx={x} cy={y} r={active === i ? 7 : 4} />;
              })}
            </g>
          ))}
        </>
      )}
    </Frame>
  );
}
export interface GaugeChartProps extends ChartOptions {
  value: number;
  min?: number;
  max?: number;
  target?: number;
  color?: ChartColor;
}
export function GaugeChart(props: GaugeChartProps) {
  useWords();
  const { value, min = 0, max = 100, target, color, format = num } = props;
  const valid = [min, max, value].every(Number.isFinite) && max > min;
  const ratio = (v: number) => Math.min(1, Math.max(0, fraction(v, min, max)));
  const marker = target !== undefined && Number.isFinite(target);
  const arc = "M75 210A175 175 0 0 1 425 210";
  return (
    <Frame
      shape="gauge"
      options={props}
      viewHeight={270}
      head={[t("Metric"), t("Value"), t("Min"), t("Max"), t("Target")]}
      rows={
        valid
          ? [
              [
                props["aria-label"],
                format(value),
                format(min),
                format(max),
                marker ? format(target) : "-",
              ],
            ]
          : []
      }
    >
      {() => (
        <g data-point="0" textAnchor="middle">
          <rect width="500" height="270" fill="transparent" />
          <g fill="none" strokeWidth="32" strokeLinecap="round">
            <path d={arc} stroke="currentColor" opacity=".1" />
            {ratio(value) > 0 && (
              <path
                d={arc}
                pathLength="1"
                strokeDasharray={ratio(value) + " 1"}
                stroke={resolveColor(color, 0)}
              />
            )}
          </g>
          {marker && (
            <path
              d="M48 210H101"
              transform={"rotate(" + 180 * ratio(target) + " 250 210)"}
              stroke="currentColor"
              strokeWidth="4"
            />
          )}
          <text x="250" y="185" fontSize="48" fontWeight="700">
            {format(value)}
          </text>
          {marker && (
            <text x="250" y="222">
              {t("Target")} {format(target)}
            </text>
          )}
          <text x="75" y="252">
            {format(min)}
          </text>
          <text x="425" y="252">
            {format(max)}
          </text>
        </g>
      )}
    </Frame>
  );
}
