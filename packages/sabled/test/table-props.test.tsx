import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataTable, Table } from "../src";
import type { TableColumn } from "../src";
import { axeViolations } from "./axe";

interface Order {
  id: string;
  name: string;
  total: number;
  late?: boolean;
}
const orders: Order[] = [
  { id: "a", name: "Desk", total: 300 },
  { id: "b", name: "Lamp", total: 40, late: true },
  { id: "c", name: "Chair", total: 120 },
];
const columns: TableColumn<Order>[] = [
  { key: "name", title: "Item", sortable: true },
  { key: "total", title: "Total", sortable: true, align: "end" },
];
const base = { "aria-label": "Orders", columns, data: orders };
const details = (name: string) => screen.getByRole("button", { name: `Details of ${name}` });
const firstCells = () =>
  [...document.querySelectorAll("tbody > tr")].map((r) => r.querySelector("td")!.textContent);

afterEach(() => vi.useRealTimers());

describe("Table: expandable rows", () => {
  it("opens and closes the details of a row, and ties the button to them", () => {
    vi.useFakeTimers();
    const onExpandedChange = vi.fn();
    render(
      <Table
        {...base}
        expandedRowRender={(o, i) => `${o.name} details ${i}`}
        onExpandedChange={onExpandedChange}
      />,
    );
    expect(screen.queryByText(/details \d/)).toBeNull();
    expect(details("Lamp")).toHaveAttribute("aria-expanded", "false");
    expect(details("Lamp")).not.toHaveAttribute("aria-controls");

    fireEvent.click(details("Lamp"));
    expect(onExpandedChange).toHaveBeenLastCalledWith(["b"]);
    expect(details("Lamp")).toHaveAttribute("aria-expanded", "true");
    const row = document.getElementById(details("Lamp").getAttribute("aria-controls")!)!;
    expect(row).toHaveTextContent("Lamp details 1");
    expect(row.querySelector("td")).toHaveAttribute("colspan", "3");

    fireEvent.click(details("Desk"));
    expect(onExpandedChange).toHaveBeenLastCalledWith(["b", "a"]);

    // on its way out: still drawn, but out of reach
    fireEvent.click(details("Lamp"));
    expect(onExpandedChange).toHaveBeenLastCalledWith(["a"]);
    expect(row).toBeInTheDocument();
    expect(row).toHaveAttribute("inert");
    // turned around halfway, it stays
    fireEvent.click(details("Lamp"));
    act(() => vi.advanceTimersByTime(1000));
    expect(row).toBeInTheDocument();
    expect(row).not.toHaveAttribute("inert");
    fireEvent.click(details("Lamp"));
    act(() => vi.advanceTimersByTime(1000));
    expect(row).not.toBeInTheDocument();
  });

  it("gives a button only to rows that have details", () => {
    render(
      <Table
        {...base}
        expandedRowRender={() => "More"}
        rowExpandable={(o) => !!o.late}
        defaultExpandedKeys={["a", "b"]}
      />,
    );
    expect(screen.getAllByRole("button", { name: /^Details of/ })).toHaveLength(1);
    expect(screen.getAllByText("More")).toHaveLength(1);
  });

  it("can be controlled, and keeps details with their row when sorted", async () => {
    const onExpandedChange = vi.fn();
    render(
      <Table
        {...base}
        expandedRowRender={(o) => `About ${o.name}`}
        expandedKeys={["a"]}
        onExpandedChange={onExpandedChange}
      />,
    );
    await userEvent.click(details("Chair"));
    expect(onExpandedChange).toHaveBeenLastCalledWith(["a", "c"]);
    expect(screen.queryByText("About Chair")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Item" }));
    const about = screen.getByText("About Desk").closest("tr")!;
    expect(about.previousElementSibling).toHaveTextContent("Desk");
  });

  it("doesn't select or act on the row, and draws only the row that changed", async () => {
    const onRowAction = vi.fn();
    const seen: string[] = [];
    const watched: TableColumn<Order>[] = [
      { key: "name", title: "Item", render: (o) => (seen.push(o.name), o.name) },
    ];
    render(
      <Table
        aria-label="Orders"
        columns={watched}
        data={orders}
        expandedRowRender={() => <button>Refund</button>}
        onRowAction={onRowAction}
      />,
    );
    seen.length = 0;
    await userEvent.click(details("Lamp"));
    await userEvent.click(screen.getByRole("button", { name: "Refund" }));
    expect(onRowAction).not.toHaveBeenCalled();
    expect(seen).toEqual(["Lamp"]);
  });

  it("keeps the stripes in step when details are open", () => {
    render(<Table {...base} striped expandedRowRender={() => "x"} defaultExpandedKeys={["a"]} />);
    const striped = [...document.querySelectorAll("tbody > tr")]
      .filter((r) => r.classList.contains("bg-default-50"))
      .map((r) => r.children[1].textContent);
    expect(striped).toEqual(["Lamp"]);
  });
});

describe("Table: totals, footer and header", () => {
  it("draws one or several lines of totals from the rows shown", async () => {
    const sum = (rows: readonly Order[]) => rows.reduce((n, o) => n + o.total, 0);
    const { rerender } = render(
      <Table
        {...base}
        selectionMode="multiple"
        expandedRowRender={() => "x"}
        summary={(rows) => ({ name: "Total", total: sum(rows) })}
      />,
    );
    const line = screen.getByRole("rowheader", { name: "Total" }).closest("tr")!;
    expect(line.children).toHaveLength(4);
    expect(within(line).getByRole("cell", { name: "460" })).toHaveClass("text-end");
    expect(await axeViolations()).toEqual([]);

    rerender(
      <Table
        {...base}
        summary={(rows) => [
          { name: "Net", total: sum(rows) },
          { name: "Tax", total: 0 },
        ]}
      />,
    );
    expect(document.querySelectorAll("tfoot tr")).toHaveLength(2);
    expect(screen.getByRole("cell", { name: "0" })).toBeInTheDocument();

    const summary = vi.fn(() => ({}));
    rerender(<Table {...base} data={[]} summary={summary} />);
    expect(document.querySelector("tfoot")).toBeNull();
    expect(summary).not.toHaveBeenCalled();
  });

  it("shows a footer outside the table, and none for an empty value", () => {
    const { rerender } = render(<Table {...base} footer="Updated today" />);
    expect(screen.getByText("Updated today").closest("table")).toBeNull();
    rerender(<Table {...base} footer={0} classNames={{ footer: "foot" }} />);
    expect(document.querySelector(".foot")).toHaveTextContent("0");
    rerender(<Table {...base} footer={false} classNames={{ footer: "foot" }} />);
    expect(document.querySelector(".foot")).toBeNull();
  });

  it("hides the header but keeps the column names", async () => {
    render(
      <Table
        {...base}
        showHeader={false}
        selectionMode="multiple"
        expandedRowRender={() => "x"}
        defaultSortDescriptor={{ column: "total", direction: "ascending" }}
      />,
    );
    expect(screen.getByRole("columnheader", { name: "Total" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(screen.getAllByRole("columnheader")).toHaveLength(4);
    // nothing in it takes focus
    expect(document.querySelector("thead button, thead input")).toBeNull();
    expect(await axeViolations()).toEqual([]);
  });

  it("gives the header row your attributes", () => {
    const onContextMenu = vi.fn();
    render(
      <Table
        {...base}
        onHeaderRow={(cols) => ({ onContextMenu, title: `${cols.length} columns` })}
      />,
    );
    const row = screen.getAllByRole("row")[0];
    fireEvent.contextMenu(row);
    expect(onContextMenu).toHaveBeenCalledOnce();
    expect(row).toHaveAttribute("title", "2 columns");
  });
});

describe("Table: rows and sort order", () => {
  it("styles rows by their data, over the table's own classes", () => {
    const { rerender } = render(
      <Table
        {...base}
        striped
        rowClassName={(o, i) => (o.late ? `bg-danger-50 row-${i}` : undefined)}
      />,
    );
    const row = document.querySelector(".row-1")!;
    expect(row).toHaveTextContent("Lamp");
    expect(row).toHaveClass("bg-danger-50");
    expect(row).not.toHaveClass("bg-default-50");
    rerender(<Table {...base} rowClassName="mine" />);
    expect(document.querySelectorAll("tr.mine")).toHaveLength(3);
  });

  it("follows sortDirections, a column's own before the table's", async () => {
    const onSortChange = vi.fn();
    render(
      <Table
        {...base}
        columns={[columns[0], { ...columns[1], sortDirections: ["descending"] }]}
        sortDirections={["descending", "ascending"]}
        onSortChange={onSortChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Item" }));
    expect(firstCells()).toEqual(["Lamp", "Desk", "Chair"]);
    await userEvent.click(screen.getByRole("button", { name: "Item" }));
    expect(firstCells()).toEqual(["Chair", "Desk", "Lamp"]);
    const total = screen.getByRole("button", { name: "Total" });
    await userEvent.click(total);
    await userEvent.click(total);
    expect(onSortChange).toHaveBeenCalledTimes(3);
    expect(onSortChange).toHaveBeenLastCalledWith({ column: "total", direction: "descending" });
  });

  it("falls back to both directions for an empty list", async () => {
    render(<Table {...base} sortDirections={[]} />);
    await userEvent.click(screen.getByRole("button", { name: "Item" }));
    expect(firstCells()).toEqual(["Chair", "Desk", "Lamp"]);
  });
});

it("DataTable passes them on", async () => {
  const loadPage = async () => ({ rows: orders, total: 3 });
  render(
    <DataTable
      aria-label="Orders"
      columns={columns}
      loadPage={loadPage}
      expandedRowRender={(o) => `About ${o.name}`}
      summary={(rows) => ({ name: `${rows.length} orders` })}
    />,
  );
  await screen.findByRole("rowheader", { name: "3 orders" });
  await userEvent.click(details("Lamp"));
  expect(screen.getByText("About Lamp")).toBeInTheDocument();
});

it("marks only the pinned column's cells, so they can follow the color of their row", () => {
  render(<Table {...base} columns={[columns[0], { ...columns[1], pinned: true }]} />);
  const marked = [...document.querySelectorAll("tbody .sb-table-pinned")];
  expect(marked.map((c) => c.textContent)).toEqual(["300", "40", "120"]);
  // an inline background would cover the row's color
  expect((marked[0] as HTMLElement).style.background).toBe("");
  expect((marked[0] as HTMLElement).style.position).toBe("sticky");
});
