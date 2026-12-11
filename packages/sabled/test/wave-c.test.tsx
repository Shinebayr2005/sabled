// Wave C (1.0): data display and navigation.
import React, { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { axeViolations } from "./axe";
import { waveC } from "./wave-c-cases";
import { encodeQr } from "../src/components/qr-code/qr";
import { formatDuration } from "../src/components/statistic/Statistic";
import {
  Anchor,
  Breadcrumbs,
  Burger,
  CommandPalette,
  ContextMenu,
  Menu,
  Menubar,
  Navbar,
  NavbarLink,
  Sidebar,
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
  const five = ["A", "B", "C", "D", "E"].map((t) => <div key={t}>{t}</div>);
  it("shows a fraction, a progress bar or dynamic dots", () => {
    const { rerender, unmount } = render(
      <Carousel aria-label="P" pagination="fraction" defaultIndex={2}>
        {five}
      </Carousel>,
    );
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText(/\/ 5/)).toBeInTheDocument();
    rerender(
      <Carousel aria-label="P" pagination="progress" defaultIndex={2}>
        {five}
      </Carousel>,
    );
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "3");
    unmount();
    render(
      <Carousel aria-label="P" pagination="dynamic" defaultIndex={0}>
        {five}
      </Carousel>,
    );
    expect(screen.getAllByRole("button", { name: /Go to slide/ })).toHaveLength(5);
    expect(screen.getByRole("button", { name: "Go to slide 5" })).toHaveAttribute("tabindex", "-1");
  });
  it("stacked effects hide the slides out of view and go round with loop", () => {
    const fn = vi.fn();
    const { container } = render(
      <Carousel aria-label="P" effect="fade" loop onIndexChange={fn}>
        {five}
      </Carousel>,
    );
    const slides = container.querySelectorAll("[data-slide]");
    expect(slides[0]).not.toHaveAttribute("aria-hidden");
    expect(slides[1]).toHaveAttribute("aria-hidden", "true");
    expect((slides[1].firstElementChild as HTMLElement).inert).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(fn).toHaveBeenLastCalledWith(4);
  });
  it("slide loop goes round through hidden copies at both ends", () => {
    const fn = vi.fn();
    const { container } = render(
      <Carousel aria-label="P" loop slidesPerView={3} onIndexChange={fn}>
        {five}
      </Carousel>,
    );
    const copies = container.querySelectorAll<HTMLElement>("[data-clone]");
    expect(copies).toHaveLength(8); // 4 a side: 3 in view and one more
    copies.forEach((c) => {
      expect(c).toHaveAttribute("aria-hidden", "true");
      expect(c.inert).toBe(true);
    });
    expect(screen.getAllByRole("group", { name: /of 5/ })).toHaveLength(5);
    // every slide can lead when going round, so a dot for each
    expect(screen.getAllByRole("button", { name: /Go to slide/ })).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(fn).toHaveBeenLastCalledWith(4);
  });
  it("cards follow a drag and move on release", async () => {
    const fn = vi.fn();
    const { container } = render(
      <Carousel aria-label="P" effect="cards" onIndexChange={fn}>
        {five}
      </Carousel>,
    );
    const track = container.querySelector(".sb-carousel-track") as HTMLElement;
    Object.defineProperty(track, "offsetWidth", { value: 400 });
    fireEvent.pointerDown(track, { button: 0, clientX: 300, pointerId: 1 });
    fireEvent.pointerMove(track, { clientX: 200, pointerId: 1 });
    expect(track).toHaveAttribute("data-dragging", "true");
    fireEvent.pointerUp(track, { clientX: 200, pointerId: 1 });
    expect(fn).toHaveBeenLastCalledWith(1);
    // the click that ends a drag is swallowed once; let that guard expire
    await new Promise((r) => setTimeout(r, 0));
  });
  it("pressing a coverflow neighbour goes to it", () => {
    const fn = vi.fn();
    const { container } = render(
      <Carousel aria-label="P" effect="coverflow" onIndexChange={fn}>
        {five}
      </Carousel>,
    );
    fireEvent.click(container.querySelectorAll("[data-slide]")[2]);
    expect(fn).toHaveBeenLastCalledWith(2);
  });
  it("thumbnails pick a slide and replace the dots", () => {
    const fn = vi.fn();
    render(
      <Carousel
        aria-label="P"
        effect="fade"
        onIndexChange={fn}
        thumbnails={["a", "b", "c", "d", "e"].map((t) => (
          <span key={t}>{t}</span>
        ))}
      >
        {five}
      </Carousel>,
    );
    const thumbs = screen.getAllByRole("button", { name: /Go to slide/ });
    expect(thumbs).toHaveLength(5);
    fireEvent.click(thumbs[3]);
    expect(fn).toHaveBeenLastCalledWith(3);
    expect(thumbs[3]).toHaveAttribute("aria-current", "true");
  });
  it("autoplay advances and pause stops it", () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    render(
      <Carousel aria-label="P" autoplay={1000} onIndexChange={fn}>
        {five}
      </Carousel>,
    );
    act(() => vi.advanceTimersByTime(1000));
    expect(fn).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Pause slides" }));
    fn.mockClear();
    act(() => vi.advanceTimersByTime(3000));
    expect(fn).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
  it("keeps the old dots={false}", () => {
    render(
      <Carousel aria-label="P" dots={false}>
        {five}
      </Carousel>,
    );
    expect(screen.queryByRole("button", { name: /Go to slide/ })).toBeNull();
  });
  it("has no axe violations in each effect", async () => {
    for (const effect of ["slide", "fade", "cards", "coverflow"] as const) {
      const { container, unmount } = render(
        <Carousel aria-label="P" effect={effect} pagination="dynamic">
          {five}
        </Carousel>,
      );
      expect(await axeViolations(container)).toEqual([]);
      unmount();
    }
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

describe("Breadcrumbs", () => {
  it("marks the last item and collapses the middle", () => {
    render(
      <Breadcrumbs
        maxItems={3}
        items={[
          { label: "Home", href: "/" },
          { label: "A", href: "/a" },
          { label: "B", href: "/b" },
          { label: "Here" },
        ]}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByText("Here")).toHaveAttribute("aria-current", "page");
    expect(screen.queryByText("A")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show all breadcrumbs" }));
    expect(screen.getByRole("link", { name: "A" })).toBeInTheDocument();
  });
});

describe("Burger", () => {
  it("toggles and reports aria-expanded", () => {
    const fn = vi.fn();
    render(<Burger open={false} onOpenChange={fn} />);
    const b = screen.getByRole("button", { name: "Open menu" });
    expect(b).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(b);
    expect(fn).toHaveBeenCalledWith(true);
  });
});

describe("Menu", () => {
  it("opens the branch of the selected item and selects on click", () => {
    const fn = vi.fn();
    render(
      <Menu
        defaultSelectedKey="api"
        onSelectedKeyChange={fn}
        items={[
          { key: "web", label: "Web", children: [{ key: "api", label: "API", href: "#api" }] },
          { key: "docs", label: "Docs", href: "#docs" },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "Web" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "API" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(screen.getByRole("link", { name: "Docs" }));
    expect(fn).toHaveBeenCalledWith("docs");
    fireEvent.click(screen.getByRole("button", { name: "Web" }));
    expect(screen.queryByRole("link", { name: "API" })).toBeNull();
  });
});

describe("Navbar", () => {
  it("shows the mobile menu behind the burger", () => {
    render(
      <Navbar brand="Acme">
        <NavbarLink href="#a">About</NavbarLink>
      </Navbar>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getAllByRole("link", { name: "About" })).toHaveLength(2);
  });
});

describe("Sidebar", () => {
  it("collapses", () => {
    const fn = vi.fn();
    render(
      <Sidebar onCollapsedChange={fn}>
        <p>x</p>
      </Sidebar>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(fn).toHaveBeenCalledWith(true);
    expect(screen.getByRole("complementary", { name: "Sidebar" })).toHaveAttribute(
      "data-collapsed",
      "true",
    );
  });
});

describe("Anchor", () => {
  it("links to sections", () => {
    render(<Anchor items={[{ href: "#intro", title: "Intro" }]} />);
    expect(screen.getByRole("link", { name: "Intro" })).toHaveAttribute("href", "#intro");
  });
});

describe("ContextMenu", () => {
  it("opens on right-click and Shift+F10, runs an action", () => {
    const fn = vi.fn();
    render(
      <ContextMenu
        items={[
          { key: "copy", label: "Copy" },
          { key: "paste", label: "Paste" },
        ]}
        onAction={fn}
      >
        <button type="button">Target</button>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByText("Target"));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Copy" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Enter" });
    expect(fn).toHaveBeenCalledWith("paste");
    fireEvent.keyDown(screen.getByText("Target"), { key: "F10", shiftKey: true });
    expect(screen.getAllByRole("menu").length).toBeGreaterThan(0);
  });
});

describe("Menubar", () => {
  it("moves between menus with arrows", () => {
    const fn = vi.fn();
    render(
      <Menubar
        onAction={fn}
        menus={[
          { key: "file", label: "File", items: [{ key: "new", label: "New" }] },
          { key: "edit", label: "Edit", items: [{ key: "undo", label: "Undo" }] },
        ]}
      />,
    );
    const file = screen.getByRole("menuitem", { name: "File" });
    file.focus();
    fireEvent.keyDown(file, { key: "ArrowRight" });
    expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Edit" }), { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Undo" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowLeft" });
    expect(screen.getByRole("menuitem", { name: "New" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Enter" });
    expect(fn).toHaveBeenCalledWith("file", "new");
  });
});

describe("CommandPalette", () => {
  it("opens with the hotkey, filters and runs", () => {
    const run = vi.fn();
    render(
      <CommandPalette
        commands={[
          { key: "new", label: "New file", onSelect: run },
          { key: "theme", label: "Toggle theme", keywords: ["dark"] },
        ]}
      />,
    );
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    const input = screen.getByRole("combobox", { name: "Search commands" });
    fireEvent.change(input, { target: { value: "dark" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.change(input, { target: { value: "new" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(run).toHaveBeenCalled();
  });

  it("opens on other keyboard layouts by physical key", () => {
    render(<CommandPalette commands={[{ key: "a", label: "A" }]} />);
    fireEvent.keyDown(document, { key: "к", code: "KeyK", ctrlKey: true });
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();
  });

  it("runs a command from its shortcut, but not while typing a plain key", () => {
    const create = vi.fn();
    const help = vi.fn();
    render(
      <>
        <input aria-label="Notes" />
        <CommandPalette
          commands={[
            { key: "new", label: "New file", shortcut: "mod+n", onSelect: create },
            { key: "help", label: "Help", shortcut: "?", onSelect: help },
          ]}
        />
      </>,
    );
    const notes = screen.getByRole("textbox", { name: "Notes" });
    fireEvent.keyDown(notes, { key: "?", shiftKey: true });
    expect(help).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: "?", shiftKey: true });
    expect(help).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(notes, { key: "n", ctrlKey: true });
    expect(create).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shortcutScope limits shortcuts to focus inside an element", () => {
    const run = vi.fn();
    const Demo = () => {
      const area = React.useRef<HTMLDivElement>(null);
      return (
        <>
          <button>Outside</button>
          <div ref={area}>
            <button>Inside</button>
          </div>
          <CommandPalette
            shortcutScope={area}
            commands={[{ key: "x", label: "X", shortcut: "mod+e", onSelect: run }]}
          />
        </>
      );
    };
    render(<Demo />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Outside" }), { key: "e", ctrlKey: true });
    expect(run).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("button", { name: "Inside" }), { key: "e", ctrlKey: true });
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("shows shortcuts in the platform's style", () => {
    render(
      <CommandPalette
        defaultOpen
        commands={[{ key: "p", label: "Print", shortcut: "mod+shift+p" }]}
      />,
    );
    expect(screen.getByText("Ctrl+Shift+P")).toBeInTheDocument();
  });
});
