import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DatePicker, DateRangePicker, DateTimePicker, MonthPicker, RelativeTime } from "../src";
import { formatRelative } from "../src/components/relative-time/RelativeTime";
import { dateFormatter, formatDate } from "../src/utils/date";
import { isMongolian } from "../src/utils/isMongolian";

const date = new Date(2026, 11, 5, 14, 7, 9);

describe("Mongolian dates are written without the browser's data", () => {
  // Node has full ICU data, so it is the reference for what Chrome lacks
  const options: Intl.DateTimeFormatOptions[] = [
    {},
    { month: "long", year: "numeric" },
    { month: "short" },
    { month: "long" },
    { weekday: "long" },
    { weekday: "short" },
    { weekday: "narrow" },
    { year: "numeric", month: "short", day: "numeric" },
    { year: "numeric", month: "2-digit", day: "2-digit" },
    { month: "short", day: "numeric" },
    { month: "long", day: "numeric" },
    { weekday: "short", month: "short", day: "numeric" },
    { weekday: "long", year: "numeric", month: "long", day: "numeric" },
    { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" },
    { hour: "2-digit", minute: "2-digit" },
    { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true },
    { dateStyle: "full" },
    { dateStyle: "long" },
    { dateStyle: "medium" },
    { dateStyle: "short" },
    { dateStyle: "medium", timeStyle: "short" },
  ];
  it.each(options.map((o) => [JSON.stringify(o), o] as const))("%s", (_, o) => {
    for (let i = 0; i < 24; i++) {
      const d = new Date(2026, i % 12, 1 + i, i, 7, 9);
      expect(dateFormatter("mn", o).format(d)).toBe(new Intl.DateTimeFormat("mn", o).format(d));
    }
  });

  it("relative times match too, except quarters, which it never says", () => {
    for (const numeric of ["auto", "always"] as const)
      for (const s of [50, 600, 7200, 86400, 172800, 259200, 700000, 1.3e6, 2.7e6, 6e6, 4e7, 9e7])
        for (const sign of [-1, 1]) {
          const got = formatRelative(new Date(sign * s * 1000), 0, { locale: "mn", numeric });
          const intl = new Intl.RelativeTimeFormat("mn", { numeric });
          const units = ["year", "month", "week", "day", "hour", "minute", "second"] as const;
          const size = [31536000, 2592000, 604800, 86400, 3600, 60, 1];
          const at = size.findIndex((n) => s >= n);
          expect(got).toBe(intl.format(Math.round((sign * s) / size[at]), units[at]));
        }
  });

  it("only for Mongolian in Cyrillic", () => {
    expect(["mn", "mn-MN", "mn-Cyrl-MN"].every(isMongolian)).toBe(true);
    expect([undefined, "en", "mnw", "mn-Mong-CN"].some(isMongolian)).toBe(false);
  });
});

describe("in a browser with no Mongolian data", () => {
  afterEach(() => vi.restoreAllMocks());
  it("fields and relative times still speak Mongolian", () => {
    const Real = Intl.DateTimeFormat;
    const english = function (_: unknown, o?: Intl.DateTimeFormatOptions) {
      return new Real("en", o);
    };
    vi.spyOn(Intl, "DateTimeFormat").mockImplementation(english as never);
    render(<DatePicker label="Огноо" locale="mn" defaultValue={date} />);
    expect(screen.getByText("2026 оны 12-р сарын 5")).toBeTruthy();
    expect(formatRelative(new Date(-86400000), 0, { locale: "mn" })).toBe("өчигдөр");
  });
});

describe("format", () => {
  it.each([
    ["YYYY.MM.DD", "2026.12.05"],
    ["YYYY/MM/DD", "2026/12/05"],
    ["YYYY-MM-DD", "2026-12-05"],
    ["YY.M.D", "26.12.5"],
    ["YYYY оны MM сарын DD", "2026 оны 12 сарын 05"],
    ["YYYY оны M-р сарын D-ны өдөр", "2026 оны 12-р сарын 5-ны өдөр"],
    ["YYYY оны MMMMын D, dddd", "2026 оны арван хоёрдугаар сарын 5, Бямба"],
    ["YYYY.MM.DD HH:mm:ss", "2026.12.05 14:07:09"],
    ["h:mm A", "2:07 ү.х."],
    ["[Day] D [of] M", "Day 5 of 12"],
    ["", ""],
  ])("%s", (format, text) => expect(formatDate(date, format, "mn")).toBe(text));

  it("uses the locale's names, or a function", () => {
    expect(formatDate(date, "ddd D MMM YYYY, h:mm a", "en")).toBe("Sat 5 Dec 2026, 2:07 pm");
    expect(formatDate(date, (d) => `#${d.getDate()}`)).toBe("#5");
    expect(formatDate(new Date(NaN), "YYYY")).toBe("");
    expect(formatDate(new Date(NaN), () => "x")).toBe("");
  });

  it("changes the text of every date field, not the value it posts", () => {
    const { container } = render(
      <form>
        <DatePicker name="a" format="YYYY.MM.DD" defaultValue={date} />
        <DateRangePicker
          name="b"
          format="MM/DD"
          defaultValue={{ start: date, end: new Date(2026, 11, 9) }}
        />
        <DateTimePicker name="c" format="YYYY.MM.DD HH:mm" defaultValue={date} />
        <MonthPicker name="d" format="YYYY оны M сар" defaultValue={date} />
      </form>,
    );
    for (const text of ["2026.12.05", "12/05 – 12/09", "2026.12.05 14:07", "2026 оны 12 сар"])
      expect(screen.getByText(text)).toBeTruthy();
    expect(Object.fromEntries(new FormData(container.querySelector("form")!))).toEqual({
      a: "2026-12-05",
      b: "2026-12-05/2026-12-09",
      c: "2026-12-05T14:07",
      d: "2026-12",
    });
  });

  it("wins over formatOptions", () => {
    render(<DatePicker format="YYYY" formatOptions={{ dateStyle: "full" }} defaultValue={date} />);
    expect(screen.getByText("2026")).toBeTruthy();
  });

  it("a picked date shows in the format", () => {
    render(<DatePicker label="Due" format="DD.MM.YYYY" defaultValue={date} locale="en" />);
    fireEvent.click(screen.getByText("05.12.2026"));
    fireEvent.click(screen.getByRole("button", { name: /December 17, 2026/ }));
    expect(screen.getAllByText("17.12.2026").length).toBeGreaterThan(0);
  });

  it("RelativeTime survives a bad date", () => {
    act(() => void render(<RelativeTime date="nope" locale="mn" />));
    expect(screen.getByText("-")).toBeTruthy();
  });
});
