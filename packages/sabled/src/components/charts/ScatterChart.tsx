import React from "react";
import { Frame, num, type ChartOptions } from "./frame";
import { fraction, useLegend, useWindowedRange, type RangeOptions } from "./shared";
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
  const start = points[0]?.x,
    end = points[points.length - 1]?.x;
  const x = (v: number) => (start === end ? 265 : 65 + 400 * fraction(v, start, end));
  const y = (v: number) => (low === high ? 140 : 260 - 240 * fraction(v, low, high));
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
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <path
                d={"M60 " + (260 - 240 * t) + "H470"}
                stroke="currentColor"
                opacity=".16"
                strokeDasharray="4 4"
              />
              {(high !== low || t === 0.5) && (
                <text x="54" y={265 - 240 * t} textAnchor="end">
                  {format(low * (1 - t) + t * high)}
                </text>
              )}
              {(end !== start || t === 0.5) && (
                <text x={65 + 400 * t} y={288} textAnchor="middle">
                  {format(start * (1 - t) + end * t)}
                </text>
              )}
            </g>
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
