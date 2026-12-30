import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { niceTicks } from "../src/components/charts/shared";
import { BarChart, LineChart, ScatterChart } from "../src";

const axis = (root: HTMLElement) =>
  [...root.querySelectorAll('svg text[text-anchor="end"]')].map((t) => t.textContent);

describe("chart axis steps", () => {
  it.each([
    [0, 48, [0, 10, 20, 30, 40, 50]],
    [0, 100, [0, 20, 40, 60, 80, 100]],
    [0, 110, [0, 25, 50, 75, 100, 125]],
    [0, 3, [0, 1, 2, 3]],
    [0, 0.6, [0, 0.2, 0.4, 0.6]],
    [11, 42, [10, 20, 30, 40, 50]],
    [-30, 45, [-40, -20, 0, 20, 40, 60]],
    [0, 7_300_000, [0, 2e6, 4e6, 6e6, 8e6]],
  ])("%d to %d", (min, max, want) => {
    expect(niceTicks(min, max)).toEqual(want);
  });

  it("covers any data with a few rising values", () => {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5000; i++) {
      const size = 10 ** (random() * 40 - 20);
      const a = (random() - 0.5) * size;
      const b = a + random() * size + size * 1e-6;
      const ticks = niceTicks(a, b);
      const room = (b - a) * 1e-6;
      expect(ticks[0]).toBeLessThanOrEqual(a + room);
      expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(b - room);
      expect(ticks.length).toBeGreaterThanOrEqual(3);
      expect(ticks.length).toBeLessThanOrEqual(7);
      ticks.reduce((before, t) => (expect(t).toBeGreaterThan(before), t));
    }
  });

  it.each([
    [-Number.MAX_VALUE, Number.MAX_VALUE],
    [0, Number.MAX_VALUE],
    [0, Number.MIN_VALUE],
    [1e15, 1e15 + 1],
  ])("stays finite from %d to %d", (min, max) => {
    const ticks = niceTicks(min, max);
    expect(ticks.length).toBeLessThanOrEqual(7);
    expect(ticks.every(Number.isFinite)).toBe(true);
    expect(ticks[0]).toBeLessThanOrEqual(min);
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(max);
  });

  it("labels the charts with them", () => {
    const labels = ["a", "b"];
    const bar = render(
      <BarChart aria-label="b" labels={labels} series={[{ name: "s", values: [16, 48] }]} />,
    );
    expect(axis(bar.container)).toEqual(
      expect.arrayContaining(["0", "10", "20", "30", "40", "50"]),
    );
    const line = render(
      <LineChart aria-label="l" labels={labels} series={[{ name: "s", values: [11, 42] }]} />,
    );
    expect(axis(line.container)).toEqual(expect.arrayContaining(["10", "50"]));
    const dots = [
      { x: 11, y: 11 },
      { x: 25, y: 42 },
    ];
    const scatter = render(<ScatterChart aria-label="s" series={[{ name: "s", points: dots }]} />);
    expect(axis(scatter.container)).toEqual(["10", "20", "30", "40", "50"]);
    expect(
      [...scatter.container.querySelectorAll('svg text[text-anchor="middle"]')].map(
        (t) => t.textContent,
      ),
    ).toEqual(["10", "15", "20", "25"]);
  });

  it("starts at 0 when every bar is 0", () => {
    const { container } = render(
      <BarChart aria-label="b" labels={["a"]} series={[{ name: "s", values: [0] }]} />,
    );
    const shown = axis(container);
    expect(shown).toEqual(expect.arrayContaining(["0", "1"]));
    expect(shown.some((t) => t!.startsWith("-"))).toBe(false);
  });

  it("puts the label of a single point in the middle", () => {
    const { container } = render(
      <ScatterChart aria-label="s" series={[{ name: "s", points: [{ x: 3, y: 9 }] }]} />,
    );
    expect(axis(container)).toEqual(["9"]);
    expect(container.querySelector("circle")).toHaveAttribute("cx", "265");
  });
});
