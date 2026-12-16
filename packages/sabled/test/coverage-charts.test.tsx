import React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { GaugeChart, Heatmap, RadarChart, ScatterChart } from "../src";

const radar = {
  "aria-label": "Skills",
  labels: ["Speed", "Quality", "Support", "Delivery", "Stability"],
  series: [
    { name: "Us", values: [80, 60, 90, 70, 50] },
    { name: "Them", values: [50, 70, 40, 90, 60] },
  ],
};
const slider = () => screen.getByRole("slider");
const valueNow = () => Number(slider().getAttribute("aria-valuenow"));
const key = (k: string) => fireEvent.keyDown(slider(), { key: k });

describe("chart frame", () => {
  it("walks points with every key and reports Enter and Space as a selection", () => {
    const onSelect = vi.fn();
    render(<RadarChart {...radar} onSelect={onSelect} />);
    fireEvent.focus(slider());
    expect(valueNow()).toBe(1);
    key("ArrowUp");
    expect(valueNow()).toBe(2);
    key("ArrowRight");
    expect(valueNow()).toBe(3);
    key("ArrowDown");
    expect(valueNow()).toBe(2);
    key("ArrowLeft");
    expect(valueNow()).toBe(1);
    key("End");
    key("ArrowUp"); // clamps
    expect(valueNow()).toBe(5);
    key(" ");
    expect(onSelect).toHaveBeenLastCalledWith(4);
    key("Home");
    key("Enter");
    expect(onSelect).toHaveBeenLastCalledWith(0);
    key("Escape");
    expect(document.querySelector(".sb-plot-tip")).toBeNull();
    key("x"); // unhandled keys pass through
    fireEvent.blur(slider());
    expect(document.querySelector(".sb-plot-tip")).toBeNull();
  });

  it("heatmap arrows move by row up and down", () => {
    render(
      <Heatmap
        aria-label="Load"
        columns={["Mon", "Tue", "Wed"]}
        rows={[
          { name: "AM", values: [1, 2, 3] },
          { name: "PM", values: [4, null, 6] },
        ]}
      />,
    );
    fireEvent.focus(slider());
    key("ArrowDown");
    expect(valueNow()).toBe(4);
    key("ArrowDown"); // bottom row: goes to the last cell
    expect(valueNow()).toBe(6);
    key("ArrowUp");
    expect(valueNow()).toBe(3);
    key("ArrowUp"); // top row: goes to the first cell
    expect(valueNow()).toBe(1);
    expect(slider().getAttribute("aria-valuemax")).toBe("6");
  });

  it("pointer moves, clicks and leaving drive the tooltip", () => {
    vi.useFakeTimers();
    const onSelect = vi.fn();
    const { container } = render(
      <ScatterChart
        aria-label="Points"
        series={[
          {
            name: "S",
            points: [
              { x: 1, y: 2 },
              { x: 3, y: 4 },
              { x: 5, y: 1 },
            ],
          },
        ]}
        onSelect={onSelect}
      />,
    );
    const marks = container.querySelectorAll("[data-point]");
    fireEvent.pointerMove(marks[1]);
    expect(valueNow()).toBe(2);
    expect(container.querySelector(".sb-plot-tip")).not.toBeNull();
    // off a mark: scatter waits a moment before hiding
    fireEvent.pointerMove(container.querySelector("svg")!);
    expect(container.querySelector(".sb-plot-tip")).not.toBeNull();
    act(() => vi.advanceTimersByTime(400));
    expect(container.querySelector(".sb-plot-tip")).toBeNull();
    fireEvent.click(marks[2], { detail: 1 });
    expect(onSelect).toHaveBeenLastCalledWith(2);
    expect(slider()).toHaveFocus();
    fireEvent.click(container.querySelector("svg")!, { detail: 1 }); // empty space
    expect(onSelect).toHaveBeenCalledTimes(1);
    fireEvent.click(slider(), { detail: 0 }); // keyboard click selects the active point
    expect(onSelect).toHaveBeenCalledTimes(2);
    fireEvent.pointerLeave(slider(), { pointerType: "touch" });
    fireEvent.pointerLeave(slider(), { pointerType: "mouse" });
    fireEvent.pointerCancel(slider());
    expect(container.querySelector(".sb-plot-tip")).toBeNull();
    vi.useRealTimers();
  });

  it("non-interactive charts are images and ignore input", () => {
    const onSelect = vi.fn();
    render(<RadarChart {...radar} interactive={false} onSelect={onSelect} animate={false} />);
    const img = screen.getByRole("img", { name: "Skills" });
    fireEvent.keyDown(img, { key: "Enter" });
    fireEvent.click(img, { detail: 1 });
    fireEvent.pointerMove(img);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("shows error, empty and loading states", () => {
    const { rerender, container } = render(<RadarChart {...radar} error="Broken" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Broken");
    rerender(<RadarChart {...radar} labels={["A", "B"]} emptyContent="Nothing" />);
    expect(screen.getByRole("status")).toHaveTextContent("Nothing");
    rerender(<RadarChart {...radar} loading />);
    expect(container.querySelector(".sb-plot")).not.toBeNull();
    rerender(<GaugeChart aria-label="CPU" value={0} loading animate={false} />);
    expect(container.querySelector(".sb-plot")).not.toBeNull();
  });
});

describe("RadarChart and GaugeChart", () => {
  it("rejects negative or missing values and hides the legend when asked", () => {
    const { rerender } = render(
      <RadarChart {...radar} series={[{ name: "Bad", values: [1, -2, 3, 4, 5] }]} legend={false} />,
    );
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Bad" })).toBeNull();
    rerender(<RadarChart {...radar} max={200} format={(n) => n + "%"} />);
    fireEvent.focus(slider());
    expect(slider().getAttribute("aria-valuetext")).toContain("80%");
  });

  it("gauge shows a target, clamps the value and rejects a bad range", () => {
    const { container, rerender } = render(
      <GaugeChart aria-label="CPU" value={150} target={80} color="danger" />,
    );
    expect(container.textContent).toContain("Target 80");
    expect(container.querySelector("[stroke-dasharray]")?.getAttribute("stroke-dasharray")).toBe(
      "1 1",
    );
    rerender(<GaugeChart aria-label="CPU" value={0} />);
    expect(container.querySelector("[stroke-dasharray]")).toBeNull();
    expect(container.textContent).not.toContain("Target 0");
    expect(container.textContent).not.toMatch(/Target \d/);
    rerender(<GaugeChart aria-label="CPU" value={5} min={10} max={10} />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
});
