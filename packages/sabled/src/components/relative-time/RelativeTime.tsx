import "../../styles/base.css";
import React, { forwardRef, useEffect, useState } from "react";
import { cx } from "../../utils/cx";
import { dateFormatter } from "../../utils/date";
import { isMongolian } from "../../utils/isMongolian";
import { pageLocale, useWords } from "../../utils/locale";

export interface RelativeTimeProps extends Omit<
  React.TimeHTMLAttributes<HTMLTimeElement>,
  "dateTime" | "style"
> {
  /** The moment: a Date, a timestamp or an ISO string. */
  date: Date | number | string;
  /** BCP 47 locale. Default: the browser's. */
  locale?: string;
  /** "long" (3 minutes ago), "short" (3 min. ago) or "narrow". */
  format?: "long" | "short" | "narrow";
  style?: React.CSSProperties;
  /** "auto" says "yesterday", "now"; "always" says "1 day ago". Default "auto". */
  numeric?: "auto" | "always";
  /** Re-render on a timer so the text stays current. Default true. */
  live?: boolean;
  /** Show the full date in a tooltip. Default true. */
  showTitle?: boolean;
}

const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
];

const mnUnits: Partial<Record<Intl.RelativeTimeFormatUnit, string>> = {
  year: "жил",
  month: "сар",
  week: "долоо хоног",
  day: "өдөр",
  hour: "цаг",
  minute: "минут",
  second: "секунд",
};
/** Mongolian, which Chrome and Edge have no data for (see utils/date). */
const mnRelative = (n: number, unit: Intl.RelativeTimeFormatUnit, auto: boolean) => {
  const name = mnUnits[unit]!;
  if (auto && Object.is(Math.abs(n), 0)) return unit === "second" ? "одоо" : `энэ ${name}`;
  if (auto && unit === "day" && Math.abs(n) <= 2)
    return ["уржигдар", "өчигдөр", "", "маргааш", "нөгөөдөр"][n + 2];
  if (auto && Math.abs(n) === 1 && /year|month|week/.test(unit))
    return `${n < 0 ? "өнгөрсөн" : "ирэх"} ${name}`;
  // the genitive: жилийн, цагийн, өдрийн, but сарын, минутын, секундын, хоногийн
  const of = unit === "day" ? "өдрийн" : name + (/month|minute|second/.test(unit) ? "ын" : "ийн");
  return `${Math.abs(n)} ${of} ${n < 0 ? "өмнө" : "дараа"}`;
};

/** "3 minutes ago" / "in 2 days" text for a moment, in the user's language. */
export function formatRelative(
  date: Date,
  now = Date.now(),
  opts: Intl.RelativeTimeFormatOptions & { locale?: string } = {},
) {
  const { locale = pageLocale(), ...rest } = opts;
  const diff = (date.getTime() - now) / 1000;
  const abs = Math.abs(diff);
  const fmt = isMongolian(locale)
    ? {
        format: (n: number, unit: Intl.RelativeTimeFormatUnit) =>
          mnRelative(n, unit, rest.numeric !== "always"),
      }
    : new Intl.RelativeTimeFormat(locale, { numeric: "auto", ...rest });
  if (abs < 45) return fmt.format(0, "second");
  for (const [u, s] of units)
    if (abs >= s || u === "second") return fmt.format(Math.round(diff / s), u);
  return "";
}

/** Shows how long ago (or until) a moment is, in a <time> element; updates itself. */
const RelativeTime = forwardRef<HTMLTimeElement, RelativeTimeProps>(
  (
    {
      date,
      locale = pageLocale(),
      format = "long",
      style,
      numeric = "auto",
      live = true,
      showTitle = true,
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const d = date instanceof Date ? date : new Date(date);
    const [now, setNow] = useState<number | null>(null);
    useEffect(() => {
      setNow(Date.now());
      if (!live) return;
      // tick faster for recent moments
      const age = Math.abs(Date.now() - d.getTime());
      const ms = age < 60_000 ? 10_000 : age < 3_600_000 ? 30_000 : 300_000;
      const t = setInterval(() => setNow(Date.now()), ms);
      return () => clearInterval(t);
    }, [live, d.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps
    const valid = !Number.isNaN(d.getTime());
    const full = valid
      ? dateFormatter(locale, { dateStyle: "medium", timeStyle: "short" }).format(d)
      : "";
    return (
      <time
        ref={ref}
        dateTime={valid ? d.toISOString() : undefined}
        title={showTitle ? full : undefined}
        className={cx("sb", className)}
        style={style}
        {...props}
        // The server formats the date in its own time zone and locale, which
        // can differ from the browser's; the effect switches to relative time.
        suppressHydrationWarning
      >
        {/* the server renders the absolute date; the client switches to relative */}
        {!valid
          ? "-"
          : now === null
            ? full
            : formatRelative(d, now, { locale, style: format, numeric })}
      </time>
    );
  },
);
RelativeTime.displayName = "RelativeTime";
export default RelativeTime;
