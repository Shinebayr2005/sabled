import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button, DatePicker, Form, type DatePickerProps } from "../src";
import { dateFormatter, formatDate } from "../src/utils/date";
import { parseDate } from "../src/utils/parseDate";

const now = new Date(2026, 11, 25);
const read = (text: string, locale?: string, format?: string) => {
  const d = parseDate(text, { locale, format, now });
  return d && formatDate(d, "YYYY-MM-DD");
};

describe("parseDate", () => {
  it.each([
    "2026.12.05",
    "2026/12/5",
    "2026-12-05",
    "2026 12 05",
    "20261205",
    "26.12.05",
    "12/05",
    "12.5",
    "05.12.2026",
    "2026 оны 12-р сарын 5",
    "2026 оны 12 сарын 05",
    "2026 оны арван хоёрдугаар сарын 5",
    "2026 оны арван хоёрдугаар сарын 5, бямба гараг",
    "12-р сарын 5-ны өдөр",
    "  2026 . 12 . 05  ",
  ])("reads %s the Mongolian way", (text) => expect(read(text, "mn")).toBe("2026-12-05"));

  it.each([
    ["1/2/2026", "en-US", "2026-01-02"],
    ["1/2/2026", "en-GB", "2026-02-01"],
    ["1/2/26", "en-US", "2026-01-02"],
    ["1.2.2026", "de-DE", "2026-02-01"],
    ["2026-02-01", "en-US", "2026-02-01"],
    ["5 Dec 2026", "en-US", "2026-12-05"],
    ["december 5", "en-US", "2026-12-05"],
    ["3 мая 2026", "ru", "2026-05-03"],
    ["05122026", "de-DE", "2026-12-05"],
    ["1/1/95", "en-US", "1995-01-01"],
  ])("reads %s in %s", (text, locale, date) => expect(read(text, locale)).toBe(date));

  it("a format's order wins over the locale's", () =>
    expect(read("1/2/2026", "en-US", "DD/MM/YYYY")).toBe("2026-02-01"));

  it.each(["", "abc", "5", "2026", "2026.13.01", "2026.02.30", "2025.02.29", "1.2.3.4", "0.0.0"])(
    "%j is not a date",
    (text) => expect(read(text, "mn")).toBeNull(),
  );

  it("reads back every date it writes, in 14 languages", { timeout: 20_000 }, () => {
    const styles: Intl.DateTimeFormatOptions[] = [
      { year: "numeric", month: "short", day: "numeric" },
      { year: "numeric", month: "long", day: "numeric" },
      { year: "numeric", month: "2-digit", day: "2-digit" },
    ];
    for (const locale of "mn en-US en-GB de fr es it pt-BR ru tr ja ko zh-CN ar-EG".split(" "))
      for (const o of styles)
        for (let i = 0; i < 24; i++) {
          const d = new Date(2020 + (i % 9), i % 12, 1 + i);
          const options = locale === "mn" ? o : { ...o, calendar: "gregory" };
          const text = dateFormatter(locale, options).format(d);
          expect([locale, text, read(text, locale)]).toEqual([
            locale,
            text,
            formatDate(d, "YYYY-MM-DD"),
          ]);
        }
  });
});

const setup = (props: DatePickerProps = {}) => {
  const onChange = vi.fn();
  render(
    <DatePicker
      editable
      label="Огноо"
      locale="mn"
      format="YYYY.MM.DD"
      onChange={onChange}
      {...props}
    />,
  );
  const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Огноо" });
  const type = (text: string) => fireEvent.change(input, { target: { value: text } });
  return { input, type, onChange };
};

describe("DatePicker editable", () => {
  it("Enter reads the date and writes it in the format", () => {
    const { input, type, onChange } = setup();
    type("2026 оны 12-р сарын 5");
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input.value).toBe("2026.12.05");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("leaving the field reads it too; emptying it clears the date", () => {
    const { input, type, onChange } = setup({ defaultValue: now });
    expect(input.value).toBe("2026.12.25");
    type("26/1/2");
    fireEvent.blur(input);
    expect(input.value).toBe("2026.01.02");
    type("");
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(input.value).toBe("");
  });

  it("keeps words it can't read, says so, and recovers", () => {
    const { input, type, onChange } = setup({ defaultValue: now });
    type("маргааш");
    fireEvent.blur(input);
    expect(input.value).toBe("маргааш");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText(/Огноог ингэж бичнэ үү: \d{4}\.\d\d\.\d\d/)).toBeTruthy();
    // the old date is not left under other words
    expect(onChange).toHaveBeenLastCalledWith(null);
    type("2026.12.26");
    expect(input.getAttribute("aria-invalid")).toBeNull();
    fireEvent.blur(input);
    expect(input.value).toBe("2026.12.26");
  });

  it("obeys the limits and unavailable days", () => {
    const { input, type, onChange } = setup({
      minValue: new Date(2026, 11, 10, 15),
      maxValue: new Date(2026, 11, 20),
      isDateUnavailable: (d) => d.getDate() === 15,
    });
    for (const bad of ["2026.12.09", "2026.12.21", "2026.12.15"]) {
      type(bad);
      fireEvent.blur(input);
      expect(screen.getByText("Энэ огноог сонгох боломжгүй")).toBeTruthy();
    }
    expect(onChange).not.toHaveBeenCalled();
    type("2026.12.10");
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("the calendar still works and gives focus back to what opened it", () => {
    const { input } = setup({ defaultValue: now });
    input.focus();
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.click(screen.getByRole("button", { name: /сарын 17,/ }));
    expect(input.value).toBe("2026.12.17");
    expect(document.activeElement).toBe(input);
    const button = screen.getByRole("button", { name: "Огноо сонгох" });
    fireEvent.click(button);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(document.activeElement).toBe(button);
  });

  it("a date set from outside replaces a draft", () => {
    const { rerender } = render(<DatePicker editable label="A" value={null} format="YYYY" />);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    fireEvent.change(input, { target: { value: "junk" } });
    fireEvent.blur(input);
    rerender(<DatePicker editable label="A" value={now} format="YYYY" />);
    expect(input.value).toBe("2026");
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });

  it("a parent's render with an equal date keeps the draft", () => {
    const field = () => <DatePicker editable label="A" value={new Date(2026, 11, 25)} />;
    const { rerender } = render(field());
    const input = screen.getByRole<HTMLInputElement>("textbox");
    fireEvent.change(input, { target: { value: "2026.1" } });
    rerender(field());
    expect(input.value).toBe("2026.1");
  });

  it("the down arrow doesn't close an open calendar", () => {
    const onOpenChange = vi.fn();
    const { input } = setup({ open: true, onOpenChange });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("a Form isn't submitted with words that aren't a date, and reset clears them", async () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <Form onSubmit={onSubmit}>
        <DatePicker editable name="due" label="Due" locale="en" />
        <Button type="submit">Save</Button>
      </Form>,
    );
    const input = screen.getByRole<HTMLInputElement>("textbox");
    fireEvent.change(input, { target: { value: "junk" } });
    fireEvent.blur(input);
    const form = container.querySelector("form")!;
    await act(async () => void fireEvent.submit(form));
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "dec 5 2026" } });
    fireEvent.blur(input);
    await act(async () => void fireEvent.submit(form));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(new FormData(form).get("due")).toBe("2026-12-05");
    await act(async () => form.reset());
    // the field clears just after the browser has reset the form
    await waitFor(() => expect(input.value).toBe(""));
  });
});
