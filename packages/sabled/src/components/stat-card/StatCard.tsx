import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import Sparkline from "../sparkline/Sparkline";
import { t, useWords } from "../../utils/locale";

export interface StatCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  classNames?: Partial<
    Record<
      | "base"
      | "header"
      | "title"
      | "icon"
      | "body"
      | "value"
      | "detail"
      | "trend"
      | "arrow"
      | "description"
      | "footer",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "base"
      | "header"
      | "title"
      | "icon"
      | "body"
      | "value"
      | "detail"
      | "trend"
      | "arrow"
      | "description"
      | "footer",
      React.CSSProperties
    >
  >;

  /** What is measured, e.g. "Revenue". */
  label: React.ReactNode;
  /** The headline number, already formatted (use NumberFormatter for money and percent). */
  value: React.ReactNode;
  /** Change vs the previous period, in percent (e.g. 12.5 or -3). */
  delta?: number;
  /** Text after the delta, e.g. "vs last month". */
  deltaLabel?: React.ReactNode;
  /** A fall is good (costs, errors, churn). */
  invertDelta?: boolean;
  icon?: React.ReactNode;
  /** Values for a sparkline under the number. */
  trend?: number[];
  /** Extra content at the bottom (a link, a progress bar). */
  footer?: React.ReactNode;
}

/** A KPI tile: label, big number, change with direction, and an optional trend line. */
const StatCard = forwardRef<HTMLDivElement, StatCardProps>(
  (
    {
      classNames,
      styles,
      label,
      value,
      delta,
      deltaLabel,
      invertDelta = false,
      icon,
      trend,
      footer,
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const up = (delta ?? 0) > 0;
    const flat = !delta;
    const good = flat ? null : up !== invertDelta;
    const name = typeof label === "string" ? label : t("Trend");
    return (
      <div
        ref={ref}
        className={merge(
          "sb flex flex-col gap-3 rounded-xl border border-default-200 bg-content1 p-5 text-foreground shadow-xs",
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <div
          className={merge("flex items-start justify-between gap-3", classNames?.header)}
          style={styles?.header}
        >
          <span
            className={merge("min-w-0 text-sm font-medium text-default-600", classNames?.title)}
            style={styles?.title}
          >
            {label}
          </span>
          {icon && (
            <span
              className={merge(
                "flex size-9 shrink-0 items-center justify-center rounded-lg bg-default-100 text-default-700 ring-1 ring-default-200/70 ring-inset [&>svg]:size-[18px]",
                classNames?.icon,
              )}
              style={styles?.icon}
            >
              {icon}
            </span>
          )}
        </div>
        <div
          className={merge("flex flex-wrap items-end justify-between gap-2", classNames?.body)}
          style={styles?.body}
        >
          <span
            className={merge(
              "min-w-0 [overflow-wrap:anywhere] text-3xl leading-none font-semibold tracking-tight tabular-nums",
              classNames?.value,
            )}
            style={styles?.value}
          >
            {value}
          </span>
          {trend && trend.length > 1 && (
            <Sparkline
              data={trend}
              width={88}
              height={40}
              className="shrink-0"
              curve="smooth"
              aria-label={t("{1} trend", name)}
              color={good === false ? 8 : 1}
            />
          )}
        </div>
        {delta !== undefined && Number.isFinite(delta) && (
          <span
            className={merge("flex flex-wrap items-center gap-1.5 text-sm", classNames?.detail)}
            style={styles?.detail}
          >
            <span
              className={merge(
                cx(
                  "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                  good === null
                    ? "bg-default-100 text-default-700"
                    : good
                      ? "bg-success/15 text-success-700"
                      : "bg-danger/15 text-danger-700",
                ),
                classNames?.trend,
              )}
              style={styles?.trend}
            >
              {!flat && (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className={merge(cx(up ? undefined : "rotate-180"), classNames?.arrow)}
                  style={styles?.arrow}
                >
                  <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
              )}
              <span className="sr-only">{flat ? t("No change") : up ? t("Up") : t("Down")}</span>
              {Math.abs(delta)}%
            </span>
            {deltaLabel && (
              <span
                className={merge("min-w-0 text-default-600", classNames?.description)}
                style={styles?.description}
              >
                {deltaLabel}
              </span>
            )}
          </span>
        )}
        {footer && (
          <div
            className={merge("border-t border-default-200 pt-3 text-sm", classNames?.footer)}
            style={styles?.footer}
          >
            {footer}
          </div>
        )}
      </div>
    );
  },
);
StatCard.displayName = "StatCard";
export default StatCard;
