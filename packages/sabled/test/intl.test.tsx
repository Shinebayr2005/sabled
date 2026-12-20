import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Calendar,
  DatePicker,
  NumberFormatter,
  NumberInput,
  RelativeTime,
  Statistic,
} from "../src";

// Dates, numbers and currency go through Intl, so each locale reads as its
// speakers write it. Mongolian (mn), English, German (comma decimals) and
// Arabic (its own digits, right-to-left, a week that starts on Saturday).

const fmt = (locale: string, n: number, o?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(locale, o).format(n);

describe("numbers by locale", () => {
  it.each(["en-US", "de-DE", "mn-MN", "ar-EG"])("NumberFormatter formats %s", (locale) => {
    render(<NumberFormatter value={1234567.891} locale={locale} decimals={2} />);
    expect(
      screen.getByText(
        fmt(locale, 1234567.891, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      ),
    ).toBeTruthy();
  });

  it("Arabic numbers use Arabic-Indic digits", () => {
    const { container } = render(<NumberFormatter value={2026} locale="ar-EG" />);
    expect(container.textContent).toMatch(/[٠-٩]/);
    expect(container.textContent).not.toMatch(/[0-9]/);
  });

  it.each([
    ["mn-MN", "MNT"],
    ["en-US", "USD"],
    ["de-DE", "EUR"],
    ["ar-EG", "EGP"],
  ])("currency in %s shows %s the local way", (locale, currency) => {
    const { container } = render(
      <NumberFormatter value={1500} locale={locale} currency={currency} />,
    );
    expect(container.textContent).toBe(fmt(locale, 1500, { style: "currency", currency }));
  });

  it("Statistic follows its locale", () => {
    render(<Statistic label="Revenue" value={98765.4} precision={1} locale="de-DE" />);
    expect(
      screen.getByText(fmt("de-DE", 98765.4, { minimumFractionDigits: 1 }), { exact: false }),
    ).toBeTruthy();
  });
});

describe("NumberInput reads what each locale types", () => {
  const typeInto = (locale: string, text: string) => {
    const values: (number | null)[] = [];
    render(
      <NumberInput
        label="Amount"
        locale={locale}
        step={0.1}
        onValueChange={(v) => values.push(v)}
      />,
    );
    const input = screen.getByLabelText("Amount");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: text } });
    fireEvent.blur(input);
    return { input: input as HTMLInputElement, value: values[values.length - 1] };
  };

  it("German: 1.234,5 is one thousand two hundred thirty-four and a half", () => {
    const { input, value } = typeInto("de-DE", "1.234,5");
    expect(value).toBe(1234.5);
    expect(input.value).toBe(fmt("de-DE", 1234.5));
  });

  it("English: 1,234.5", () => {
    expect(typeInto("en-US", "1,234.5").value).toBe(1234.5);
  });

  it("Mongolian uses its own grouping and decimal marks", () => {
    const text = fmt("mn-MN", 1234.5);
    expect(typeInto("mn-MN", text).value).toBe(1234.5);
  });

  it("Arabic: digits typed on an Arabic keyboard (١٬٢٣٤٫٥)", () => {
    const text = fmt("ar-EG", 1234.5);
    expect(text).toMatch(/[٠-٩]/);
    const { input, value } = typeInto("ar-EG", text);
    expect(value).toBe(1234.5);
    expect(input.value).toBe(text);
  });

  it("Persian digits and a Unicode minus sign", () => {
    expect(typeInto("en-US", "−۴۲").value).toBe(-42);
  });
});

describe("dates by locale", () => {
  const march = new Date(2026, 2, 4);
  const headers = (locale: string) => {
    const { container, unmount } = render(
      <Calendar locale={locale} defaultValue={march} aria-label="Calendar" />,
    );
    const out = [...container.querySelectorAll("thead th")].map((th) => th.textContent?.trim());
    unmount();
    return out;
  };
  const weekday = (locale: string, day: number, width: "short" | "long") =>
    // 2026-03-01 is a Sunday
    new Intl.DateTimeFormat(locale, { weekday: width }).format(new Date(2026, 2, 1 + day));
  const firstDay = (locale: string) => {
    const loc = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    return ((loc.getWeekInfo?.() ?? loc.weekInfo)?.firstDay ?? 0) % 7;
  };

  it.each(["en-US", "mn-MN", "de-DE", "ar-EG"])("%s weeks start on the locale's day", (locale) => {
    const cols = headers(locale);
    expect(cols).toHaveLength(7);
    // seven different names, the first of them the locale's first day
    expect(new Set(cols).size).toBe(7);
    expect(weekday(locale, firstDay(locale), "short")).toContain(cols[0]!.slice(0, 1));
  });

  it("Arabic headers are told apart, and each carries its full name", () => {
    const { container } = render(<Calendar locale="ar-EG" defaultValue={march} />);
    const ths = [...container.querySelectorAll("thead th")];
    expect(new Set(ths.map((th) => th.textContent)).size).toBe(7);
    expect(ths[0]!.getAttribute("abbr")).toBe(weekday("ar-EG", firstDay("ar-EG"), "long"));
  });

  it("Mongolian and German weeks start on Monday, American on Sunday", () => {
    expect(firstDay("mn-MN")).toBe(1);
    expect(firstDay("de-DE")).toBe(1);
    expect(firstDay("en-US")).toBe(0);
  });

  it("day labels are read out in the locale", () => {
    const { container } = render(<Calendar locale="mn-MN" defaultValue={march} />);
    const label = container.querySelector('[tabindex="0"]')?.getAttribute("aria-label");
    expect(label).toBe(new Intl.DateTimeFormat("mn-MN", { dateStyle: "full" }).format(march));
  });

  it.each(["mn-MN", "ar-EG", "de-DE"])("DatePicker shows the chosen date in %s", (locale) => {
    const { container } = render(<DatePicker label="Day" locale={locale} defaultValue={march} />);
    expect(container.textContent).toContain(
      new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric" }).format(
        march,
      ),
    );
  });

  it.each(["mn-MN", "ar-EG", "en-US"])("RelativeTime speaks %s", (locale) => {
    const date = Date.now() - 3 * 86_400_000;
    const { container } = render(<RelativeTime date={date} locale={locale} live={false} />);
    expect(container.textContent).toBe(
      new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-3, "day"),
    );
  });
});
