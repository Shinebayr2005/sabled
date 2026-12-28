import { cx, merge } from "../../utils/cx";
import { useChartTip } from "../../utils/useChartTip";
import { ChartSkeleton, type FrameShape } from "./ChartSkeleton";
import "../../styles/base.css";
import "../../styles/chart.css";
import "./styles.css";
import React, { useState } from "react";
import { ChartTable } from "../../utils/chart";
import type { PlotOptions } from "./shared";
import { t, useWords } from "../../utils/locale";
export interface ChartOptions extends PlotOptions {
  classNames?: Partial<Record<"base" | "plot" | "svg" | "series" | "tooltip" | "row", string>>;
  styles?: Partial<
    Record<"base" | "plot" | "svg" | "series" | "tooltip" | "row", React.CSSProperties>
  >;

  className?: string;
  height?: number;
  animate?: boolean;
  interactive?: boolean;
  format?: (value: number) => string;
  onSelect?: (index: number) => void;
}
export const num = (n: number) => Number(n.toPrecision(5)).toString();
export const short = (s: string, n = 12) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
export function Frame({
  shape,
  options,
  rows,
  head,
  children,
  legend,
  controls,
  indices,
  columns = 1,
  viewHeight = 300,
}: {
  shape: FrameShape;
  options: ChartOptions;
  rows: (string | number)[][];
  head: string[];
  children: (active: number) => React.ReactNode;
  legend?: React.ReactNode;
  controls?: React.ReactNode;
  indices?: number[];
  columns?: number;
  viewHeight?: number;
}) {
  useWords();
  const { classNames, styles } = options;
  const [focus, set] = useState(-1);
  const {
    loading,
    error,
    emptyContent = t("No data"),
    interactive = true,
    animate = true,
    "aria-label": label,
    renderTooltip,
    height,
    className = "",
  } = options;
  const count = rows.length;
  const active = interactive && focus < count ? focus : -1;
  const { ref: tipRef, track, keyboard } = useChartTip(active);
  // Keep the same tooltip mounted across small gaps between marks.
  const pendingHide = React.useRef<number | undefined>(undefined);
  const cancelHide = React.useCallback(() => {
    if (pendingHide.current !== undefined) {
      window.clearTimeout(pendingHide.current);
      pendingHide.current = undefined;
    }
  }, []);
  React.useEffect(() => cancelHide, [cancelHide, interactive, loading, count]);
  function clearPoint() {
    cancelHide();
    set(-1);
  }
  function leavePoint() {
    if (shape !== "heatmap" && shape !== "scatter" && shape !== "funnel") {
      clearPoint();
      return;
    }
    if (pendingHide.current === undefined) pendingHide.current = window.setTimeout(clearPoint, 300);
  }
  const details = (i: number) => rows[i].map((v, j) => head[j] + " " + v).join(" · ");
  const index = (i: number) => indices?.[i] ?? i;
  const pick = (e: React.MouseEvent) =>
    Number((e.target as Element).closest("[data-point]")?.getAttribute("data-point") ?? -1);
  const table = React.useMemo(
    () => <ChartTable caption={label} head={head} rows={rows} />,
    [label, head, rows],
  );
  if (loading)
    return (
      <ChartSkeleton
        shape={shape}
        label={label}
        animate={animate}
        className={"sb sb-chart sb-plot " + className}
        height={height ?? (count ? viewHeight : 250)}
      />
    );
  if (error) return <div role="alert">{error}</div>;
  return (
    <div
      className={cx("sb sb-chart sb-plot", className, classNames?.base)}
      style={styles?.base}
      role="group"
      data-motion={animate}
      aria-label={label}
    >
      {legend}
      {!count ? (
        <div role="status">{emptyContent}</div>
      ) : (
        <>
          <div
            className={cx("sb-plot-body", classNames?.plot)}
            style={styles?.plot}
            data-motion={animate}
            tabIndex={interactive ? 0 : undefined}
            role={interactive ? "slider" : "img"}
            aria-label={label}
            aria-valuemin={interactive ? 1 : undefined}
            aria-valuemax={interactive ? count : undefined}
            aria-valuenow={interactive ? Math.max(0, active) + 1 : undefined}
            aria-valuetext={interactive ? details(Math.max(0, active)) : undefined}
            onFocus={() => {
              cancelHide();
              set((i) => (i >= 0 && i < count ? i : 0));
            }}
            onBlur={clearPoint}
            onPointerMove={(e) => {
              if (!interactive) return;
              const i = pick(e);
              if (i < 0) {
                if (active >= 0) leavePoint();
                return;
              }
              cancelHide();
              track(e);
              set(i);
            }}
            onPointerCancel={clearPoint}
            onPointerLeave={(e) => {
              if (
                e.pointerType !== "touch" &&
                !e.currentTarget.matches(":focus-visible") &&
                active >= 0
              )
                leavePoint();
            }}
            onClick={(e) => {
              if (!interactive) return;
              const i = e.detail ? pick(e) : Math.max(active, 0);
              if (i < 0) return;
              cancelHide();
              if (e.detail) track(e);
              e.currentTarget.focus({ preventScroll: true });
              set(i);
              options.onSelect?.(index(i));
            }}
            onKeyDown={(e) => {
              if (!interactive) return;
              cancelHide();
              keyboard();
              const i = Math.max(active, 0);
              switch (e.key) {
                case "ArrowUp":
                  set(columns > 1 ? Math.max(0, i - columns) : Math.min(i + 1, count - 1));
                  break;
                case "ArrowRight":
                  set(Math.min(i + 1, count - 1));
                  break;
                case "ArrowDown":
                  set(columns > 1 ? Math.min(count - 1, i + columns) : Math.max(0, i - 1));
                  break;
                case "ArrowLeft":
                  set(Math.max(0, i - 1));
                  break;
                case "Home":
                  set(0);
                  break;
                case "End":
                  set(count - 1);
                  break;
                case "Escape":
                  set(-1);
                  break;
                case "Enter":
                case " ":
                  options.onSelect?.(index(i));
                  break;
                default:
                  return;
              }
              e.preventDefault();
            }}
          >
            <svg
              aria-hidden="true"
              width="100%"
              height={height}
              viewBox={"0 0 500 " + viewHeight}
              className={classNames?.svg}
              style={{
                display: "block",
                maxHeight: height ?? viewHeight,
                fontSize: 18,
                color: "inherit",
                ...styles?.svg,
              }}
              fill="currentColor"
            >
              <g
                className={merge(cx(animate && "sb-plot-in"), classNames?.series)}
                style={styles?.series}
              >
                {children(active)}
              </g>
            </svg>
            {active >= 0 && (
              <div
                className={cx("sb-plot-tip", classNames?.tooltip)}
                style={styles?.tooltip}
                ref={tipRef}
                aria-hidden="true"
              >
                {renderTooltip
                  ? renderTooltip(index(active), details(active))
                  : rows[active].map((v, i) => (
                      <div
                        className={cx("sb-tip-row", classNames?.row)}
                        style={styles?.row}
                        key={i}
                      >
                        {head[i]} <b>{v}</b>
                      </div>
                    ))}
              </div>
            )}
          </div>
          {table}
        </>
      )}
      {controls}
    </div>
  );
}
