import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { DataTable, type DataQuery } from "../src";

const columns = [{ key: "id", title: "Order", sortable: true }];
it("cancels obsolete searches and ignores stale responses", async () => {
  let release!: () => void;
  const loadPage = vi.fn(
    (q: DataQuery, signal: AbortSignal) =>
      new Promise<{ rows: { id: string }[]; total: number }>((resolve) => {
        const finish = () => resolve({ rows: [{ id: q.search || "old" }], total: 1 });
        if (!q.search && !signal.aborted) release = finish;
        else finish();
      }),
  );
  render(<DataTable columns={columns} loadPage={loadPage} debounceMs={0} />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "new" } });
  await screen.findByText("new");
  expect(loadPage.mock.calls[0][1].aborted).toBe(true);
  release();
  await waitFor(() => expect(screen.queryByText("old")).toBeNull());
});
it("retries failed loads and forwards sort and page to the loader", async () => {
  const loadPage = vi
    .fn(async (q: DataQuery) => ({ rows: [{ id: "row" + q.page }], total: 2 }))
    .mockRejectedValueOnce(new Error());
  render(<DataTable columns={columns} loadPage={loadPage} pageSize={1} />);
  fireEvent.click(await screen.findByText("Retry"));
  await screen.findByText("row1");
  fireEvent.click(screen.getByText("2"));
  await screen.findByText("row2");
  fireEvent.click(screen.getByText("Order"));
  await screen.findByText("row1");
  expect(loadPage.mock.calls[loadPage.mock.calls.length - 1][0].sort?.column).toBe("id");
});

const paged = async (q: DataQuery) => ({ rows: [{ id: "row" + q.page }], total: 4 });
it("preserves other pages when toggling select all and clears all through bulk actions", async () => {
  render(
    <DataTable
      columns={columns}
      loadPage={paged}
      pageSize={1}
      selectionMode="multiple"
      renderBulkActions={(keys, clear) => <button onClick={clear}>{keys.join(",")}</button>}
    />,
  );
  await screen.findByText("row1");
  const toggle = () => fireEvent.click(screen.getByLabelText("Select all rows"));
  toggle();
  fireEvent.click(screen.getByText("2"));
  await screen.findByText("row2");
  toggle();
  expect(screen.getByRole("button", { name: "row1,row2" })).toBeVisible();
  toggle();
  fireEvent.click(screen.getByRole("button", { name: "row1" }));
  expect(screen.queryByRole("button", { name: "row1" })).toBeNull();
});
it("resets pagination before requesting a different page size", async () => {
  const loadPage = vi.fn(paged);
  const view = render(<DataTable columns={columns} loadPage={loadPage} pageSize={1} />);
  await screen.findByText("row1");
  fireEvent.click(screen.getByText("2"));
  await screen.findByText("row2");
  view.rerender(<DataTable columns={columns} loadPage={loadPage} pageSize={2} />);
  await screen.findByText("row1");
  expect(loadPage.mock.calls.map(([q]) => [q.page, q.pageSize])).toEqual([
    [1, 1],
    [2, 1],
    [1, 2],
  ]);
});
it("respects controlled visibility, pin and minimum widths", async () => {
  const change = vi.fn();
  const fields = [...columns, { key: "status", title: "Status" }];
  const view = render(
    <DataTable
      columns={fields}
      loadPage={paged}
      columnLayout={{ hidden: ["status"], pinned: "id", widths: { id: 5 } }}
      onColumnLayoutChange={change}
      renderColumnControls={(_, update) => <button onClick={() => update({})}>Show</button>}
    />,
  );
  await screen.findByText("row1");
  expect(screen.getByRole("columnheader")).toHaveStyle({ position: "sticky", minWidth: "48px" });
  fireEvent.click(screen.getByText("Show"));
  expect(change).toHaveBeenCalledWith({});
  expect(screen.queryByText("Status")).toBeNull();
  view.rerender(<DataTable columns={fields} loadPage={paged} columnLayout={{}} />);
  expect(screen.getByText("Status")).toBeVisible();
});

it("does not render page cells for draft search edits and applies only the last query", async () => {
  const cell = vi.fn((row: { id: string }) => row.id);
  const loadPage = vi.fn(async ({ page, search }: DataQuery) => ({
    rows: [{ id: search || "page" + page }],
    total: 2,
  }));
  render(
    <DataTable
      columns={[{ ...columns[0], render: cell }]}
      loadPage={loadPage}
      pageSize={1}
      debounceMs={40}
    />,
  );
  await screen.findByText("page1");
  fireEvent.click(screen.getByText("2"));
  await screen.findByText("page2");
  const input = screen.getByRole("textbox");
  cell.mockClear();
  for (const value of ["a", "ab", "abc"]) fireEvent.change(input, { target: { value } });
  expect(cell).not.toHaveBeenCalled();
  expect(loadPage).toHaveBeenCalledTimes(2);
  await screen.findByText("abc");
  expect(loadPage.mock.calls.map(([q]) => [q.page, q.search])).toEqual([
    [1, ""],
    [2, ""],
    [1, "abc"],
  ]);
});

it("reports busy and loading while a page is pending", async () => {
  render(<DataTable columns={columns} loadPage={paged} />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading");
  expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
  await screen.findByText("row1");
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByRole("table")).not.toHaveAttribute("aria-busy");
});
