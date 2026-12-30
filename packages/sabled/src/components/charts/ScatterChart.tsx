import React from "react";
import { Frame, num, type ChartOptions } from "./frame";
import { fraction, niceTicks, useLegend, useWindowedRange, type RangeOptions } from "./shared";
import type { ChartColor } from "../../utils/chart";
import { t, useWords } from "../../utils/locale";
export interface ScatterPoint {
  x: number;
  y: number;
  label?: string;
}
export interface ScatterChartProps extends ChartOptions, RangeOptions {
  series: readonly { name: string; color?: ChartColor; points: readonly ScatterPoint[] }[];
  legend?: boolean;
}
export function ScatterChart(props: ScatterChartProps) {
  useWords();
  const { series, format = num } = props;
  const { items, key, dim } = useLegend(series, props.legend !== false);
  const sorted = items
    .flatMap((s) => s.points.map((p) => ({ ...p, name: s.name, color: s.color })))
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
    .sort((a, b) => a.x - b.x);
  const { first, last, controls } = useWindowedRange(sorted.length, props);
  const points = sorted.slice(first, last + 1);
  let low = Infinity,
    high = -Infinity;
  for (const p of points) {
    low = Math.min(low, p.y);
    high = Math.max(high, p.y);
  }
  // a single value has no range: its only label sits in the middle
  const ticksOf = (a: number, b: number) => (a < b ? niceTicks(a, b) : points.length ? [a] : []);
  const across = ticksOf(points[0]?.x, points[points.length - 1]?.x);
  const up = ticksOf(low, high);
  const at = (v: number, ticks: number[]) =>
    ticks.length > 1 ? fraction(v, ticks[0], ticks[ticks.length - 1]) : 0.5;
  const x = (v: number) => 65 + 400 * at(v, across);
  const y = (v: number) => 260 - 240 * at(v, up);
  const circles = points.map((p, i) => (
    <circle
      key={i}
      data-point={i}
      cx={x(p.x)}
      cy={y(p.y)}
      r={6}
      opacity={0.8}
      data-dim={dim(p.name)}
      fill={p.color}
    />
  ));
  return (
    <Frame
      shape="scatter"
      options={props}
      legend={key}
      controls={controls}
      indices={points.map((_, i) => first + i)}
      head={[t("Series"), "X", "Y"]}
      rows={points.map((p) => [
        p.label ? p.name + " " + p.label : p.name,
        format(p.x),
        format(p.y),
      ])}
    >
      {(active) => (
        <>
          {up.map((v) => (
            <g key={v}>
              <path
                d={"M60 " + y(v) + "H470"}
                stroke="currentColor"
                opacity=".16"
                strokeDasharray="4 4"
              />
              <text x="54" y={y(v) + 5} textAnchor="end">
                {format(v)}
              </text>
            </g>
          ))}
          {across.map((v) => (
            <text key={v} x={x(v)} y={288} textAnchor="middle">
              {format(v)}
            </text>
          ))}
          {circles}
          {points[active] && (
            <circle
              pointerEvents="none"
              cx={x(points[active].x)}
              cy={y(points[active].y)}
              r={9}
              stroke="currentColor"
              fill={points[active].color}
            />
          )}
        </>
      )}
    </Frame>
  );
}
