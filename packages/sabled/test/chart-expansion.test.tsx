import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";
import {
  StackedBarChart,
  ScatterChart,
  GaugeChart,
  Heatmap,
  FunnelChart,
  RadarChart,
  LineChart,
} from "../src";
const name = { "aria-label": "Report" };
const data = {
  ...name,
  labels: ["A", "B", "C"],
  series: [
    { name: "First", values: [10, -5, 1] },
    { name: "Other", values: [5, -2, 2] },
  ],
};
it("stacks negative and positive bars separately", () => {
  const { container } = render(<StackedBarChart {...data} />);
  const bars = [...container.querySelectorAll("rect")];
  const y = (i: number) => Number(bars[i].getAttribute("y")),
    h = (i: number) => Number(bars[i].getAttribute("height"));
  expect(y(3) + h(3)).toBeCloseTo(y(0));
  expect(y(1) + h(1)).toBeCloseTo(y(4));
  expect(y(3)).toBeCloseTo(14);
  // the axis ends on a round number at or below the lowest stack
  expect(y(4) + h(4)).toBeGreaterThan(y(0));
  expect(y(4) + h(4)).toBeLessThanOrEqual(230);
});
it("recalculates accessible values on legend and window changes", () => {
  const selected = vi.fn(),
    changed = vi.fn();
  const { container } = render(
    <LineChart
      {...data}
      zoomable
      onRangeChange={changed}
      onSelect={selected}
      renderTooltip={(index) => "Pick " + index}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "First" }));
  expect(container.querySelector("table")?.textContent).not.toContain("First");
  fireEvent.change(screen.getByLabelText("Range start"), { target: { value: "1" } });
  expect(changed).toHaveBeenCalledWith([1, 2]);
  expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
  const slider = screen.getByRole("slider", { name: "Report" });
  fireEvent.focus(slider);
  expect(screen.getByText("Pick 1")).toBeVisible();
  fireEvent.keyDown(slider, { key: "Enter" });
  expect(selected).toHaveBeenCalledWith(1);
  fireEvent.click(screen.getByText("Reset"));
  expect(container.querySelectorAll("tbody tr")).toHaveLength(3);
});
it("keeps duplicate scatter coordinates and drops non-finite points", () => {
  const { container } = render(
    <ScatterChart
      {...name}
      series={[
        {
          name: "S",
          points: [
            { x: 2, y: 1 },
            { x: 2, y: 1 },
            { x: NaN, y: 2 },
            { x: 1, y: Infinity },
          ],
        },
      ]}
    />,
  );
  expect(container.querySelectorAll("circle")).toHaveLength(2);
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
});
it("handles undefined funnel ratios and empty gauges", () => {
  const html = renderToString(
    <FunnelChart
      {...name}
      stages={[
        { name: "Start", value: 0 },
        { name: "End", value: 0 },
      ]}
    />,
  );
  expect(html).not.toMatch(/NaN|Infinity/);
  expect(html).toContain("-");
  render(<GaugeChart {...name} min={5} max={5} value={6} />);
  expect(screen.getByRole("status")).toHaveTextContent("No data");
});
it("keeps missing heatmap cells distinct from zero and supports vertical navigation", () => {
  const { container } = render(
    <Heatmap
      {...name}
      columns={["X", "Y"]}
      rows={[
        { name: "One", values: [0, null] },
        { name: "Two", values: [5] },
      ]}
    />,
  );
  expect(
    [...container.querySelectorAll("tbody tr")].map((tr) => tr.lastChild?.textContent),
  ).toEqual(["0", "-", "5", "-"]);
  const slider = screen.getByRole("slider");
  fireEvent.keyDown(slider, { key: "ArrowDown" });
  expect(slider).toHaveAttribute("aria-valuenow", "3");
});
it("handles missing radar values, busy and error states", () => {
  const { rerender } = render(<RadarChart {...data} series={[{ name: "X", values: [1] }]} />);
  expect(screen.getByRole("status")).toHaveTextContent("No data");
  rerender(<RadarChart {...data} loading />);
  const status = screen.getByRole("status", { name: "Report" });
  expect(status).toHaveAttribute("aria-busy", "true");
  expect(status.querySelector("svg")).toHaveClass("sb-plot-skeleton");
  expect(status.querySelector(".sr-only")).toHaveTextContent("Loading");
  rerender(<RadarChart {...data} error="Offline" />);
  expect(screen.getByRole("alert")).toHaveTextContent("Offline");
});
it("does not produce nonfinite geometry with a large signed domain", () => {
  const html = renderToString(
    <LineChart {...name} labels={["A", "B"]} series={[{ name: "A", values: [-1e308, 1e308] }]} />,
  );
  expect(html).not.toMatch(/Infinity|NaN/);
});
it("restores a hidden series if legend is disabled or series reordered", () => {
  const { rerender, container } = render(<LineChart {...data} />);
  fireEvent.click(screen.getByRole("button", { name: "First" }));
  rerender(<LineChart {...data} legend={false} />);
  expect(container.querySelectorAll("thead th")).toHaveLength(3);
});
