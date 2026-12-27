import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DatePicker, NumberFormatter } from "../src";
import { dateFormatter } from "../src/utils/date";
import { dateTimeFormat, numberFormat } from "../src/utils/intl";

const zone = process.env.TZ;
afterEach(() => {
  vi.restoreAllMocks();
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});

describe("Intl formatters are made once", () => {
  it("a page of fields shares one, and rendering again makes none", () => {
    const dates = vi.spyOn(Intl, "DateTimeFormat");
    const numbers = vi.spyOn(Intl, "NumberFormat");
    const page = (n: number) => (
      <>
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i}>
            <DatePicker
              locale="en-GB"
              value={new Date(2026, 11, i + n)}
              formatOptions={{ year: "2-digit", month: "short", day: "2-digit" }}
            />
            <NumberFormatter value={i + n} locale="en-GB" decimals={3} />
          </div>
        ))}
      </>
    );
    const { rerender, container } = render(page(1));
    expect(dates.mock.calls.length).toBeLessThanOrEqual(1);
    expect(numbers.mock.calls.length).toBeLessThanOrEqual(1);
    dates.mockClear();
    numbers.mockClear();
    rerender(page(2));
    expect(dates).not.toHaveBeenCalled();
    expect(numbers).not.toHaveBeenCalled();
    expect(container.textContent).toContain("21 Dec 26");
  });

  it("each locale and set of options has its own", () => {
    expect(numberFormat("en", { minimumFractionDigits: 1 }).format(2)).toBe("2.0");
    expect(numberFormat("de", { minimumFractionDigits: 1 }).format(2)).toBe("2,0");
    expect(numberFormat("en", { minimumFractionDigits: 2 }).format(2)).toBe("2.00");
    expect(numberFormat("en")).toBe(numberFormat("en"));
    expect(dateTimeFormat("en")).not.toBe(dateTimeFormat("de"));
  });

  it("follows the computer into another time zone", () => {
    const options = { day: "numeric", hour: "numeric", hourCycle: "h23" } as const;
    const moment = new Date(Date.UTC(2026, 11, 25, 20));
    process.env.TZ = "UTC";
    expect(dateFormatter("en", options).format(moment)).toMatch(/^25.*20$/);
    process.env.TZ = "Asia/Ulaanbaatar";
    expect(dateFormatter("en", options).format(moment)).toMatch(/^26.*04$/);
  });

  it("an option Intl refuses still throws every time, and stays bounded", () => {
    for (let i = 0; i < 2; i++)
      expect(() => numberFormat("en", { style: "currency", currency: "?" })).toThrow();
    const first = numberFormat("en", { maximumFractionDigits: 0 });
    for (let i = 0; i < 250; i++)
      numberFormat("en", {
        maximumSignificantDigits: 1 + (i % 21),
        minimumIntegerDigits: 1 + (i % 20),
      });
    expect(numberFormat("en", { maximumFractionDigits: 0 })).not.toBe(first);
  });
});
