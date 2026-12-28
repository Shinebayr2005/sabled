import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { Table } from "../src";
import type { TableColumn } from "../src";
import { axeViolations } from "./axe";

interface Row {
  id: number;
  name: string;
}
const rowsOf = (n: number): Row[] =>
  Array.from({ length: n }, (_, i) => ({ id: i, name: `Row ${i}` }));
const many = rowsOf(100_000);
const columns: TableColumn<Row>[] = [
  { key: "id", title: "Id", width: 80, sortable: true },
  { key: "name", title: "Name" },
];
const base = { "aria-label": "Rows", columns, data: many, virtual: true };
const bodyRows = () =>
  [...document.querySelectorAll<HTMLElement>("tbody > tr[aria-rowindex]")].map(
    (r) => r.innerText ?? r.textContent,
  );
const shown = () =>
  [...document.querySelectorAll("tbody > tr[aria-rowindex]")].map((r) =>
    Number(r.getAttribute("aria-rowindex")),
  );
const scroller = () => document.querySelector("table")!.parentElement!;
const scrollTo = (top: number) => {
  scroller().scrollTop = top;
  fireEvent.scroll(scroller());
};
const height = () =>
  [...document.querySelectorAll<HTMLElement>("[data-spacer] td")].reduce(
    (sum, td) => sum + parseFloat(td.style.height),
    0,
  );

// jsdom has no layout: every row counts as 45px high in a box of 480px
describe("Table: virtual", () => {
  it("draws only the rows in view and says how many there are", async () => {
    render(<Table {...base} data={many.slice(0, 5000)} />);
    expect(screen.getByRole("table")).toHaveAttribute("aria-rowcount", "5001");
    expect(shown().length).toBeLessThan(60);
    expect(shown()[0]).toBe(2);
    expect(height()).toBe((5000 - shown().length) * 45);
    expect(await axeViolations()).toEqual([]);
  });

  it("moves with the scroll, to the end and back", () => {
    render(<Table {...base} />);
    for (const top of [45 * 50_000, 45 * 100_000 - 480, 0]) {
      scrollTo(top);
      const first = Math.floor(top / 45) + 2;
      expect(shown()).toContain(first);
      expect(shown()).toContain(Math.min(100_001, first + 10));
      expect(shown().length).toBeLessThan(60);
      // a height is written with six digits
      expect(Math.abs(height() - (100_000 - shown().length) * 45)).toBeLessThan(20);
    }
  });

  it("doesn't draw again for every pixel", () => {
    const draw = vi.fn((row: Row) => row.name);
    render(<Table {...base} columns={[{ key: "n", title: "N", render: draw }]} />);
    draw.mockClear();
    for (let top = 0; top < 200; top += 5) scrollTo(top);
    expect(draw).not.toHaveBeenCalled();
    scrollTo(3000);
    expect(draw.mock.calls.length).toBeLessThan(60);
  });

  it("selects all rows, also those that aren't drawn, and keeps it while scrolling", () => {
    const onSelectionChange = vi.fn();
    render(<Table {...base} selectionMode="multiple" onSelectionChange={onSelectionChange} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(onSelectionChange.mock.lastCall![0]).toHaveLength(100_000);
    scrollTo(45 * 70_000);
    expect(screen.getByRole("checkbox", { name: "Select 70000" })).toBeChecked();
    fireEvent.click(screen.getByRole("checkbox", { name: "Select 70000" }));
    expect(onSelectionChange.mock.lastCall![0]).toHaveLength(99_999);
    expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBePartiallyChecked();
  });

  it("sorts where it stands, and shows the last rows when the data gets shorter", () => {
    const { rerender } = render(<Table {...base} />);
    scrollTo(45 * 100_000 - 480);
    fireEvent.click(screen.getByRole("button", { name: "Id" }));
    fireEvent.click(screen.getByRole("button", { name: "Id" }));
    expect(bodyRows().slice(-1)[0]).toContain("Row 0");
    rerender(<Table {...base} data={many.slice(0, 40)} />);
    expect(shown().length).toBeGreaterThan(10);
    expect(shown().slice(-1)[0]).toBe(41);
    rerender(<Table {...base} data={[]} emptyContent="Nothing" />);
    expect(screen.getByText("Nothing")).toBeInTheDocument();
    expect(document.querySelector("[data-spacer]")).toBeNull();
    rerender(<Table {...base} data={many.slice(0, 3)} />);
    expect(shown()).toEqual([2, 3, 4]);
  });

  it("hands the focus to the table when the focused row scrolls away", () => {
    render(
      <Table {...base} onRowAction={() => {}} expandedRowRender={() => <button>In</button>} />,
    );
    const row = document.querySelector<HTMLElement>("tbody > tr[aria-rowindex='3']")!;
    fireEvent.click(within(row).getByRole("button"));
    screen.getByRole("button", { name: "In" }).focus();
    scrollTo(200);
    expect(screen.getByRole("button", { name: "In" })).toHaveFocus();
    scrollTo(45 * 1000);
    expect(row.isConnected).toBe(false);
    expect(scroller()).toHaveFocus();
  });

  it("counts totals and keeps your own size", () => {
    render(
      <Table
        {...base}
        showHeader={false}
        className="max-h-60"
        styles={{ table: { minWidth: 900 } }}
        summary={(rows) => ({ name: `${rows.length} rows` })}
      />,
    );
    const table = screen.getByRole("table");
    expect(table).toHaveAttribute("aria-rowcount", "100002");
    expect(table.style.minWidth).toBe("900px");
    expect(document.querySelector("tfoot tr")).toHaveAttribute("aria-rowindex", "100002");
    const wrapper = scroller().parentElement!;
    expect(wrapper).toHaveClass("max-h-60");
    expect(wrapper).not.toHaveClass("max-h-[480px]");
  });

  it("renders the first rows on the server", () => {
    const html = renderToString(<Table {...base} />);
    expect(html).toContain("Row 0");
    expect(html).not.toContain("Row 100<");
    expect(html.length).toBeLessThan(60_000);
  });

  it("an ordinary table still shows data that was changed in place", () => {
    const data = rowsOf(2);
    const table = () => (
      <Table
        {...base}
        virtual={false}
        data={data}
        selectionMode="multiple"
        summary={(rows) => ({ name: `${rows.length} rows` })}
      />
    );
    const { rerender } = render(table());
    data.push({ id: 7, name: "Late" });
    rerender(table());
    fireEvent.click(screen.getByRole("checkbox", { name: "Select 7" }));
    expect(screen.getByRole("checkbox", { name: "Select 7" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Select 0" })).not.toBeChecked();
    expect(screen.getByText("3 rows")).toBeInTheDocument();
  });

  it("leaves an ordinary table as it was", () => {
    const { container } = render(<Table {...base} virtual={false} data={rowsOf(100)} />);
    expect(container.querySelectorAll("tbody tr")).toHaveLength(100);
    expect(container.querySelector("[aria-rowindex], [aria-rowcount], [data-spacer]")).toBeNull();
  });
});
