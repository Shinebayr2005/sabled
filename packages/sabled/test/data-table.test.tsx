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
