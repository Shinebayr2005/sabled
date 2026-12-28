import "../../styles/base.css";
import React, { forwardRef } from "react";
import { merge } from "../../utils/cx";
import { numberFormatter } from "../../utils/number";
import { pageLocale, useWords } from "../../utils/locale";

export interface NumberFormatterProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  "prefix"
> {
  value: number | bigint | null | undefined;
  /** BCP 47 locale. Default: the browser's. */
  locale?: string;
  /** Format as money in this currency, e.g. "USD", "MNT". */
  currency?: string;
  /** "standard" or "compact" (1.2K, 3.4M). */
  notation?: "standard" | "compact" | "scientific" | "engineering";
  /** Treat the value as a fraction and show a percent. */
  percent?: boolean;
  /** Exact number of decimals. */
  decimals?: number;
  /** Show + for positive values. */
  signDisplay?: "auto" | "always" | "exceptZero" | "never";
  /** Text before / after. */
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  /** Shown for null, undefined or NaN. Default "-". */
  fallback?: React.ReactNode;
  /** Any other Intl.NumberFormat option. */
  formatOptions?: Intl.NumberFormatOptions;
}

/** Formats a number with Intl: thousands separators, currency, percent, compact. Tabular figures. */
const NumberFormatter = forwardRef<HTMLSpanElement, NumberFormatterProps>(
  (
    {
      value,
      locale = pageLocale(),
      currency,
      notation,
      percent,
      decimals,
      signDisplay,
      prefix,
      suffix,
      fallback = "-",
      formatOptions,
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const bad =
      value === null || value === undefined || (typeof value === "number" && Number.isNaN(value));
    const text = bad
      ? fallback
      : numberFormatter(locale, {
          style: currency ? "currency" : percent ? "percent" : "decimal",
          currency,
          notation,
          signDisplay,
          ...(decimals !== undefined && {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          }),
          ...formatOptions,
        }).format(value as number);
    return (
      <span ref={ref} className={merge("sb tabular-nums", className)} {...props}>
        {prefix}
        {text}
        {suffix}
      </span>
    );
  },
);
NumberFormatter.displayName = "NumberFormatter";
export default NumberFormatter;
