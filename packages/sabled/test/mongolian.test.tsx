import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Calendar,
  DateRangePicker,
  DateTimePicker,
  EventCalendar,
  MonthPicker,
  NumberFormatter,
  NumberInput,
  Scheduler,
  Statistic,
} from "../src";
import { numberFormatter } from "../src/utils/number";

const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");

describe("Mongolian numbers are written without the browser's data", () => {
  const values = [0, 5, -5, 1234.5, 1234567.891, -9999999];
  // Node has full ICU data, so it is the reference for what Chrome lacks
  it.each([
    {},
    { minimumFractionDigits: 2, maximumFractionDigits: 2 },
    { style: "percent" },
    ...["MNT", "USD", "EUR", "CNY", "KRW", "GBP", "RUB"].flatMap((currency) =>
      (["symbol", "code"] as const).map((currencyDisplay) => ({
        style: "currency" as const,
        currency,
        currencyDisplay,
      })),
    ),
    { style: "currency", currency: "MNT", currencyDisplay: "narrowSymbol" },
    { style: "currency", currency: "MNT", currencySign: "accounting" },
    { style: "currency", currency: "MNT", signDisplay: "always", maximumFractionDigits: 0 },
    { notation: "compact", compactDisplay: "long" },
  ] as Intl.NumberFormatOptions[])("%j", (o) => {
    for (const n of values)
      expect(plain(numberFormatter("mn", o).format(n))).toBe(
        plain(new Intl.NumberFormat("mn", o).format(n)),
      );
  });

  it("shortens large amounts with words", () => {
    const o = { notation: "compact", style: "currency", currency: "MNT" } as const;
    const text = (n: number) => plain(numberFormatter("mn", o).format(n));
    expect([1200, 1.2e6, 3e9, 2.5e12].map(text)).toEqual([
      "₮ 1.2 мянга",
      "₮ 1.2 сая",
      "₮ 3 тэрбум",
      "₮ 2.5 их наяд",
    ]);
  });

  it("NumberFormatter, Statistic and NumberInput use it", () => {
    render(
      <>
        <NumberFormatter value={5000} locale="mn" currency="MNT" decimals={0} data-testid="a" />
        <Statistic
          label="Орлого"
          value={7000}
          locale="mn"
          formatOptions={{ style: "currency", currency: "MNT", maximumFractionDigits: 0 }}
        />
        <NumberInput
          label="Үнэ"
          locale="mn"
          defaultValue={9000}
          formatOptions={{ style: "currency", currency: "MNT", maximumFractionDigits: 0 }}
        />
      </>,
    );
    expect(plain(screen.getByTestId("a").textContent!)).toBe("₮ 5,000");
    expect(screen.getByText(/₮\s7,000/)).toBeTruthy();
    const input = screen.getByRole<HTMLInputElement>("spinbutton");
    expect(plain(input.value)).toBe("₮ 9,000");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "₮ 12,500" } });
    fireEvent.blur(input);
    expect(plain(input.value)).toBe("₮ 12,500");
  });
});

describe("date components speak Mongolian", () => {
  const day = new Date(2026, 11, 25);
  // names and text a person meets; nothing in Latin letters should be left
  const english = (root: HTMLElement) =>
    [root, ...root.querySelectorAll("*")]
      .flatMap((el) => [
        el.getAttribute("aria-label"),
        el.getAttribute("placeholder"),
        ...[...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent),
      ])
      .filter((t) => t && /[a-z]{2}/i.test(t) && t !== "OK");

  it.each([
    ["Calendar", <Calendar key="1" locale="mn" defaultValue={day} />],
    [
      "EventCalendar",
      <EventCalendar
        key="2"
        locale="mn"
        maxEvents={1}
        defaultMonth={day}
        events={[
          { date: day, title: "А" },
          { date: day, title: "Б" },
        ]}
      />,
    ],
    ["Scheduler", <Scheduler key="3" locale="mn" date={day} onDateChange={() => {}} events={[]} />],
    ["MonthPicker", <MonthPicker key="4" locale="mn" open />],
    [
      "DateRangePicker",
      <DateRangePicker
        key="5"
        locale="mn"
        open
        presets={[{ label: "А", value: { start: day, end: day } }]}
      />,
    ],
    ["DateTimePicker", <DateTimePicker key="6" locale="mn" open hour12 withSeconds />],
  ])("%s", (_, node) => {
    render(node);
    expect(english(document.body)).toEqual([]);
  });

  it("Calendar's month and year choosers", () => {
    render(<Calendar locale="mn" defaultValue={day} />);
    fireEvent.click(screen.getByRole("button", { name: /сар, жил сонгох/ }));
    expect(english(document.body)).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: /, жил сонгох/ }));
    expect(english(document.body)).toEqual([]);
  });

  it("other languages keep the English names", () => {
    render(<Calendar locale="de" defaultValue={day} />);
    expect(screen.getByRole("button", { name: "Next month" })).toBeTruthy();
  });
});
