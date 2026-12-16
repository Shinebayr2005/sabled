import React from "react";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  Lightbox,
  SegmentedControl,
  Sparkline,
  Toolbar,
  ToolbarSeparator,
  VirtualList,
  type VirtualListHandle,
} from "../src";
import { formatHotkey, matchHotkey, parseHotkey } from "../src/utils/hotkey";

const images = [
  { src: "/a.jpg", alt: "Lake" },
  { src: "/b.jpg", alt: "Hill", caption: "A hill at dawn" },
  { src: "/c.jpg" },
];
const img = () => screen.getByRole("dialog").querySelector("img")!;

describe("Lightbox", () => {
  it("moves with arrows and buttons, wraps when looping and announces the position", () => {
    const change = vi.fn();
    render(<Lightbox images={images} open onOpenChange={() => {}} onIndexChange={change} />);
    const dialog = screen.getByRole("dialog", { name: "Image viewer: Lake" });
    expect(dialog).toHaveTextContent("1 / 3");
    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    expect(change).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("dialog", { name: "Image viewer" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(change).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByText("A hill at dawn")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByText("Lake")).toBeInTheDocument(); // alt doubles as the caption
  });

  it("stops at the ends without loop, and RTL swaps the arrow keys", () => {
    render(<Lightbox images={images} open onOpenChange={() => {}} loop={false} />);
    const dialog = screen.getByRole("dialog");
    dialog.style.direction = "rtl";
    expect(screen.getByRole("button", { name: "Previous image" })).toBeDisabled();
    fireEvent.keyDown(dialog, { key: "ArrowRight" }); // back in RTL: already at the start
    expect(dialog).toHaveTextContent("1 / 3");
    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    expect(dialog).toHaveTextContent("3 / 3");
    expect(screen.getByRole("button", { name: "Next image" })).toBeDisabled();
  });

  it("zooms, rotates and resets both when the image changes", () => {
    render(<Lightbox images={images} open onOpenChange={() => {}} />);
    const dialog = screen.getByRole("dialog");
    const out = screen.getByRole("button", { name: "Zoom out" });
    expect(out).toBeDisabled();
    for (let i = 0; i < 7; i++) fireEvent.keyDown(dialog, { key: i % 2 ? "+" : "=" });
    expect(img().style.transform).toContain("scale(4)");
    expect(screen.getByRole("button", { name: "Zoom in" })).toBeDisabled();
    fireEvent.keyDown(dialog, { key: "-" });
    fireEvent.click(out);
    expect(img().style.transform).toContain("scale(3)");
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    fireEvent.keyDown(dialog, { key: "r" });
    fireEvent.keyDown(dialog, { key: "R" });
    fireEvent.click(screen.getByRole("button", { name: "Rotate" }));
    expect(img().style.transform).toContain("rotate(270deg)");
    // swiping is off while zoomed in
    fireEvent.touchStart(dialog, { touches: [{ clientX: 200 }] });
    fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 20 }] });
    expect(dialog).toHaveTextContent("1 / 3");
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(img().style.transform).toBe("scale(1) rotate(0deg)");
    fireEvent.keyDown(dialog, { key: "x" }); // unhandled
  });

  it("swipes past a threshold and closes by Escape, the close button or the backdrop", () => {
    const onOpenChange = vi.fn();
    render(<Lightbox images={images} open onOpenChange={onOpenChange} />);
    const dialog = screen.getByRole("dialog");
    fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 0 }] }); // no start
    fireEvent.touchStart(dialog, { touches: [{ clientX: 200 }] });
    fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 180 }] }); // too short
    expect(dialog).toHaveTextContent("1 / 3");
    fireEvent.touchStart(dialog, { touches: [{ clientX: 200 }] });
    fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 50 }] });
    expect(dialog).toHaveTextContent("2 / 3");
    fireEvent.touchStart(dialog, { touches: [{ clientX: 50 }] });
    fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 200 }] });
    expect(dialog).toHaveTextContent("1 / 3");
    fireEvent.keyDown(dialog, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    const stage = img().parentElement!;
    fireEvent.click(img()); // the image itself doesn't close
    fireEvent.click(stage);
    expect(onOpenChange).toHaveBeenCalledTimes(3);
  });

  it("a single image has no arrows or counter; no images renders nothing", () => {
    const { rerender } = render(
      <Lightbox images={[images[0]]} open onOpenChange={() => {}} defaultIndex={5} />,
    );
    expect(screen.queryByRole("button", { name: "Next image" })).toBeNull();
    expect(screen.getByRole("dialog")).not.toHaveTextContent("1 / 1");
    rerender(<Lightbox images={[]} open onOpenChange={() => {}} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("hotkeys", () => {
  const setPlatform = (platform: string) => {
    const spy = vi.spyOn(navigator, "platform", "get").mockReturnValue(platform);
    onTestFinished(() => spy.mockRestore());
  };
  const ev = (init: KeyboardEventInit) => new KeyboardEvent("keydown", init);

  it("parses symbols, names and a lone plus", () => {
    expect(parseHotkey("⌘⇧P")).toMatchObject({ key: "p", mod: true, shift: true });
    expect(parseHotkey("⌃⌥x")).toMatchObject({ key: "x", ctrl: true, alt: true });
    expect(parseHotkey("cmd+option+esc")).toMatchObject({ key: "escape", meta: true, alt: true });
    expect(parseHotkey("control+return").key).toBe("enter");
    expect(parseHotkey("command+space")).toMatchObject({ key: " ", meta: true });
    expect(parseHotkey("mod++")).toMatchObject({ key: "+", mod: true });
    expect(parseHotkey("").key).toBe("");
  });

  it("matches mod as Ctrl off Apple devices and Meta on them, by key or physical code", () => {
    setPlatform("Win32");
    expect(matchHotkey(ev({ key: "k", ctrlKey: true }), "mod+k")).toBe(true);
    expect(matchHotkey(ev({ key: "k", metaKey: true }), "mod+k")).toBe(false);
    expect(matchHotkey(ev({ key: "к", code: "KeyK", ctrlKey: true }), "mod+k")).toBe(true);
    expect(matchHotkey(ev({ key: "!", code: "Digit1", shiftKey: true }), "shift+1")).toBe(true);
    expect(matchHotkey(ev({ key: "?", shiftKey: true }), "?")).toBe(true); // symbols ignore shift
    expect(matchHotkey(ev({ key: "K", shiftKey: true }), "k")).toBe(false);
    expect(matchHotkey(ev({ key: "x", code: "Space" }), "y")).toBe(false);
    expect(matchHotkey(ev({ key: "a", altKey: true }), parseHotkey("a"))).toBe(false);
    setPlatform("MacIntel");
    expect(matchHotkey(ev({ key: "k", metaKey: true }), "mod+k")).toBe(true);
  });

  it("formats for Apple devices and for everyone else", () => {
    setPlatform("iPhone");
    expect(formatHotkey("mod+shift+p")).toBe("⇧⌘P"); // Apple's order: ⌃⌥⇧⌘
    expect(formatHotkey("ctrl+alt+space")).toBe("⌃⌥Space");
    expect(formatHotkey("meta+escape")).toBe("⌘Escape");
    vi.restoreAllMocks();
    setPlatform("Linux x86_64");
    expect(formatHotkey("mod+shift+p")).toBe("Ctrl+Shift+P");
    expect(formatHotkey("meta+alt+enter")).toBe("Win+Alt+Enter");
    expect(formatHotkey("?")).toBe("?");
  });
});

describe("Toolbar", () => {
  it("moves with arrows, wraps when looping, jumps with Home/End and leaves text fields alone", () => {
    const onKeyDown = vi.fn();
    const onFocus = vi.fn();
    render(
      <Toolbar aria-label="Format" onKeyDown={onKeyDown} onFocus={onFocus}>
        <button type="button">Bold</button>
        <button type="button" disabled>
          Off
        </button>
        <ToolbarSeparator />
        <input aria-label="Size" />
        <button type="button">Link</button>
      </Toolbar>,
    );
    const bold = screen.getByRole("button", { name: "Bold" });
    const size = screen.getByRole("textbox", { name: "Size" });
    const link = screen.getByRole("button", { name: "Link" });
    expect(bold).toHaveAttribute("tabindex", "0");
    expect(link).toHaveAttribute("tabindex", "-1");
    bold.focus();
    fireEvent.keyDown(bold, { key: "ArrowLeft" });
    expect(link).toHaveFocus();
    expect(link).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(link, { key: "ArrowRight" });
    expect(bold).toHaveFocus();
    fireEvent.keyDown(bold, { key: "ArrowRight" });
    expect(size).toHaveFocus();
    fireEvent.keyDown(size, { key: "ArrowRight" }); // caret movement stays in the field
    expect(size).toHaveFocus();
    fireEvent.keyDown(size, { key: "End" });
    expect(link).toHaveFocus();
    fireEvent.keyDown(link, { key: "Home" });
    expect(bold).toHaveFocus();
    fireEvent.keyDown(bold, { key: "a" });
    expect(bold).toHaveFocus();
    expect(onKeyDown).toHaveBeenCalled();
    expect(onFocus).toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("toolbar"), { key: "ArrowRight" }); // not an item
  });

  it("vertical toolbars use up and down and stop at the ends without loop", () => {
    render(
      <Toolbar
        aria-label="Steps"
        orientation="vertical"
        loop={false}
        onKeyDown={(e) => e.key === "x" && e.preventDefault()}
      >
        <button type="button">One</button>
        <button type="button">Two</button>
        <ToolbarSeparator className="custom-sep" />
      </Toolbar>,
    );
    const [one, two] = screen.getAllByRole("button");
    expect(screen.getByRole("toolbar")).toHaveAttribute("aria-orientation", "vertical");
    expect(document.querySelector(".custom-sep")).not.toBeNull();
    one.focus();
    fireEvent.keyDown(one, { key: "ArrowUp" });
    expect(one).toHaveFocus();
    fireEvent.keyDown(one, { key: "ArrowDown" });
    expect(two).toHaveFocus();
    fireEvent.keyDown(two, { key: "ArrowDown" });
    expect(two).toHaveFocus();
    fireEvent.keyDown(two, { key: "x" }); // handled by the consumer
    expect(two).toHaveFocus();
  });
});

describe("VirtualList", () => {
  it("renders the visible window, scrolls to an index and reports reaching the end", () => {
    const end = vi.fn();
    const ref = React.createRef<VirtualListHandle>();
    render(
      <VirtualList
        ref={ref}
        count={1000}
        height={200}
        itemHeight={(i) => (i % 2 ? 30 : 50)}
        gap={2}
        overscan={1}
        getKey={(i) => "row-" + i}
        onEndReached={end}
        aria-label="Rows"
      >
        {(i) => <span>Row {i}</span>}
      </VirtualList>,
    );
    const list = screen.getByRole("list", { name: "Rows" });
    expect(screen.getByText("Row 0")).toBeInTheDocument();
    expect(screen.queryByText("Row 500")).toBeNull();
    expect(end).not.toHaveBeenCalled();
    act(() => ref.current!.scrollToIndex(500));
    fireEvent.scroll(list);
    expect(screen.getByText("Row 500")).toBeInTheDocument();
    for (const align of ["center", "end"] as const) {
      act(() => ref.current!.scrollToIndex(5000, align)); // clamped to the last row
      fireEvent.scroll(list);
    }
    expect(screen.getByText("Row 999")).toBeInTheDocument();
    expect(end).toHaveBeenCalledTimes(1);
    expect(ref.current!.element).toBe(list);
  });

  it("an empty list renders no rows", () => {
    render(<VirtualList count={0}>{(i) => <span>Row {i}</span>}</VirtualList>);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});

describe("SegmentedControl", () => {
  it("arrows wrap over enabled options, Home/End jump and RTL flips the arrows", () => {
    const change = vi.fn();
    render(
      <SegmentedControl
        aria-label="View"
        options={["Day", { value: "week", label: "Week", disabled: true }, "Month", "Year"]}
        onValueChange={change}
        color="primary"
        radius="full"
        size="lg"
        fullWidth
      />,
    );
    const group = screen.getByRole("radiogroup");
    const radio = (name: string) => screen.getByRole("radio", { name });
    expect(radio("Day")).toHaveAttribute("aria-checked", "true");
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(change).toHaveBeenLastCalledWith("Month"); // skips the disabled one
    expect(radio("Month")).toHaveFocus();
    fireEvent.keyDown(group, { key: "End" });
    fireEvent.keyDown(group, { key: "ArrowDown" });
    expect(change).toHaveBeenLastCalledWith("Day");
    fireEvent.keyDown(group, { key: "ArrowUp" });
    expect(change).toHaveBeenLastCalledWith("Year");
    fireEvent.keyDown(group, { key: "Home" });
    fireEvent.keyDown(group, { key: "Tab" });
    fireEvent.click(radio("Day")); // already selected
    expect(change).toHaveBeenCalledTimes(5); // Home picked Day; clicking it again does not
    group.style.direction = "rtl";
    fireEvent.keyDown(group, { key: "ArrowLeft" });
    expect(change).toHaveBeenLastCalledWith("Month");
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(change).toHaveBeenLastCalledWith("Day");
  });

  it("with no selectable value the thumb hides and the first radio takes focus", () => {
    render(<SegmentedControl options={["A", "B"]} value="" disabled />);
    expect(screen.getByRole("radio", { name: "A" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-disabled", "true");
    const thumb = screen.getByRole("radiogroup").querySelector<HTMLElement>("span[aria-hidden]")!;
    expect(thumb.style.opacity).toBe("0");
  });
});

describe("Sparkline", () => {
  const rect = (el: Element) =>
    (el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 120, height: 32 }) as DOMRect);

  it("draws area, line and bar variants with smooth curves and a hover guide", () => {
    const { container, rerender } = render(
      <Sparkline aria-label="Sales" data={[1, 4, 2, 8]} curve="smooth" format={(v) => v + "k"} />,
    );
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-label")).toContain("from 1k to 8k, low 1k, high 8k");
    rect(svg);
    fireEvent.pointerMove(svg, { clientX: 0 });
    expect(svg.querySelector("line")).not.toBeNull();
    fireEvent.pointerLeave(svg);
    expect(svg.querySelector("line")).toBeNull();
    rerender(<Sparkline aria-label="Sales" data={[3, 3]} variant="line" showLast={false} />);
    expect(svg.querySelector("circle")).toBeNull();
    rerender(<Sparkline aria-label="Sales" data={[1, 5, 3]} variant="bar" animate={false} />);
    expect(svg.querySelectorAll("rect").length).toBeGreaterThanOrEqual(3);
    rect(svg);
    fireEvent.pointerMove(svg, { clientX: 119 });
    expect(svg.querySelectorAll("rect[opacity='0.45']").length).toBeGreaterThan(0);
  });

  it("handles one value, no values and a non-interactive line", () => {
    const { container, rerender } = render(<Sparkline aria-label="One" data={[5]} />);
    const svg = container.querySelector("svg")!;
    rerender(<Sparkline aria-label="None" data={[]} />);
    fireEvent.pointerMove(svg, { clientX: 10 });
    expect(svg.querySelector("circle")).toBeNull();
    rerender(<Sparkline aria-label="Fixed" data={[1, 2]} interactive={false} />);
    fireEvent.pointerMove(svg, { clientX: 10 });
    expect(svg.querySelector("line")).toBeNull();
  });
});
