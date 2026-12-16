import React from "react";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Anchor, Dropzone, MonthPicker, Splitter, SplitterPanel, YearPicker } from "../src";

const file = (name: string, type: string, size = 10) => {
  const f = new File(["x"], name, { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
};
const filesDrag = (files: File[], types = ["Files"]) => ({ dataTransfer: { files, types } });

describe("Dropzone", () => {
  it("sorts dropped files by type, size and count and announces the result", () => {
    const onDrop = vi.fn();
    const onReject = vi.fn();
    render(
      <Dropzone
        onDrop={onDrop}
        onReject={onReject}
        accept="image/*, .pdf, text/csv,"
        maxSize={2 * 1048576}
        maxFiles={2}
      />,
    );
    expect(screen.getByText("image/*, .pdf, text/csv, · up to 2 MB")).toBeInTheDocument();
    const zone = screen.getByRole("button");
    fireEvent.dragOver(zone, filesDrag([]));
    expect(zone).toHaveAttribute("data-over", "true");
    fireEvent.dragLeave(zone);
    expect(zone).not.toHaveAttribute("data-over");
    fireEvent.dragOver(zone, filesDrag([], ["text/plain"])); // not files
    expect(zone).not.toHaveAttribute("data-over");
    const big = file("big.png", "image/png", 5 * 1048576);
    fireEvent.drop(
      zone,
      filesDrag([
        file("a.png", "image/png"),
        file("Doc.PDF", ""),
        file("c.csv", "text/csv"),
        file("x.exe", "application/x"),
        big,
      ]),
    );
    expect(onDrop.mock.calls[0][0].map((f: File) => f.name)).toEqual(["a.png", "Doc.PDF"]);
    expect(onReject.mock.calls[0][0].map((r: { reason: string }) => r.reason)).toEqual([
      "count",
      "type",
      "size",
    ]);
    expect(screen.getByRole("status")).toHaveTextContent("2 files added, 3 rejected.");
    fireEvent.drop(zone, filesDrag([file("one.png", "image/png")]));
    expect(screen.getByRole("status")).toHaveTextContent("1 file added.");
    fireEvent.drop(zone, filesDrag([])); // nothing dropped: nothing changes
    expect(onDrop).toHaveBeenCalledTimes(2);
  });

  it("opens the picker by click and keys, takes picked files and allows one when not multiple", () => {
    const onDrop = vi.fn();
    const { container } = render(<Dropzone onDrop={onDrop} multiple={false} maxSize={100} />);
    expect(screen.getByText("up to <1 MB")).toBeInTheDocument();
    const input = container.querySelector<HTMLInputElement>("input[type=file]")!;
    const click = vi.spyOn(input, "click");
    const zone = screen.getByRole("button");
    fireEvent.click(zone);
    fireEvent.keyDown(zone, { key: "Enter" });
    fireEvent.keyDown(zone, { key: " " });
    fireEvent.keyDown(zone, { key: "a" });
    expect(click).toHaveBeenCalledTimes(3);
    Object.defineProperty(input, "files", {
      value: [file("a.txt", "text/plain"), file("b.txt", "text/plain")],
      configurable: true,
    });
    fireEvent.change(input);
    expect(onDrop).toHaveBeenCalledWith([expect.objectContaining({ name: "a.txt" })]);
  });

  it("ignores everything while disabled or loading", () => {
    const onDrop = vi.fn();
    const { container, rerender } = render(<Dropzone onDrop={onDrop} disabled />);
    const zone = screen.getByRole("button");
    const click = vi.spyOn(container.querySelector("input")!, "click");
    fireEvent.click(zone);
    fireEvent.keyDown(zone, { key: "Enter" });
    fireEvent.dragOver(zone, filesDrag([]));
    fireEvent.drop(zone, filesDrag([file("a.png", "image/png")]));
    expect(click).not.toHaveBeenCalled();
    expect(onDrop).not.toHaveBeenCalled();
    rerender(
      <Dropzone onDrop={onDrop} loading>
        Custom
      </Dropzone>,
    );
    expect(zone).toHaveAttribute("aria-busy", "true");
    expect(zone).toHaveTextContent("Custom");
  });

  it("full screen shows a page-wide target while files are dragged over the window", () => {
    const onDrop = vi.fn();
    render(<Dropzone onDrop={onDrop} fullScreen fullScreenText="Drop anywhere" />);
    const winEvent = (type: string, types = ["Files"], files: File[] = []) => {
      const e = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(e, "dataTransfer", { value: { types, files } });
      act(() => {
        window.dispatchEvent(e);
      });
      return e;
    };
    winEvent("dragenter", ["text/plain"]);
    expect(screen.queryByText("Drop anywhere")).toBeNull();
    winEvent("dragenter");
    winEvent("dragenter");
    expect(screen.getByText("Drop anywhere")).toBeInTheDocument();
    expect(winEvent("dragover").defaultPrevented).toBe(true);
    expect(winEvent("dragover", ["text/plain"]).defaultPrevented).toBe(false);
    winEvent("dragleave");
    expect(screen.getByText("Drop anywhere")).toBeInTheDocument();
    winEvent("dragleave");
    winEvent("dragleave");
    expect(screen.queryByText("Drop anywhere")).toBeNull();
    winEvent("dragenter");
    winEvent("drop", ["text/plain"]);
    expect(screen.getByText("Drop anywhere")).toBeInTheDocument();
    winEvent("drop", ["Files"], [file("a.png", "image/png")]);
    expect(screen.queryByText("Drop anywhere")).toBeNull();
    expect(onDrop).toHaveBeenCalled();
  });
});

describe("Splitter", () => {
  const rect = (el: Element, r: Partial<DOMRect>) =>
    (el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0, ...r }) as DOMRect);

  it("keys resize within each panel's limits and report the end", () => {
    const change = vi.fn();
    const end = vi.fn();
    render(
      <Splitter onSizesChange={change} onResizeEnd={end}>
        <SplitterPanel defaultSize={30} min={20} max={70}>
          A
        </SplitterPanel>
        <SplitterPanel>B</SplitterPanel>
        <SplitterPanel>C</SplitterPanel>
      </Splitter>,
    );
    const [first, second] = screen.getAllByRole("separator");
    expect(first).toHaveAttribute("aria-valuenow", "30");
    expect(second).toHaveAttribute("aria-valuenow", "35");
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(first).toHaveAttribute("aria-valuenow", "31");
    fireEvent.keyDown(first, { key: "ArrowLeft", shiftKey: true });
    expect(first).toHaveAttribute("aria-valuenow", "21");
    fireEvent.keyDown(first, { key: "Home" });
    expect(first).toHaveAttribute("aria-valuenow", "20");
    fireEvent.keyDown(first, { key: "End" }); // the pair holds 65: B keeps its minimum of 10
    expect(first).toHaveAttribute("aria-valuenow", "55");
    fireEvent.keyDown(first, { key: "Enter" });
    expect(end).toHaveBeenCalledTimes(4);
    expect(change).toHaveBeenCalledTimes(4);
  });

  it("vertical splitters drag along the y axis; RTL flips a horizontal drag", () => {
    const end = vi.fn();
    const { container, rerender } = render(
      <Splitter orientation="vertical" onResizeEnd={end}>
        <SplitterPanel>A</SplitterPanel>
        <SplitterPanel>B</SplitterPanel>
      </Splitter>,
    );
    const root = container.firstElementChild!;
    rect(root, { top: 0, height: 200 });
    const handle = screen.getByRole("separator");
    expect(handle).toHaveAttribute("aria-orientation", "horizontal");
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    fireEvent.keyDown(handle, { key: "ArrowUp" });
    fireEvent.pointerDown(handle);
    expect(handle).toHaveAttribute("data-dragging", "true");
    fireEvent.pointerMove(window, { clientY: 60 });
    expect(handle).toHaveAttribute("aria-valuenow", "30");
    fireEvent.pointerUp(window);
    expect(handle).not.toHaveAttribute("data-dragging");
    expect(end).toHaveBeenLastCalledWith([30, 70]);

    rerender(
      <Splitter dir="rtl" style={{ direction: "rtl" }} onResizeEnd={end}>
        <SplitterPanel>A</SplitterPanel>
        <SplitterPanel>B</SplitterPanel>
      </Splitter>,
    );
    rect(container.firstElementChild!, { left: 0, width: 100 });
    const h = screen.getByRole("separator");
    fireEvent.pointerDown(h);
    fireEvent.pointerMove(window, { clientX: 25 });
    expect(h).toHaveAttribute("aria-valuenow", "75");
    fireEvent.pointerCancel(window);
  });

  it("controlled sizes and a disabled splitter", () => {
    const change = vi.fn();
    render(
      <Splitter sizes={[40, 60]} onSizesChange={change} disabled>
        <SplitterPanel>A</SplitterPanel>
        <SplitterPanel>B</SplitterPanel>
      </Splitter>,
    );
    const handle = screen.getByRole("separator");
    expect(handle).not.toHaveAttribute("tabindex");
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    fireEvent.pointerDown(handle);
    expect(change).not.toHaveBeenCalled();
  });
});

describe("Anchor", () => {
  const items = [
    { href: "#intro", title: "Intro" },
    { href: "#usage", title: "Usage", children: [{ href: "#api", title: "API" }] },
    { href: "/elsewhere", title: "Elsewhere" },
  ];
  const pageHeight = (value: number) => {
    Object.defineProperty(document.documentElement, "scrollHeight", { value, configurable: true });
    onTestFinished(() => {
      delete (document.documentElement as unknown as Record<string, unknown>).scrollHeight;
    });
  };
  const section = (id: string, top: number) => {
    const el = document.createElement("section");
    el.id = id;
    el.getBoundingClientRect = () => ({ top }) as DOMRect;
    document.body.appendChild(el);
    onTestFinished(() => el.remove());
    return el;
  };

  it("marks the section that has scrolled past the offset and follows scrolling", () => {
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    onTestFinished(() => raf.mockRestore());
    pageHeight(10000);
    const intro = section("intro", 0);
    section("usage", 500);
    section("api", 900);
    const change = vi.fn();
    render(<Anchor items={items} color="default" onActiveChange={change} offset={10} />);
    expect(screen.getByRole("link", { name: "Intro" })).toHaveAttribute("aria-current", "location");
    expect(screen.getByRole("link", { name: "Intro" }).className).toContain("border-foreground");
    intro.getBoundingClientRect = () => ({ top: -600 }) as DOMRect;
    document.getElementById("usage")!.getBoundingClientRect = () => ({ top: 5 }) as DOMRect;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(change).toHaveBeenLastCalledWith("#usage");
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
    expect(screen.getByRole("link", { name: "Usage" })).toHaveAttribute("aria-current", "location");
  });

  it("scrolls to a section on click inside a container, and leaves other links alone", () => {
    const box = document.createElement("div");
    document.body.appendChild(box);
    onTestFinished(() => box.remove());
    box.getBoundingClientRect = () => ({ top: 100 }) as DOMRect;
    Object.defineProperties(box, {
      scrollHeight: { value: 2000 },
      clientHeight: { value: 400 },
    });
    box.scrollTo = vi.fn() as never;
    const target = section("api", 700);
    render(<Anchor items={items} container={() => box} offset={20} active="#intro" />);
    expect(screen.getByRole("link", { name: "Intro" }).className).toContain("text-primary-700");
    fireEvent.click(screen.getByRole("link", { name: "API" }));
    expect(box.scrollTo).toHaveBeenCalledWith({ top: 580, behavior: "smooth" });
    expect(target).toHaveFocus();
    expect(target).toHaveAttribute("tabindex", "-1");
    fireEvent.click(screen.getByRole("link", { name: "Usage" })); // no such section
    fireEvent.click(screen.getByRole("link", { name: "API" }), { ctrlKey: true });
    fireEvent.click(screen.getByRole("link", { name: "Elsewhere" }));
    expect(box.scrollTo).toHaveBeenCalledTimes(1);
  });

  it("scrolls the window without smoothing under reduced motion and reaches the last item at the end", () => {
    const had = window.matchMedia;
    window.matchMedia = (() => ({ matches: true })) as unknown as typeof window.matchMedia;
    const to = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    onTestFinished(() => {
      window.matchMedia = had;
      to.mockRestore();
    });
    pageHeight(0);
    section("intro", 300);
    render(<Anchor items={items} />);
    expect(screen.getByRole("link", { name: "Elsewhere" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    fireEvent.click(screen.getByRole("link", { name: "Intro" }));
    expect(to).toHaveBeenCalledWith({ top: 220, behavior: "auto" }); // default offset 80
  });
});

describe("MonthPicker and YearPicker", () => {
  const open = () => fireEvent.click(screen.getByRole("combobox"));

  it("months: arrows cross into the next and previous year, PageUp/Down switch years, limits disable", () => {
    const change = vi.fn();
    render(
      <MonthPicker
        label="Billing"
        defaultValue={new Date(2024, 0, 1)}
        minValue={new Date(2023, 11, 15)}
        maxValue={new Date(2025, 1, 10)}
        onValueChange={change}
        locale="en-US"
        placeholder="Month"
      />,
    );
    open();
    const grid = screen.getByRole("grid", { name: "2024" });
    const jan = screen.getByRole("button", { name: "January 2024" });
    expect(jan.closest("[role=gridcell]")).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(jan, { key: "ArrowLeft" }); // back into December 2023
    expect(screen.getByRole("grid", { name: "2023" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "November 2023" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "November 2023" }));
    expect(change).not.toHaveBeenCalled();
    const dec = screen.getByRole("button", { name: "December 2023" });
    fireEvent.keyDown(dec, { key: "ArrowRight" }); // forward into January 2024
    fireEvent.keyDown(screen.getByRole("button", { name: "January 2024" }), { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("button", { name: "April 2024" }), { key: "ArrowUp" });
    fireEvent.keyDown(screen.getByRole("button", { name: "January 2024" }), { key: "PageDown" });
    expect(screen.getByRole("grid", { name: "2025" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "March 2025" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    fireEvent.keyDown(screen.getByRole("button", { name: "January 2025" }), { key: "PageUp" });
    fireEvent.keyDown(screen.getByRole("button", { name: "January 2024" }), { key: "Tab" });
    fireEvent.click(screen.getByRole("button", { name: "Next year" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous year" }));
    fireEvent.click(screen.getByRole("button", { name: "May 2024" }));
    expect(change).toHaveBeenCalledWith(new Date(2024, 4, 1));
    expect(grid).toBeDefined();
  });

  it("years: a grid of twelve that pages by twelve, RTL arrows and no clear button", () => {
    const change = vi.fn();
    render(
      <YearPicker
        label="Year"
        value={new Date(2030, 0, 1)}
        onValueChange={change}
        minValue={new Date(2025, 5, 1)}
        maxValue={new Date(2032, 0, 1)}
        clearable={false}
        name="year"
      />,
    );
    open();
    expect(screen.getByRole("grid", { name: "Years" })).toBeInTheDocument();
    expect(screen.getByText("2028 – 2039")).toBeInTheDocument();
    const y2030 = screen.getByRole("button", { name: "2030" });
    y2030.style.direction = "rtl";
    fireEvent.keyDown(y2030, { key: "ArrowLeft" }); // RTL: forward
    fireEvent.keyDown(screen.getByRole("button", { name: "2031" }), { key: "ArrowUp" });
    fireEvent.keyDown(screen.getByRole("button", { name: "2028" }), { key: "ArrowUp" }); // previous decade
    expect(screen.getByText("2016 – 2027")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2024" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "Next years" }));
    expect(screen.getByRole("button", { name: "2033" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "Previous years" }));
    fireEvent.click(screen.getByRole("button", { name: "Next years" }));
    fireEvent.click(screen.getByRole("button", { name: "2029" }));
    expect(change).toHaveBeenCalledWith(new Date(2029, 0, 1));
    expect(document.querySelector<HTMLInputElement>('input[name="year"]')?.value).toBe("2030");
  });
});
