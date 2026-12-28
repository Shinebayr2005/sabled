import React from "react";
import { t, useWords } from "../../utils/locale";

export type FrameShape = "radar" | "gauge" | "scatter" | "heatmap" | "funnel";
type Shape = FrameShape | "line" | "area" | "bar" | "stack" | "mixed";

function silhouette(shape: Shape) {
  switch (shape) {
    case "gauge":
      return (
        <path
          d="M105 216a145 145 0 0 1 290 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="32"
          strokeLinecap="round"
        />
      );
    case "radar":
      return (
        <path
          d="M250 16 370 94 326 230H174L130 94Z M250 55 330 107 300 197H200L170 107Z"
          fillRule="evenodd"
        />
      );
    case "scatter":
      return [155, 96, 170, 135, 65, 100, 142, 76, 45, 89, 58].map((y, i) => (
        <circle key={i} cx={44 + i * 41} cy={y} r={10} />
      ));
    case "heatmap":
      return Array.from({ length: 32 }, (_, i) => (
        <rect
          key={i}
          x={19 + (i % 8) * 58}
          y={20 + Math.floor(i / 8) * 54}
          width="53"
          height="49"
          rx="6"
          opacity={0.5 + ((i * 7) % 11) / 20}
        />
      ));
    case "funnel":
      return [440, 344, 248, 152].map((width, i) => (
        <rect key={i} x={(500 - width) / 2} y={20 + i * 55} width={width} height="46" rx="8" />
      ));
    case "line":
    case "area":
      return (
        <path
          d="M20 184 100 128 180 148 260 76 340 102 415 48 480 74"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="12"
        />
      );
    default:
      return [94, 148, 116, 192, 141, 165, 204].map((h, i) => (
        <rect key={i} x={24 + i * 66} y={234 - h} width="50" height={h} rx="7" />
      ));
  }
}

export function ChartSkeleton({
  shape,
  height,
  animate,
  label,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  shape: Shape;
  height?: number;
  animate: boolean;
  label: string;
}) {
  useWords();
  return (
    <div {...props} role="status" aria-busy="true" aria-label={label}>
      <span
        className="sr-only"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        {t("Loading…")}
      </span>
      <svg
        aria-hidden="true"
        className="sb-plot-skeleton"
        data-animate={animate}
        viewBox="0 0 500 250"
        width="100%"
        height={height}
        style={{ display: "block", maxHeight: height ?? 250 }}
        fill="currentColor"
      >
        {silhouette(shape)}
      </svg>
    </div>
  );
}
