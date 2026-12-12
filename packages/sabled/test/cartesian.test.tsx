import React from "react";
import { expect, it, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { LineChart, AreaChart, BarChart, CompositeChart } from "../src";
const data = {
  "aria-label": "Trend",
  labels: ["A", "B", "C", "D"],
  series: [{ name: "Delta", values: [-5, null, 0, 8] }],
};
for (const Plot of [LineChart, AreaChart, BarChart, CompositeChart]) {
  it(Plot.name + " handles missing data and signed values on the server", () => {
    const html = renderToString(<Plot {...data} curve="smooth" />);
    expect(html).not.toMatch(/NaN|Infinity/);
    expect(html).toContain("<table");
    expect(html).toContain("-5");
  });
}
it("skips invalid data and supports point selection", () => {
  const onSelect = vi.fn();
  const view = render(<LineChart {...data} onSelect={onSelect} />);
  expect(view.container.querySelectorAll("path")).toHaveLength(2);
  const el = view.getByRole("slider");
  fireEvent.keyDown(el, { key: "End" });
  fireEvent.keyDown(el, { key: "Enter" });
  expect(onSelect).toHaveBeenCalledWith(3);
  view.rerender(<LineChart {...data} series={[{ name: "Invalid", values: [null, NaN] }]} />);
  expect(view.getByRole("status").textContent).toBe("No data");
});
