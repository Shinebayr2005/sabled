import React from "react";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  AreaChart,
  BarChart,
  GaugeChart,
  Heatmap,
  LineChart,
  RadarChart,
  ScatterChart,
} from "../src";
import { exportChart } from "../src/components/charts/exportChart";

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

describe("cartesian charts", () => {
  const base = {
    "aria-label": "Sales",
    labels: ["Jan", "Feb", "Mar", "Apr"],
    series: [
      { name: "North", values: [10, 20, null, 40] as (number | null)[] },
      { name: "South", values: [5, 15, 25, 35] as (number | null)[] },
    ],
  };
  const plot = () => screen.getByRole("slider", { name: "Sales" });
  const now = () => Number(plot().getAttribute("aria-valuenow"));

  it("keys walk, clamp, select and clear on a line chart", () => {
    const onSelect = vi.fn();
    render(<LineChart {...base} onSelect={onSelect} height={80} />);
    fireEvent.focus(plot());
    for (const [k, want] of [
      ["ArrowUp", 2],
      ["ArrowRight", 3],
      ["ArrowDown", 2],
      ["ArrowLeft", 1],
      ["ArrowLeft", 1],
      ["End", 4],
      ["ArrowRight", 4],
      ["Home", 1],
    ] as const) {
      fireEvent.keyDown(plot(), { key: k });
      expect(now(), k).toBe(want);
    }
    expect(plot().getAttribute("aria-valuetext")).toContain("North 10");
    fireEvent.keyDown(plot(), { key: "End" });
    fireEvent.keyDown(plot(), { key: "ArrowLeft" });
    expect(plot().getAttribute("aria-valuetext")).toContain("North -");
    fireEvent.keyDown(plot(), { key: " " });
    expect(onSelect).toHaveBeenLastCalledWith(2);
    fireEvent.keyDown(plot(), { key: "Escape" });
    expect(document.querySelector(".sb-plot-tip")).toBeNull();
    fireEvent.keyDown(plot(), { key: "q" });
    fireEvent.blur(plot());
  });

  it("pointer picks the nearest x, clicks select and leaving clears", () => {
    const onSelect = vi.fn();
    render(<BarChart {...base} onSelect={onSelect} />);
    const el = plot();
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 560, height: 260 }) as DOMRect;
    fireEvent.pointerMove(el, { clientX: 559 });
    expect(now()).toBe(4);
    fireEvent.pointerMove(el, { clientX: -100 }); // clamped
    expect(now()).toBe(1);
    fireEvent.click(el, { detail: 1, clientX: 559 });
    expect(onSelect).toHaveBeenLastCalledWith(3);
    expect(el).toHaveFocus();
    fireEvent.click(el, { detail: 0 }); // keyboard click keeps the active point
    expect(onSelect).toHaveBeenLastCalledWith(3);
    fireEvent.pointerLeave(el, { pointerType: "touch" });
    expect(document.querySelector(".sb-plot-tip")).not.toBeNull();
    fireEvent.pointerCancel(el);
    expect(document.querySelector(".sb-plot-tip")).toBeNull();
  });

  it("flat data gets padding; one point is centred; empty and error states keep the legend", () => {
    const { container, rerender } = render(
      <AreaChart {...base} series={[{ name: "Flat", values: [5, 5, 5, 5] }]} interactive={false} />,
    );
    expect(screen.getByRole("img", { name: "Sales" })).toBeInTheDocument();
    rerender(
      <LineChart aria-label="Sales" labels={["Only"]} series={[{ name: "A", values: [0] }]} />,
    );
    expect(container.querySelector("svg")).not.toBeNull();
    rerender(
      <LineChart
        aria-label="Sales"
        labels={["A"]}
        series={[
          { name: "One", values: [null] },
          { name: "Two", values: [null] },
        ]}
        emptyContent="Nothing yet"
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Nothing yet");
    expect(screen.getByRole("button", { name: "One" })).toBeInTheDocument();
    rerender(<LineChart {...base} error="Failed to load" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Failed to load");
    rerender(<LineChart {...base} loading height={Number.NaN} />);
    expect(container.querySelector(".sb-plot")).not.toBeNull();
  });
});

describe("exportChart", () => {
  const svgBox = () => {
    const box = document.createElement("div");
    box.innerHTML =
      '<div class="sb-plot-body" aria-label="Revenue"><svg aria-hidden="true" style="x" class="c"><rect class="r" fill="red"/><linearGradient><stop/></linearGradient></svg></div>';
    document.body.appendChild(box);
    onTestFinished(() => box.remove());
    return box;
  };

  it("rejects a missing or hidden chart", async () => {
    await expect(exportChart(document.createElement("div"))).rejects.toThrow("No chart SVG found");
    await expect(exportChart(svgBox())).rejects.toThrow("Chart is not visible");
  });

  it("inlines computed styles into a standalone SVG", async () => {
    const box = svgBox();
    box.querySelector("svg")!.getBoundingClientRect = () =>
      ({ width: 300, height: 150 }) as DOMRect;
    const blob = await exportChart(box);
    expect(blob.type).toBe("image/svg+xml");
    const text = await blob.text();
    expect(text).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(text).toContain('width="300"');
    expect(text).toContain('aria-label="Revenue"');
    expect(text).not.toContain("aria-hidden");
    expect(text).not.toContain('class="');
  });

  it("renders a PNG at twice the size, and reports a missing canvas", async () => {
    const box = svgBox();
    box.querySelector("svg")!.getBoundingClientRect = () => ({ width: 10, height: 5 }) as DOMRect;
    const url = vi.fn(() => "blob:x");
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: url, revokeObjectURL: revoke });
    const img = HTMLImageElement.prototype as unknown as { decode?: () => Promise<void> };
    const hadDecode = img.decode;
    img.decode = () => Promise.resolve();
    onTestFinished(() => {
      img.decode = hadDecode;
    });
    const ctx = { drawImage: vi.fn() };
    const getContext = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(ctx as never);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      this: HTMLCanvasElement,
      cb,
    ) {
      expect(this.width).toBe(20);
      cb(new Blob(["png"], { type: "image/png" }));
    });
    onTestFinished(() => {
      vi.restoreAllMocks();
    });
    const png = await exportChart(box, "png");
    expect(png.type).toBe("image/png");
    expect(ctx.drawImage).toHaveBeenCalled();
    expect(revoke).toHaveBeenCalledWith("blob:x");
    getContext.mockReturnValue(null);
    await expect(exportChart(box, "png")).rejects.toThrow("Canvas unavailable");
    getContext.mockReturnValue(ctx as never);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((cb) => cb(null));
    await expect(exportChart(box, "png")).rejects.toThrow("PNG export failed");
  });
});
