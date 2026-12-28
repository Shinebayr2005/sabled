import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { numberFormatter } from "../../utils/number";
import { useLatest } from "../../hooks/useLatest";
import { pageLocale, t, useWords } from "../../utils/locale";

/** Inner parts of Statistic that `classNames` can style. */
export type StatisticSlot = "base" | "label" | "value" | "trend";

export interface StatisticProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "prefix"> {
  label?: React.ReactNode;
  value: number | string;
  /** Before the number, e.g. "$" or an icon. */
  prefix?: React.ReactNode;
  /** After the number, e.g. "%" or "/ 100". */
  suffix?: React.ReactNode;
  /** Fixed decimals. */
  precision?: number;
  locale?: string;
  /** Extra Intl.NumberFormat options (currency, compact notation…). */
  formatOptions?: Intl.NumberFormatOptions;
  /** Change versus a previous period; positive is shown as up. */
  trend?: number;
  /** Text after the trend, e.g. "vs last month". */
  trendLabel?: React.ReactNode;
  /** Treat a fall as good (costs, errors). */
  invertTrend?: boolean;
  /** Count up from 0 when first shown. Respects reduced motion. */
  animate?: boolean;
  loading?: boolean;
  size?: "sm" | "md" | "lg";
  classNames?: Partial<Record<StatisticSlot, string>>;
  styles?: Partial<Record<StatisticSlot, React.CSSProperties>>;
}

const valueSize = { sm: "text-xl", md: "text-3xl", lg: "text-4xl" };

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** A headline number with label, prefix/suffix and an up/down trend. */
const Statistic = forwardRef<HTMLDivElement, StatisticProps>(
  (
    {
      label,
      value,
      prefix,
      suffix,
      precision,
      locale = pageLocale(),
      formatOptions,
      trend,
      trendLabel,
      invertTrend = false,
      animate = false,
      loading = false,
      size = "md",
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => {
    useWords();
    const num = typeof value === "number" ? value : null;
    const [shown, setShown] = useState(animate && num !== null ? 0 : num);
    useEffect(() => {
      if (num === null) return;
      if (!animate || reduced()) {
        setShown(num);
        return;
      }
      let raf = 0;
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 900);
        setShown(num * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [num, animate]);
    const fmt = numberFormatter(locale, {
      ...(precision !== undefined && {
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
      }),
      ...formatOptions,
    });
    // Keep whole-number metrics stable while the count animates.
    const display =
      num !== null && Number.isInteger(num) && precision === undefined && !formatOptions
        ? Math.round(shown ?? num)
        : (shown ?? num);
    const text = display === null ? value : Number.isNaN(display) ? "-" : fmt.format(display);
    const hasTrend = trend !== undefined && Number.isFinite(trend);
    const good = trend !== undefined && (invertTrend ? trend < 0 : trend > 0);
    return (
      <div
        ref={ref}
        className={merge("sb flex flex-col gap-1", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {label && (
          <div
            className={merge("text-sm text-default-600", classNames?.label)}
            style={styles?.label}
          >
            {label}
          </div>
        )}
        <div
          className={merge(
            cx(
              "flex items-baseline gap-1 font-semibold tracking-tight text-foreground tabular-nums",
              valueSize[size],
            ),
            classNames?.value,
          )}
          style={styles?.value}
        >
          {loading ? (
            <span
              aria-hidden
              className="inline-block h-[1em] w-24 animate-pulse rounded-md bg-default-200"
            />
          ) : (
            <>
              {prefix && <span className="text-[0.7em] text-default-600">{prefix}</span>}
              {/* A Countdown's time and a number formatted in the server's locale
                  can differ from the browser's first render; the next render fixes it. */}
              <span
                className="min-w-0"
                aria-label={num && animate ? fmt.format(num) : undefined}
                suppressHydrationWarning
              >
                {text}
              </span>
              {suffix && (
                <span className="text-[0.55em] font-medium text-default-600">{suffix}</span>
              )}
            </>
          )}
        </div>
        {hasTrend && !loading && (
          <div
            className={merge("flex items-center gap-1.5 text-sm", classNames?.trend)}
            style={styles?.trend}
          >
            <span
              className={cx(
                "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-semibold",
                trend === 0
                  ? "bg-default-100 text-default-700"
                  : good
                    ? "bg-success/15 text-success-700"
                    : "bg-danger/15 text-danger-700",
              )}
            >
              <span aria-hidden>{trend > 0 ? "↑" : trend < 0 ? "↓" : "→"}</span>
              <span className="sr-only">
                {trend > 0 ? t("Up") : trend < 0 ? t("Down") : t("No change")}
              </span>
              {Math.abs(trend)}%
            </span>
            {trendLabel && <span className="min-w-0 text-default-600">{trendLabel}</span>}
          </div>
        )}
      </div>
    );
  },
);
Statistic.displayName = "Statistic";

export interface CountdownProps extends Omit<
  StatisticProps,
  "value" | "precision" | "animate" | "trend"
> {
  /** When the countdown ends (Date or ms timestamp). */
  target: Date | number;
  /** Tokens: D, HH, mm, ss, SSS. Default "HH:mm:ss". */
  format?: string;
  onFinish?: () => void;
}

const two = (n: number) => String(n).padStart(2, "0");
export const formatDuration = (ms: number, format: string) => {
  const t = Math.max(0, ms);
  const d = Math.floor(t / 86400000);
  const hasD = format.includes("D");
  const h = Math.floor(t / 3600000) - (hasD ? d * 24 : 0);
  const m = Math.floor(t / 60000) % 60;
  const s = Math.floor(t / 1000) % 60;
  return format
    .replace("SSS", String(t % 1000).padStart(3, "0"))
    .replace("D", String(d))
    .replace("HH", two(h))
    .replace("mm", two(m))
    .replace("ss", two(s));
};

/** A live countdown to a time, shown as a Statistic. */
export const Countdown = forwardRef<HTMLDivElement, CountdownProps>(
  ({ target, format = "HH:mm:ss", onFinish, ...props }, ref) => {
    const end = typeof target === "number" ? target : target.getTime();
    const [now, setNow] = useState(() => Date.now());
    const finish = useLatest(onFinish);
    const done = useRef(false);
    useEffect(() => {
      done.current = false;
      const id = setInterval(
        () => {
          const n = Date.now();
          setNow(n);
          if (n >= end && !done.current) {
            done.current = true;
            clearInterval(id);
            finish.current?.();
          }
        },
        format.includes("SSS") ? 47 : 250,
      );
      return () => clearInterval(id);
    }, [end, format, finish]);
    return (
      <Statistic
        ref={ref}
        role="timer"
        aria-live="off"
        {...props}
        value={formatDuration(end - now, format)}
      />
    );
  },
);
Countdown.displayName = "Countdown";

export default Statistic;
