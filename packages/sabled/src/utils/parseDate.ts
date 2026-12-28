import { toLatinDigits } from "./digits";
import { dateFormatter, type DateFormat } from "./date";
import { dateTimeFormat } from "./intl";
import { isMongolian } from "./isMongolian";
import { pageLocale } from "./locale";

type Order = ("y" | "m" | "d")[];

/** The order people write year, month and day in: the format's, else the locale's. */
const orderOf = (format: DateFormat | undefined, locale: string | undefined): Order => {
  if (typeof format === "string") {
    const bare = format.replace(/\[[^\]]*\]/g, "");
    const order = (["Y", "M", "D"] as const).filter((c) => bare.includes(c));
    if (order.length === 3)
      return order
        .sort((a, b) => bare.indexOf(a) - bare.indexOf(b))
        .map((c) => c.toLowerCase()) as Order;
  }
  if (isMongolian(locale)) return ["y", "m", "d"];
  return dateTimeFormat(locale, { year: "numeric", month: "numeric", day: "numeric" })
    .formatToParts(new Date(2026, 0, 1))
    .filter((p) => /^(year|month|day)$/.test(p.type))
    .map((p) => p.type[0]) as Order;
};

/** Month names, longest first, so "арван нэгдүгээр" is not read as "нэгдүгээр". */
const monthNames = (locale?: string) =>
  [locale, "en"]
    .flatMap((l) =>
      (["long", "short"] as const).flatMap((month) => {
        const alone = dateFormatter(l, { month });
        // the form beside a day: "мая", where the month alone is "май"
        const beside = dateTimeFormat(l, { month, day: "numeric" });
        return Array.from({ length: 12 }, (_, m) => {
          const first = new Date(2026, m, 1);
          return [
            alone.format(first),
            beside.formatToParts(first).find((p) => p.type === "month")!.value,
          ].map((name) => ({ m: m + 1, name: name.toLowerCase().replace(/( сар|\.)$/, "") }));
        }).flat();
      }),
    )
    // "12-р" and "12月" are numbers already
    .filter(({ name }) => !/\d/.test(name))
    .sort((a, b) => b.name.length - a.name.length);

const letter = /[\p{L}\p{M}]/u;

/**
 * Reads a typed date: 2026.12.25, 2026/12/25, 20261225, 25.12.2026, 12/25
 * (this year), "2026 оны 12-р сарын 25", "Dec 25, 2026". Null when it isn't one.
 */
export function parseDate(
  text: string,
  {
    format,
    locale = pageLocale(),
    now = new Date(),
  }: { format?: DateFormat; locale?: string; now?: Date } = {},
): Date | null {
  let rest = toLatinDigits(text.normalize("NFKC")).trim().toLowerCase();
  let month: number | undefined;
  if (letter.test(rest))
    for (const { m, name } of monthNames(locale)) {
      const at = rest.indexOf(name);
      if (at < 0 || letter.test(rest[at - 1] ?? "")) continue;
      month = m;
      rest = rest.slice(0, at) + " " + rest.slice(at + name.length);
      break;
    }
  let parts: string[] = rest.match(/\d+/g) ?? [];
  if (parts.length === 1 && month === undefined && parts[0].length === 8) {
    const all = parts[0];
    const order = orderOf(format, locale);
    // 20261225 anywhere; 25122026 where the year is written last
    const plausible = +all.slice(0, 4) >= 1900 && +all.slice(0, 4) < 2200;
    parts =
      order[0] === "y" || plausible
        ? [all.slice(0, 4), all.slice(4, 6), all.slice(6)]
        : [all.slice(0, 2), all.slice(2, 4), all.slice(4)];
  }
  if (parts.some((p) => p.length > 4)) return null;

  let order: Order = orderOf(format, locale);
  if (parts.some((p) => p.length > 2)) {
    // a long number is the year, whatever the locale's order is
    if (parts[0].length > 2) order = ["y", "m", "d"];
    else if (order[0] === "y") order = ["d", "m", "y"];
    else order = [...order.filter((c) => c !== "y"), "y"];
  }
  if (month !== undefined) order = order.filter((c) => c !== "m");
  if (parts.length === order.length - 1) order = order.filter((c) => c !== "y");
  if (parts.length !== order.length) return null;

  const read = { y: now.getFullYear(), m: month ?? 0, d: 0 };
  order.forEach((c, i) => {
    read[c] = +parts[i];
    // 26 is 2026 and 95 is 1995: two digits reach twenty years ahead
    if (c === "y" && parts[i].length <= 2) {
      const century = now.getFullYear() - (now.getFullYear() % 100);
      read.y += century + read.y > now.getFullYear() + 20 ? century - 100 : century;
    }
  });
  if (read.y < 1000) return null;
  const date = new Date(read.y, read.m - 1, read.d);
  return date.getMonth() === read.m - 1 && date.getDate() === read.d ? date : null;
}
