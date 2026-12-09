// Wave C (1.0): data display and navigation.
import React, { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { axeViolations } from "./axe";
import { waveC } from "./wave-c-cases";
import { encodeQr } from "../src/components/qr-code/qr";
import { formatDuration } from "../src/components/statistic/Statistic";
import {
  Carousel,
  Descriptions,
  EventCalendar,
  Image,
  ImageGroup,
  Statistic,
  Timeline,
} from "../src";

const entries = Object.entries(waveC);

describe("Wave C: forwardRef and axe", () => {
  it.each(entries)("%s forwards its ref", (_n, make) => {
    const ref = createRef<Element>();
    render(make({ ref }));
    expect(ref.current).toBeInstanceOf(Element);
  });
  it.each(entries)("%s has no axe violations", async (_n, make) => {
    render(make({}));
    expect(await axeViolations(document.body)).toEqual([]);
  });
});

describe("Descriptions", () => {
  it("renders a description list", () => {
    render(<Descriptions items={[{ label: "Name", children: "Ana" }]} />);
    expect(screen.getByText("Name").tagName).toBe("DT");
    expect(screen.getByText("Ana").tagName).toBe("DD");
  });
});

describe("Statistic", () => {
  it("formats numbers and announces the trend", () => {
    render(<Statistic value={1234.5} precision={2} trend={-3} invertTrend locale="en-US" />);
    expect(screen.getByText("1,234.50")).toBeInTheDocument();
    expect(screen.getByText("Down")).toHaveClass("sr-only");
  });
  it("formats durations", () => {
    expect(formatDuration(90061000, "D HH:mm:ss")).toBe("1 01:01:01");
    expect(formatDuration(-5, "HH:mm:ss")).toBe("00:00:00");
  });
});

describe("Timeline", () => {
  it("is an ordered list and can reverse", () => {
    render(<Timeline reverse items={[{ title: "First" }, { title: "Second" }]} />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Second");
  });
});

describe("QRCode encoder", () => {
  it("picks the smallest version and keeps quiet zones of finders", () => {
    expect(encodeQr("hi", "L")).toHaveLength(21);
    expect(encodeQr("x".repeat(100), "M")).toHaveLength(41); // version 6
    const m = encodeQr("abc");
    expect([m[0][0], m[0][6], m[6][6], m[1][1]]).toEqual([true, true, true, false]);
  });
  it("throws when the text cannot fit", () => {
    expect(() => encodeQr("x".repeat(3000), "H")).toThrow(RangeError);
  });
});

describe("Image", () => {
  it("shows the fallback when loading fails", () => {
    render(<Image src="bad.png" alt="Broken" fallback={<span>No image</span>} />);
    fireEvent.error(screen.getByRole("img", { name: "Broken" }));
    expect(screen.getByText("No image")).toBeInTheDocument();
  });
  it("opens a viewer and moves through a group", () => {
    render(
      <ImageGroup>
        <Image src="a.png" alt="Alpha" preview />
        <Image src="b.png" alt="Beta" preview />
      </ImageGroup>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open Beta" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("2 / 2")).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(within(dialog).getByText("1 / 2")).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "Escape" });
  });
});

describe("Carousel", () => {
  it("labels slides and moves with buttons", () => {
    const fn = vi.fn();
    render(
      <Carousel aria-label="Photos" onIndexChange={fn}>
        <div>One</div>
        <div>Two</div>
      </Carousel>,
    );
    expect(screen.getByRole("group", { name: "1 of 2" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(fn).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Go to slide 1" }));
    expect(fn).toHaveBeenLastCalledWith(0);
  });
  it("has a pause button with autoplay", () => {
    render(
      <Carousel aria-label="Photos" autoplay={3000}>
        <div>One</div>
        <div>Two</div>
      </Carousel>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Pause slides" }));
    expect(screen.getByRole("button", { name: "Play slides" })).toBeInTheDocument();
  });
});

describe("EventCalendar", () => {
  it("shows events and selects days by keyboard", () => {
    const fn = vi.fn();
    render(
      <EventCalendar
        defaultMonth={new Date(2026, 0, 1)}
        defaultValue={new Date(2026, 0, 5)}
        events={[{ date: new Date(2026, 0, 5), title: "Launch" }]}
        onValueChange={fn}
        locale="en-US"
      />,
    );
    const cell = screen.getByRole("gridcell", { name: /January 5, 2026/ });
    expect(cell).toHaveTextContent("Launch");
    fireEvent.keyDown(cell, { key: "ArrowRight" });
    fireEvent.keyDown(screen.getByRole("gridcell", { name: /January 6, 2026/ }), { key: "Enter" });
    expect(fn.mock.calls[0][0].getDate()).toBe(6);
    fireEvent.keyDown(screen.getByRole("gridcell", { name: /January 6, 2026/ }), {
      key: "PageDown",
    });
    expect(screen.getByRole("heading", { name: "February 2026" })).toBeInTheDocument();
  });
});
