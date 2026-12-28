/** Every component that takes a list: nothing in it, then 10,000 entries. */
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import * as S from "../src";

const noop = () => {};
const list = <T,>(n: number, make: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => make(i));
const names = (n: number) => list(n, (i) => `Item ${i}`);
const options = (n: number) => list(n, (i) => ({ value: `v${i}`, label: `Item ${i}` }));
const values = (n: number) => list(n, (i) => (i * 7919) % 1000);
const series = (n: number) => [{ name: "A", values: values(n) }];
const day = new Date(2026, 11, 25, 9);

const LISTS: Record<string, (n: number) => React.ReactElement> = {
  Select: (n) => <S.Select label="s" options={options(n)} />,
  "Select, all chosen": (n) => (
    <S.Select
      label="s"
      options={options(n)}
      multiple
      searchable
      defaultValue={options(n).map((o) => o.value)}
    />
  ),
  Combobox: (n) => <S.Combobox label="s" options={options(n)} />,
  Table: (n) => (
    <S.Table
      aria-label="t"
      columns={[{ key: "n", title: "N", sortable: true }]}
      data={list(n, (id) => ({ id, n: `Row ${id}` }))}
      selectionMode="multiple"
    />
  ),
  Tree: (n) => (
    <S.Tree aria-label="t" data={list(n, (i) => ({ key: `${i}`, label: `Item ${i}` }))} />
  ),
  TreeSelect: (n) => (
    <S.TreeSelect label="t" data={list(n, (i) => ({ key: `${i}`, label: `Item ${i}` }))} />
  ),
  "Tree, all chosen": (n) => (
    <S.Tree
      aria-label="t"
      data={list(n, (i) => ({ key: `${i}`, label: `Item ${i}` }))}
      selectionMode="multiple"
      defaultSelectedKeys={list(n, String)}
    />
  ),
  Cascader: (n) => <S.Cascader label="c" options={options(n)} />,
  Transfer: (n) => (
    <S.Transfer options={options(n)} defaultValue={options(n / 2).map((o) => o.value)} />
  ),
  VirtualList: (n) => (
    <S.VirtualList count={n} itemHeight={20} height={200} aria-label="v">
      {(i) => i}
    </S.VirtualList>
  ),
  Dropdown: (n) => (
    <S.Dropdown items={list(n, (i) => ({ key: `${i}`, label: `Item ${i}` }))} defaultOpen>
      <button>m</button>
    </S.Dropdown>
  ),
  CommandPalette: (n) => (
    <S.CommandPalette
      open
      onOpenChange={noop}
      commands={list(n, (i) => ({ key: `${i}`, label: `Item ${i}` }))}
    />
  ),
  Kanban: (n) => (
    <S.Kanban
      columns={[{ key: "a", title: "A" }]}
      cards={list(n, (i) => ({ id: `${i}`, column: "a", title: `Card ${i}` }))}
      onMove={noop}
    />
  ),
  Scheduler: (n) => (
    <S.Scheduler
      date={day}
      onDateChange={noop}
      events={list(n, (i) => ({
        id: `${i}`,
        title: `E${i}`,
        start: new Date(day.getTime() + i * 3_600_000),
        end: new Date(day.getTime() + (i + 1) * 3_600_000),
      }))}
    />
  ),
  SortableList: (n) => (
    <S.SortableList items={names(n)} getKey={(x) => x} onReorder={noop}>
      {(x) => <span>{x}</span>}
    </S.SortableList>
  ),
  Timeline: (n) => <S.Timeline items={list(n, (i) => ({ title: `Item ${i}` }))} />,
  Lightbox: (n) => (
    <S.Lightbox open onOpenChange={noop} images={list(n, (i) => ({ src: `/${i}.png` }))} />
  ),
  Pagination: (n) => <S.Pagination total={n} />,
  Sparkline: (n) => <S.Sparkline aria-label="c" data={values(n)} />,
  BarList: (n) => <S.BarList data={list(n, (i) => ({ name: `Item ${i}`, value: i }))} />,
  DonutChart: (n) => (
    <S.DonutChart aria-label="c" data={list(n, (i) => ({ name: `Item ${i}`, value: i }))} />
  ),
  FunnelChart: (n) => (
    <S.FunnelChart aria-label="c" stages={list(n, (i) => ({ name: `Item ${i}`, value: n - i }))} />
  ),
  LineChart: (n) => <S.LineChart aria-label="c" labels={names(n)} series={series(n)} />,
  AreaChart: (n) => <S.AreaChart aria-label="c" labels={names(n)} series={series(n)} />,
  BarChart: (n) => <S.BarChart aria-label="c" labels={names(n)} series={series(n)} />,
  StackedBarChart: (n) => <S.StackedBarChart aria-label="c" labels={names(n)} series={series(n)} />,
  CompositeChart: (n) => (
    <S.CompositeChart
      aria-label="c"
      labels={names(n)}
      series={[{ name: "A", type: "bar", values: values(n) }]}
    />
  ),
  RadarChart: (n) => <S.RadarChart aria-label="c" labels={names(n)} series={series(n)} />,
  ScatterChart: (n) => (
    <S.ScatterChart
      aria-label="c"
      series={[{ name: "A", points: list(n, (i) => ({ x: i, y: (i * 7919) % 1000 })) }]}
    />
  ),
  Heatmap: (n) => (
    <S.Heatmap
      aria-label="c"
      columns={names(10)}
      rows={list(n / 10, (i) => ({ name: `Row ${i}`, values: values(10) }))}
    />
  ),
};

const press = () => {
  const el = document.querySelector<HTMLElement>(
    "input:not([type=checkbox]), [role=combobox], [role=listbox], [role=tree], button",
  );
  if (!el) return;
  fireEvent.click(el);
  if (el instanceof HTMLInputElement) fireEvent.change(el, { target: { value: "9" } });
  for (const key of ["ArrowDown", "End", "Home"]) fireEvent.keyDown(el, { key });
};

describe.each(Object.entries(LISTS))("%s", (_, make) => {
  it.each([0, 1, 10_000])(
    "%i entries",
    (n) => {
      const error = vi.spyOn(console, "error").mockImplementation(noop);
      const t0 = performance.now();
      const view = render(make(n));
      const t1 = performance.now();
      press();
      const t2 = performance.now();
      expect(document.body.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
      const nodes = document.querySelectorAll("*").length;
      view.rerender(make(1));
      view.unmount();
      if (process.env.STRESS_TIMES && n > 1)
        process.stdout.write(`TIME ${_} ${Math.round(t1 - t0)} ${Math.round(t2 - t1)} ${nodes}\n`);
      expect(error.mock.calls).toEqual([]);
      error.mockRestore();
    },
    15_000,
  );
});

/** The virtual table with 100,000 rows, through everything that touches them all. */
describe("virtual Table with 100,000 rows", () => {
  const data = list(100_000, (id) => ({ id, n: `Row ${(id * 7919) % 100_000}` }));
  const columns = [
    { key: "id", title: "Id", sortable: true },
    { key: "n", title: "N", sortable: true },
  ];

  it("sorts, selects, expands, scrolls at random and swaps its data", () => {
    const error = vi.spyOn(console, "error").mockImplementation(noop);
    const table = (rows: typeof data) => (
      <S.Table
        aria-label="t"
        virtual
        columns={columns}
        data={rows}
        selectionMode="multiple"
        expandedRowRender={(row) => row.n}
        summary={(all) => ({ id: all.length })}
      />
    );
    const view = render(table(data));
    const box = document.querySelector("table")!.parentElement!;
    let seed = 42;
    const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const check = (total: number) => {
      const rows = [...document.querySelectorAll("tbody > tr[aria-rowindex]")];
      const at = rows.map((row) => Number(row.getAttribute("aria-rowindex")));
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.length).toBeLessThan(80);
      expect(at).toEqual(at.map((_, i) => at[0] + i));
      expect(at[at.length - 1]).toBeLessThanOrEqual(total + 1);
      expect(document.body.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
    };
    check(data.length);
    for (let step = 0; step < 60; step++) {
      box.scrollTop = random(100_000 * 45);
      fireEvent.scroll(box);
      check(data.length);
      const buttons = document.querySelectorAll<HTMLElement>("tbody button, tbody input");
      fireEvent.click(buttons[random(buttons.length)]);
      if (step % 20 === 10) fireEvent.click(document.querySelectorAll("th button")[random(2)]);
      if (step % 20 === 15) fireEvent.click(document.querySelector("th input")!);
      check(data.length);
    }
    for (const total of [99_999, 12, 1, 50_000, 100_000]) {
      view.rerender(table(data.slice(0, total)));
      check(total);
    }
    view.unmount();
    expect(error.mock.calls).toEqual([]);
    error.mockRestore();
  }, 30_000);
});
