/**
 * Dates as text. Everything goes through Intl except Mongolian: Chrome and Edge
 * ship without its data and answer in English, so its words are written here,
 * the same as Firefox, Safari and Node (and so the server) write them.
 */

/** A pattern such as "YYYY.MM.DD", or a function that writes the date itself. */
export type DateFormat = string | ((date: Date) => string);

const ordinals =
  "нэгдүгээр хоёрдугаар гуравдугаар дөрөвдүгээр тавдугаар зургаадугаар долоодугаар наймдугаар есдүгээр аравдугаар".split(
    " ",
  );
const weekdays = "ням даваа мягмар лхагва пүрэв баасан бямба".split(" ");
const pad = (n: number, length = 2) => String(n).padStart(length, "0");
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const monthName = (m: number) => `${m < 10 ? ordinals[m] : `арван ${ordinals[m - 10]}`} сар`;

/** Mongolian in Cyrillic; mn-Mong is another script. */
export const isMongolian = (locale?: string) => /^mn(-Cyrl)?(-MN)?$/i.test(locale ?? "");

const written = new Set(
  "dateStyle timeStyle weekday year month day hour minute second hour12 hourCycle".split(" "),
);
const styles: Record<string, Intl.DateTimeFormatOptions> = {
  full: { weekday: "long", year: "numeric", month: "long", day: "numeric" },
  long: { year: "numeric", month: "long", day: "numeric" },
  medium: { year: "numeric", month: "short", day: "numeric" },
  short: { year: "numeric", month: "2-digit", day: "2-digit" },
};

const clock = (d: Date, minutes: boolean, seconds: boolean, h12: boolean) => {
  const h = d.getHours();
  const time = [h12 ? h % 12 || 12 : h, minutes && d.getMinutes(), seconds && d.getSeconds()]
    .filter((n) => n !== false)
    .map((n) => pad(n as number))
    .join(":");
  return h12 ? `${time} ${h < 12 ? "ү.ө." : "ү.х."}` : time;
};

const mongolian = (d: Date, options: Intl.DateTimeFormatOptions) => {
  let o = { ...styles[options.dateStyle ?? ""], ...options };
  if (o.timeStyle)
    o = {
      hour: "2-digit",
      minute: "2-digit",
      ...(o.timeStyle !== "short" && { second: "2-digit" }),
      ...o,
    };
  if (!o.weekday && !o.year && !o.month && !o.day && !o.hour && !o.minute && !o.second)
    o = styles.short;
  const { weekday, month } = o;
  const year = o.year && (o.year === "2-digit" ? pad(d.getFullYear() % 100) : d.getFullYear());
  const words = month && month !== "numeric" && month !== "2-digit";
  let text: string;
  if (words) {
    const name = month === "long" ? monthName(d.getMonth()) : `${d.getMonth() + 1}-р сар`;
    text = (year ? `${year} оны ` : "") + name + (o.day ? `ын ${d.getDate()}` : "");
    if (!year && !o.day) text = capital(text);
  } else
    text = [year, month && pad(d.getMonth() + 1), o.day && (month ? pad(d.getDate()) : d.getDate())]
      .filter(Boolean)
      .join(".");
  if (weekday) {
    const name = weekdays[d.getDay()];
    const short = capital(name.slice(0, 2));
    if (!text) text = weekday === "long" ? capital(name) : short;
    else text += weekday === "long" ? `, ${name} гараг` : `. ${short}`;
  }
  if (!o.hour && !o.minute && !o.second) return text;
  const h12 = o.hour12 ?? /^h1/.test(o.hourCycle ?? "");
  return [text, clock(d, !!o.minute, !!o.second, h12)].filter(Boolean).join(" ");
};

/** Like Intl.DateTimeFormat, right in Mongolian too; an invalid date is "". */
export const dateFormatter = (locale?: string, options: Intl.DateTimeFormatOptions = {}) => {
  const own = isMongolian(locale) && Object.keys(options).every((key) => written.has(key));
  const intl = own ? null : new Intl.DateTimeFormat(locale, options);
  return {
    format: (d: Date) =>
      Number.isNaN(d.getTime()) ? "" : intl ? intl.format(d) : mongolian(d, options),
  };
};

const tokens = /\[([^\]]*)\]|Y{4}|YY|M{1,4}|D{1,2}|d{2,4}|H{1,2}|h{1,2}|m{1,2}|s{1,2}|A|a/g;

/**
 * Writes a date by a pattern: `formatDate(date, "YYYY.MM.DD")`. The tokens are
 * those of Day.js: YYYY YY, MMMM MMM MM M, DD D, dddd ddd dd, HH H hh h, mm m,
 * ss s, A a. Other text stays as it is; put Latin words in [brackets].
 */
export function formatDate(date: Date, format: DateFormat, locale?: string): string {
  if (Number.isNaN(date.getTime())) return "";
  if (typeof format === "function") return format(date);
  const name = (options: Intl.DateTimeFormatOptions) => dateFormatter(locale, options).format(date);
  return format.replace(tokens, (token: string, literal?: string) => {
    if (literal !== undefined) return literal;
    const n = {
      Y: date.getFullYear(),
      M: date.getMonth() + 1,
      D: date.getDate(),
      H: date.getHours(),
      h: date.getHours() % 12 || 12,
      m: date.getMinutes(),
      s: date.getSeconds(),
    }[token[0]];
    if (token === "YYYY") return pad(n!, 4);
    if (token === "YY") return pad(n! % 100);
    if (token === "MMMM")
      return isMongolian(locale) ? monthName(date.getMonth()) : name({ month: "long" });
    if (token === "MMM") return name({ month: "short" });
    if (token[0] === "d") {
      const text = name({ weekday: token === "dddd" ? "long" : "short" });
      return token === "dd" ? text.slice(0, 2) : text;
    }
    if (token === "A" || token === "a") {
      const pm = date.getHours() >= 12;
      if (isMongolian(locale)) return pm ? "ү.х." : "ү.ө.";
      return token === "A" ? (pm ? "PM" : "AM") : pm ? "pm" : "am";
    }
    return token.length === 2 ? pad(n!) : String(n);
  });
}
