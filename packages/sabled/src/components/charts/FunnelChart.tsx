import React from "react";
import { Frame, num, short, type ChartOptions } from "./frame";
import { resolveColor, type ChartColor } from "../../utils/chart";
import { t, useWords } from "../../utils/locale";
export interface FunnelChartProps extends ChartOptions {
  stages: readonly { name: string; value: number; color?: ChartColor }[];
}
export function FunnelChart(props: FunnelChartProps) {
  useWords();
  const { stages, format = num } = props;
  const valid = stages.every((s) => Number.isFinite(s.value) && s.value >= 0);
  const largest = stages.reduce((m, s) => Math.max(m, s.value), 0) || 1;
  const width = (i: number) => 148 * (stages[i].value / largest);
  const rate = (i: number) =>
    stages[0].value ? (100 * (stages[i].value / stages[0].value)).toFixed(1) + "%" : "-";
  return (
    <Frame
      shape="funnel"
      options={props}
      viewHeight={60 * stages.length + 10}
      head={[t("Stage"), t("Count"), t("Conversion")]}
      rows={valid ? stages.map((s, i) => [s.name, format(s.value), rate(i)]) : []}
    >
      {(active) =>
        stages.map((s, i) => {
          const a = width(i),
            b = width(Math.min(i + 1, stages.length - 1));
          return (
            <g key={i} data-point={i} transform={"translate(0 " + (5 + 60 * i) + ")"}>
              <rect
                width="500"
                height="56"
                fill="currentColor"
                fillOpacity={active === i ? 0.08 : 0}
                rx="6"
              />
              <path
                d={"M" + (150 - a) + " 0H" + (150 + a) + "L" + (150 + b) + " 55H" + (150 - b) + "Z"}
                fill={resolveColor(s.color, i)}
              />
              <text x="318" y="22" fontWeight="600">
                {short(s.name, 18)}
              </text>
              <text x="318" y="46">
                {format(s.value)} · {rate(i)}
              </text>
            </g>
          );
        })
      }
    </Frame>
  );
}
