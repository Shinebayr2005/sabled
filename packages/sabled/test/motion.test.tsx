import React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Badge, CopyButton, Progress, Rating, Slider, Switch } from "../src";

// Micro-interactions are CSS classes and data attributes: no new props, so the frozen API holds.
describe("micro-interactions", () => {
  it("Rating pops the picked symbols in, one after another, only after a pick", () => {
    const { container } = render(<Rating defaultValue={2} aria-label="Score" />);
    const fills = () => Array.from(container.querySelectorAll("[role=slider] > span > span"));
    expect(fills().some((el) => el.classList.contains("sb-pop"))).toBe(false);
    fireEvent.click(container.querySelectorAll("[role=slider] > span")[3]);
    const popped = fills().map((el) => el.classList.contains("sb-pop"));
    expect(popped).toEqual([true, true, true, true, false]);
    expect((fills()[2] as HTMLElement).style.animationDelay).toBe("80ms");
  });

  it("Badge stays still on the first render and pops when its count changes", () => {
    const { rerender } = render(<Badge content={3} />);
    expect(screen.getByText("3")).not.toHaveClass("sb-pop");
    rerender(<Badge content={4} />);
    expect(screen.getByText("4")).toHaveClass("sb-pop");
    rerender(<Badge content={5} disableAnimation />);
    expect(screen.getByText("5")).not.toHaveClass("sb-pop");
  });

  it("Slider marks the dragged thumb and clears it on release", () => {
    render(<Slider aria-label="Volume" defaultValue={20} />);
    const thumb = screen.getByRole("slider");
    expect(thumb).toHaveClass("sb-grow");
    const track = thumb.parentElement!.parentElement!;
    fireEvent.pointerDown(track, { button: 0, clientX: 0 });
    expect(thumb).toHaveAttribute("data-dragging");
    fireEvent.pointerUp(window);
    expect(thumb).not.toHaveAttribute("data-dragging");
  });

  it("Switch stretches its thumb toward the side it will travel to", () => {
    const { container, rerender } = render(<Switch aria-label="Wi-Fi" checked={false} />);
    const thumb = () => container.querySelector("span.absolute")!;
    expect(thumb().className).toContain("group-active:scale-x-[1.22]");
    expect(thumb().className).toContain("origin-[0%_50%]");
    rerender(<Switch aria-label="Wi-Fi" checked />);
    expect(thumb().className).toContain("origin-[100%_50%]");
    rerender(<Switch aria-label="Wi-Fi" checked disabled />);
    expect(thumb().className).not.toContain("group-active:scale-x");
  });

  it("Progress sweeps light across a bar that is still filling", () => {
    const { container, rerender } = render(<Progress value={40} aria-label="Upload" />);
    expect(container.querySelector(".sb-sheen")).not.toBeNull();
    rerender(<Progress value={100} aria-label="Upload" />);
    expect(container.querySelector(".sb-sheen")).toBeNull();
    rerender(<Progress value={40} disableAnimation aria-label="Upload" />);
    expect(container.querySelector(".sb-sheen")).toBeNull();
  });

  it("CopyButton keeps its accessible name while the icon swaps", () => {
    render(<CopyButton value="x" />);
    expect(screen.getByRole("button")).toHaveClass("sb-press");
  });
});
