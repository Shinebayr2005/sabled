import React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DonutChart, Progress } from "../src";

const slices = [
  { name: "Rent", value: 50 },
  { name: "Food", value: 30, color: 3 as const },
  { name: "Fun", value: 20, color: "#123456" },
  { name: "Debt", value: -5 },
];

describe("DonutChart", () => {
  it("shows a tooltip and centre detail for the hovered slice", () => {
    const { container } = render(
      <DonutChart aria-label="Budget" data={slices} format={(v) => "$" + v} legend="bottom" />,
    );
    const rings = container.querySelectorAll<SVGCircleElement>("circle.cursor-pointer");
    expect(rings[1].getAttribute("stroke")).not.toBe(rings[2].getAttribute("stroke"));
    expect(rings[2].getAttribute("stroke")).toBe("#123456");
    fireEvent.pointerEnter(rings[0]);
    expect(container.querySelector(".sb-plot-tip")).toHaveTextContent("Rent · $50 (50%)");
    expect(container.textContent).toContain("Rent · 50%");
    fireEvent.pointerLeave(rings[0].parentElement!);
    expect(container.querySelector(".sb-plot-tip")).toBeNull();
    fireEvent.pointerEnter(rings[1]);
    fireEvent.pointerCancel(container.querySelector("svg")!.parentElement!);
    expect(container.querySelector(".sb-plot-tip")).toBeNull();
    expect(container.textContent).toContain("$100");
  });

  it("pie and semi variants, a custom label and an all-zero ring", () => {
    const { container, rerender } = render(
      <DonutChart aria-label="Pie" data={slices} variant="pie" legend="none" animate={false} />,
    );
    expect(container.querySelector("circle:not(.cursor-pointer)")).toBeNull(); // no track
    expect(screen.queryByRole("list")).toBeNull();
    rerender(
      <DonutChart aria-label="Semi" data={slices} variant="semi" label="Spent" thickness={10} />,
    );
    expect(container.textContent).toContain("Spent");
    expect(container.querySelector("svg")!.getAttribute("height")).toBe(String(160 / 2 + 3));
    rerender(<DonutChart aria-label="Empty" data={[{ name: "None", value: 0 }]} />);
    expect(container.querySelector(".stroke-default-200")).not.toBeNull();
    expect(container.textContent).toContain("0%");
  });
});

describe("Progress", () => {
  it("circular progress with labels, variants and indeterminate spin", () => {
    const { container, rerender } = render(
      <Progress
        type="circular"
        value={40}
        label="Uploading"
        showValueLabel
        variant="outlined"
        size="lg"
        trackStroke="#eee"
        disabled
      />,
    );
    expect(screen.getByText("40%")).toBeInTheDocument();
    expect(screen.getByText("Uploading")).toBeInTheDocument();
    expect(container.querySelector("svg")!.getAttribute("width")).toBe("64");
    expect(container.querySelector("circle")!.getAttribute("stroke")).toBe("#eee");
    rerender(<Progress type="circular" indeterminate variant="light" size="sm" valueLabel="…" />);
    const ring = container.querySelectorAll("circle")[1] as SVGCircleElement;
    expect(ring.style.animation).toContain("circularProgress");
    expect(screen.getByText("…")).toBeInTheDocument();
    rerender(<Progress type="circular" value={10} />);
    expect(container.querySelector(".absolute.inset-0")).toBeNull();
  });

  it("is announced as a progressbar with its range, value and label", () => {
    const { rerender } = render(
      <Progress value={150} minValue={0} maxValue={120} label="Disk" valueLabel="Full" />,
    );
    const bar = screen.getByRole("progressbar", { name: "Disk" });
    expect(bar).toHaveAttribute("aria-valuenow", "120");
    expect(bar).toHaveAttribute("aria-valuemax", "120");
    expect(bar).toHaveAttribute("aria-valuetext", "Full");
    rerender(<Progress indeterminate label="Disk" disabled />);
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).toHaveAttribute("aria-busy", "true");
    expect(bar).toHaveAttribute("aria-disabled", "true");
    rerender(<Progress value={5} />); // the same fallback name as CircularProgress
    expect(screen.getByRole("progressbar", { name: "Progress" })).toBeInTheDocument();
    rerender(<Progress type="circular" value={30} label="Disk" />);
    expect(screen.getByRole("progressbar", { name: "Disk" })).toHaveAttribute(
      "aria-valuenow",
      "30",
    );
  });

  it("linear sizes, radii and colours", () => {
    for (const size of ["sm", "md", "lg"] as const)
      for (const radius of ["none", "sm", "md", "lg", "full"] as const) {
        const { unmount } = render(
          <Progress label="Load" value={50} size={size} radius={radius} color="success" />,
        );
        expect(screen.getByRole("progressbar", { name: "Load" })).toBeInTheDocument();
        unmount();
      }
  });
});
