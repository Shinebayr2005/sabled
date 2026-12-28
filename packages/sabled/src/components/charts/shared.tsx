import React, { useState } from "react";
import { resolveColor, type ChartColor } from "../../utils/chart";
import { t, useWords } from "../../utils/locale";

export interface PlotOptions {
  "aria-label": string;
  loading?: boolean;
  error?: React.ReactNode;
  emptyContent?: React.ReactNode;
  /** Render a custom tooltip from the data index and accessible summary. */
  renderTooltip?: (index: number, summary: string) => React.ReactNode;
}
export interface RangeOptions {
  /** Show keyboard-accessible start and end sliders and a reset control. */
  zoomable?: boolean;
  /** Inclusive start and end indices. ScatterChart uses visible points sorted by X. */
  range?: readonly [number, number];
  /** Receives the new inclusive range after a slider change or reset. */
  onRangeChange?: (range: [number, number]) => void;
}
export function useWindowedRange(count: number, { range, zoomable, onRangeChange }: RangeOptions) {
  useWords();
  const [local, set] = useState<[number, number]>();
  const clamp = (n: number) =>
    Number.isFinite(n) ? Math.max(0, Math.min(count - 1, Math.floor(n))) : 0;
  const [start, end] = range ?? (zoomable ? local : undefined) ?? [0, count - 1];
  const first = clamp(start),
    last = Math.max(first, clamp(end));
  function change(a: number, b: number) {
    if (!range) set(a === 0 && b === count - 1 ? undefined : [a, b]);
    onRangeChange?.([a, b]);
  }
  const controls = zoomable && count > 1 && (
    <div className="sb-plot-range">
      <input
        aria-label={t("Range start")}
        type="range"
        min={0}
        max={count - 1}
        value={first}
        onChange={(e) => change(Math.min(+e.target.value, last), last)}
      />
      <input
        aria-label={t("Range end")}
        type="range"
        min={0}
        max={count - 1}
        value={last}
        onChange={(e) => change(first, Math.max(first, +e.target.value))}
      />
      <button type="button" className="sb-press" onClick={() => change(0, count - 1)}>
        {t("Reset")}
      </button>
    </div>
  );
  return { first, last, controls };
}
export function useLegend<T extends { name: string; color?: ChartColor }>(
  series: readonly T[],
  enabled: boolean,
) {
  const [highlight, setHighlight] = useState<string | null>(null);
  const [hidden, set] = useState<string[]>([]);
  const all = React.useMemo(
    () => series.map((s, index) => ({ ...s, index, color: resolveColor(s.color, index) })),
    [series],
  );
  const visible = React.useMemo(
    () => (enabled ? all.filter((s) => !hidden.includes(s.name)) : all),
    [enabled, hidden, all],
  );
  const items = visible.length ? visible : all;
  const key = enabled && (
    <div className="sb-plot-key">
      {all.map((s) => {
        const on = items.includes(s);
        const content = (
          <span>
            <i style={{ background: s.color }} />
            {s.name}
          </span>
        );
        return all.length === 1 ? (
          <React.Fragment key={s.index}>{content}</React.Fragment>
        ) : (
          <button
            key={s.index}
            type="button"
            aria-pressed={on}
            onPointerEnter={() => setHighlight(s.name)}
            onPointerLeave={() => setHighlight(null)}
            onFocus={() => setHighlight(s.name)}
            onBlur={() => setHighlight(null)}
            onClick={() => {
              if (!on || items.some((v) => v.name !== s.name))
                set(on ? [...hidden, s.name] : hidden.filter((i) => i !== s.name));
            }}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
  const selected = enabled && items.some((s) => s.name === highlight) ? highlight : null;
  return { items, key, dim: (name: string) => selected !== null && name !== selected };
}

// Halve only when subtracting opposite extremes would overflow.
export function fraction(v: number, a: number, b: number) {
  const d = b - a;
  return Number.isFinite(d) ? (v - a) / d : (v / 2 - a / 2) / (b / 2 - a / 2);
}
