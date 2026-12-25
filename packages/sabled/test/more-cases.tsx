/** Components base-cases.tsx leaves out: charts, overlays that need state, parts of others. */
import React from "react";
import * as S from "../src";
import type { Factory } from "./base-cases";

const noop = () => {};
const labels = ["Jan", "Feb", "Mar"];
const series = [
  { name: "A", values: [1, 2, 3] },
  { name: "B", values: [3, null, 1] },
];
const mixed = [
  { name: "A", type: "bar" as const, values: [1, 2, 3] },
  { name: "B", type: "line" as const, values: [3, 2, 1] },
];
const view = { filters: {} };
const day = new Date(2026, 11, 25, 9);

export const MORE: Record<string, Factory> = {
  AccordionItem: (p) => (
    <S.Accordion>
      <S.AccordionItem id="a" title="A" {...p}>
        Body
      </S.AccordionItem>
    </S.Accordion>
  ),
  LineChart: (p) => <S.LineChart aria-label="c" labels={labels} series={series} {...p} />,
  AreaChart: (p) => <S.AreaChart aria-label="c" labels={labels} series={series} {...p} />,
  BarChart: (p) => <S.BarChart aria-label="c" labels={labels} series={series} {...p} />,
  CompositeChart: (p) => <S.CompositeChart aria-label="c" labels={labels} series={mixed} {...p} />,
  StackedBarChart: (p) => (
    <S.StackedBarChart aria-label="c" labels={labels} series={series} {...p} />
  ),
  FunnelChart: (p) => (
    <S.FunnelChart
      aria-label="c"
      stages={[
        { name: "A", value: 5 },
        { name: "B", value: 2 },
      ]}
      {...p}
    />
  ),
  Heatmap: (p) => (
    <S.Heatmap
      aria-label="c"
      columns={labels}
      rows={[{ name: "A", values: [1, null, 3] }]}
      {...p}
    />
  ),
  RadarChart: (p) => (
    <S.RadarChart
      aria-label="c"
      labels={labels}
      series={[{ name: "A", values: [1, 2, 3] }]}
      {...p}
    />
  ),
  GaugeChart: (p) => <S.GaugeChart aria-label="c" value={40} {...p} />,
  ScatterChart: (p) => (
    <S.ScatterChart
      aria-label="c"
      series={[
        {
          name: "A",
          points: [
            { x: 1, y: 2 },
            { x: 3, y: 1 },
          ],
        },
      ]}
      {...p}
    />
  ),
  Transition: (p) => (
    <S.Transition show {...p}>
      <div>x</div>
    </S.Transition>
  ),
  Confirm: (p) => <S.Confirm title="Sure?" {...p} />,
  DataTable: (p) => (
    <S.DataTable
      aria-label="t"
      columns={[{ key: "n", title: "N" }]}
      loadPage={() => new Promise<never>(noop)}
      {...p}
    />
  ),
  DragHandle: (p) => <S.DragHandle {...p} />,
  Drawer: (p) => (
    <S.Drawer open title="D" onClose={noop} {...p}>
      x
    </S.Drawer>
  ),
  DrawerForm: (p) => (
    <S.DrawerForm open title="D" onOpenChange={noop} onSave={noop} {...p}>
      <S.Input name="a" label="A" />
    </S.DrawerForm>
  ),
  Dropdown: (p) => (
    <S.Dropdown
      items={[
        { key: "a", label: "A" },
        { key: "b", label: "B", disabled: true },
      ]}
      {...p}
    >
      <button>m</button>
    </S.Dropdown>
  ),
  ErrorFallback: (p) => <S.ErrorFallback error={new Error("x")} reset={noop} {...p} />,
  FilterBar: (p) => (
    <S.FilterBar
      fields={[{ key: "q", label: "Q", type: "number" }]}
      value={{}}
      onChange={noop}
      {...p}
    />
  ),
  BackTop: (p) => <S.BackTop {...p} />,
  Form: (p) => (
    <S.Form {...p}>
      <S.Input name="a" label="A" />
    </S.Form>
  ),
  FormBuilder: (p) => (
    <S.FormBuilder
      steps={[{ title: "One", fields: [{ name: "a", label: "A" }] }]}
      onSave={noop}
      {...p}
    />
  ),
  GridItem: (p) => (
    <S.Grid>
      <S.GridItem {...p}>a</S.GridItem>
    </S.Grid>
  ),
  Lightbox: (p) => (
    <S.Lightbox open images={[{ src: "/a.png" }, { src: "/b.png" }]} onOpenChange={noop} {...p} />
  ),
  InputAddon: (p) => (
    <S.InputGroup>
      <S.InputAddon {...p}>@</S.InputAddon>
      <S.Input aria-label="i" />
    </S.InputGroup>
  ),
  Kanban: (p) => (
    <S.Kanban
      columns={[
        { key: "a", title: "A" },
        { key: "b", title: "B" },
      ]}
      cards={[{ id: "1", column: "a", title: "One" }]}
      onMove={noop}
      {...p}
    />
  ),
  ListItem: (p) => (
    <S.List>
      <S.ListItem {...p}>a</S.ListItem>
    </S.List>
  ),
  Modal: (p) => (
    <S.Modal open title="M" onClose={noop} {...p}>
      x
    </S.Modal>
  ),
  NavbarLink: (p) => (
    <S.Navbar>
      <S.NavbarLink href="#a" {...p}>
        a
      </S.NavbarLink>
    </S.Navbar>
  ),
  Popover: (p) => (
    <S.Popover content="x" {...p}>
      <button>p</button>
    </S.Popover>
  ),
  SavedViews: (p) => (
    <S.SavedViews views={{ Mine: view }} current={view} onChange={noop} onApply={noop} {...p} />
  ),
  Scheduler: (p) => (
    <S.Scheduler
      date={day}
      onDateChange={noop}
      events={[{ id: "1", title: "A", start: day, end: new Date(2026, 11, 25, 10) }]}
      {...p}
    />
  ),
  SplitterPanel: (p) => (
    <S.Splitter>
      <S.SplitterPanel {...p}>a</S.SplitterPanel>
      <S.SplitterPanel>b</S.SplitterPanel>
    </S.Splitter>
  ),
  Table: (p) => (
    <S.Table
      aria-label="t"
      columns={[{ key: "n", title: "N", sortable: true }]}
      data={[
        { id: 1, n: "a" },
        { id: 2, n: "b" },
      ]}
      {...p}
    />
  ),
  Tab: (p) => (
    <S.Tabs aria-label="t">
      <S.Tab id="a" title="A" {...p}>
        A
      </S.Tab>
    </S.Tabs>
  ),
  ToggleGroupItem: (p) => (
    <S.ToggleGroup aria-label="g">
      <S.ToggleGroupItem {...p} value="a">
        a
      </S.ToggleGroupItem>
    </S.ToggleGroup>
  ),
  ToolbarSeparator: (p) => (
    <S.Toolbar aria-label="t">
      <S.ToolbarSeparator {...p} />
    </S.Toolbar>
  ),
  Tree: (p) => (
    <S.Tree
      aria-label="t"
      data={[{ key: "a", label: "A", children: [{ key: "b", label: "B" }] }]}
      {...p}
    />
  ),
};
