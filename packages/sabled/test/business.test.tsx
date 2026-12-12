import React from "react";
import { it, expect, vi } from "vitest";
import { render, fireEvent, screen, waitFor, act } from "@testing-library/react";
import {
  DataTable,
  DrawerForm,
  Editable,
  Input,
  Form,
  FormBuilder,
  Kanban,
  SavedViews,
  FilterBar,
  Scheduler,
  exportCSV,
  type DataQuery,
} from "../src";
it("resets the server page, cancels old filters and ignores stale data", async () => {
  const calls: { query: DataQuery; signal: AbortSignal }[] = [];
  let finish!: (v: { rows: { id: string }[]; total: number }) => void;
  const load = vi.fn((query: DataQuery, signal: AbortSignal) => {
    calls.push({ query, signal });
    return query.page === 2
      ? new Promise<{ rows: { id: string }[]; total: number }>((r) => {
          finish = r;
        })
      : Promise.resolve({ rows: [{ id: String(query.filters?.status) }], total: 2 });
  });
  const table = (status: string) => (
    <DataTable
      columns={[{ key: "id", title: "ID" }]}
      pageSize={1}
      filters={{ status }}
      loadPage={load}
    />
  );
  const { rerender } = render(table("old"));
  await screen.findByText("old");
  fireEvent.click(screen.getByText("2"));
  await waitFor(() => expect(calls[calls.length - 1]?.query.page).toBe(2));
  const signal = calls[calls.length - 1]!.signal;
  rerender(table("paid"));
  await screen.findByText("paid");
  expect(signal.aborted).toBe(true);
  expect(calls[calls.length - 1]?.query.page).toBe(1);
  await act(async () => finish({ rows: [{ id: "stale" }], total: 2 }));
  expect(screen.queryByText("stale")).toBeNull();
  const count = calls.length;
  rerender(table("paid"));
  expect(calls).toHaveLength(count);
});
it("quotes CSV, preserves negative numbers and guards formula strings", async () => {
  const csv = exportCSV(
    [
      { name: 'Дорж,"A"\nB', cost: -10 },
      { name: " =1+1", cost: 0 },
    ],
    [
      { title: "Name", value: (r) => r.name },
      { title: "Cost", value: (r) => r.cost },
    ],
  );
  const file = await new Promise<string>((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.readAsText(csv);
  });
  expect(file).toBe('"Name","Cost"\r\n"Дорж,""A""\nB","-10"\r\n"\' =1+1","0"');
});
it("prevents duplicate saves while validating", async () => {
  let resolve!: () => void;
  const validate = vi.fn(
    () =>
      new Promise<void>((done) => {
        resolve = done;
      }),
  );
  const save = vi.fn();
  const { container } = render(
    <Form validate={validate} onSubmit={save}>
      <Input name="a" />
    </Form>,
  );
  fireEvent.submit(container.querySelector("form")!);
  fireEvent.submit(container.querySelector("form")!);
  expect(validate).toHaveBeenCalledTimes(1);
  await act(async () => resolve());
  expect(save).toHaveBeenCalledTimes(1);
});
it("keeps the failed draft for retry and restores on Escape", async () => {
  const save = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue(undefined);
  render(<Editable defaultValue="Ana" onSave={save} />);
  fireEvent.click(screen.getByRole("button"));
  const input = screen.getByRole("textbox");
  fireEvent.change(input, { target: { value: "New" } });
  fireEvent.keyDown(input, { key: "Enter" });
  await screen.findByRole("alert");
  expect(input).toHaveValue("New");
  fireEvent.keyDown(input, { key: "Escape" });
  expect(screen.getByText("Ana")).toBeVisible();
});
it("keeps drawer open for field errors", async () => {
  const close = vi.fn();
  render(
    <DrawerForm open title="Edit" onSave={async () => ({ name: "Taken" })} onOpenChange={close}>
      <Input label="Name" name="name" />
    </DrawerForm>,
  );
  fireEvent.click(screen.getByText("Save"));
  await screen.findByText("Taken");
  expect(close).not.toHaveBeenCalled();
});
it("omits hidden values after changing an earlier answer", () => {
  const save = vi.fn();
  render(
    <FormBuilder
      defaultValues={{ kind: "team", name: "Secret" }}
      steps={[
        {
          title: "First",
          fields: [
            { name: "kind", label: "Kind" },
            { name: "name", label: "Name", when: { field: "kind", equals: "team" } },
          ],
        },
        { title: "Last", fields: [] },
      ]}
      onSave={save}
    />,
  );
  fireEvent.change(screen.getByLabelText("Kind"), { target: { value: "solo" } });
  fireEvent.click(screen.getByText("Next"));
  fireEvent.click(screen.getByText("Submit"));
  expect(save).toHaveBeenCalledWith({ kind: "solo" });
});
it("keeps events across midnight, excluding events ending at midnight", () => {
  const date = new Date(2026, 3, 8);
  render(
    <Scheduler
      date={date}
      onDateChange={() => {}}
      events={[
        { id: "a", title: "Night", start: new Date(+date - 1000), end: new Date(+date + 1000) },
        { id: "b", title: "Prior", start: new Date(+date - 1000), end: date },
      ]}
    />,
  );
  expect(screen.getByText("Night")).toBeVisible();
  expect(screen.queryByText("Prior")).toBeNull();
});
it("applies a saved layout and clears filters", () => {
  const apply = vi.fn(),
    clear = vi.fn();
  const view = { layout: { hidden: ["cost"] }, filters: { n: 0 } };
  render(
    <>
      <SavedViews views={{ Mine: view }} current={view} onChange={() => {}} onApply={apply} />
      <FilterBar
        value={view.filters}
        onChange={clear}
        fields={[{ type: "number", label: "Amount", key: "n" }]}
      />
    </>,
  );
  fireEvent.click(screen.getByText("Mine"));
  expect(apply).toHaveBeenCalledWith(view);
  fireEvent.click(screen.getByText("Clear all"));
  expect(clear).toHaveBeenCalledWith({});
});
it("moves a card by dragging between lanes", () => {
  const move = vi.fn();
  render(
    <Kanban
      columns={[
        { key: "a", title: "One" },
        { key: "b", title: "Two" },
      ]}
      cards={[{ id: "x", column: "a", title: "Plan" }]}
      onMove={move}
    />,
  );
  fireEvent.dragStart(screen.getByRole("article"), { dataTransfer: { setData: vi.fn() } });
  fireEvent.drop(screen.getByRole("region", { name: "Two" }));
  expect(move).toHaveBeenCalledWith("x", "b");
});
