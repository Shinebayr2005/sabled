import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";
import Sparkline from "../sparkline/Sparkline";

export interface StatCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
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
    const up = (delta ?? 0) > 0;
    const flat = !delta;
    const good = flat ? null : up !== invertDelta;
    const name = typeof label === "string" ? label : "Trend";
    return (
      <div
        ref={ref}
        className={cx(
          "sb flex flex-col gap-3 rounded-xl border border-default-200 bg-content1 p-5 text-foreground shadow-sm",
          className,
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="text-sm font-medium text-default-600">{label}</span>
          {icon && (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-default-100 text-default-700 [&>svg]:size-4">
              {icon}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div className="flex flex-col gap-1">
            <span className="text-3xl leading-none font-semibold tracking-tight tabular-nums">
              {value}
            </span>
            {delta !== undefined && (
              <span className="flex flex-wrap items-center gap-1.5 text-sm">
                <span
                  className={cx(
                    "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums",
                    good === null
                      ? "bg-default-100 text-default-700"
                      : good
                        ? "bg-success/15 text-success-700"
                        : "bg-danger/15 text-danger-700",
                  )}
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
                      className={up ? undefined : "rotate-180"}
                    >
                      <path d="M12 19V5M5 12l7-7 7 7" />
                    </svg>
                  )}
                  <span className="sr-only">{flat ? "No change" : up ? "Up" : "Down"}</span>
                  {Math.abs(delta)}%
                </span>
                {deltaLabel && <span className="text-default-600">{deltaLabel}</span>}
              </span>
            )}
          </div>
          {trend && trend.length > 1 && (
            <Sparkline
              data={trend}
              width={96}
              height={36}
              aria-label={`${name} trend`}
              color={good === false ? 8 : 1}
            />
          )}
        </div>
        {footer && <div className="border-t border-default-200 pt-3 text-sm">{footer}</div>}
      </div>
    );
  },
);
StatCard.displayName = "StatCard";
export default StatCard;
