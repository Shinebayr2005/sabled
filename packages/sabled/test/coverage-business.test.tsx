import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import {
  Collapse,
  DrawerForm,
  FilterBar,
  Input,
  SavedViews,
  Scheduler,
  Transition,
  type FilterField,
} from "../src";

// A ResizeObserver that reports a fixed width, so width-driven layouts can be exercised in jsdom.
function observeWidth(width: number) {
  class RO {
    constructor(private cb: ResizeObserverCallback) {}
    observe() {
      this.cb([{ contentRect: { width, height: 40 } } as ResizeObserverEntry], this as never);
    }
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", RO);
}
afterEach(() => vi.unstubAllGlobals());

describe("Collapse", () => {
  it("hides closed content from the tab order and keeps it mounted by default", () => {
    const { container, rerender } = render(
      <Collapse open={false}>
        <button>Inside</button>
      </Collapse>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-state", "closed");
    expect(root.style.visibility).toBe("hidden");
    expect(root.style.gridTemplateRows).toBe("0fr");
    expect(root.style.opacity).toBe("0");
    expect(screen.queryByText("Inside")).toBeNull();
    rerender(
      <Collapse open>
        <button>Inside</button>
      </Collapse>,
    );
    expect(root).toHaveAttribute("data-state", "open");
    expect(root.style.gridTemplateRows).toBe("1fr");
    expect(root.style.transition).toContain("grid-template-rows 200ms");
    rerender(
      <Collapse open={false}>
        <button>Inside</button>
      </Collapse>,
    );
    expect(screen.getByText("Inside")).toBeInTheDocument();
  });

  it("unmounts after the height transition when keepMounted is off", () => {
    const end = vi.fn();
    const { container, rerender } = render(
      <Collapse open keepMounted={false} fade={false} onTransitionEnd={end}>
        Text
      </Collapse>,
    );
    const root = container.firstElementChild as HTMLElement;
    rerender(
      <Collapse open={false} keepMounted={false} fade={false} onTransitionEnd={end}>
        Text
      </Collapse>,
    );
    expect(root.style.opacity).toBe("");
    // a child's transition and other properties are ignored
    fireEvent.transitionEnd(root.firstElementChild!, { propertyName: "grid-template-rows" });
    fireEvent.transitionEnd(root, { propertyName: "opacity" });
    expect(screen.getByText("Text")).toBeInTheDocument();
    expect(end).not.toHaveBeenCalled();
    fireEvent.transitionEnd(root, { propertyName: "grid-template-rows" });
    expect(screen.queryByText("Text")).toBeNull();
    expect(end).toHaveBeenCalledTimes(1);
  });

  it("closes at once with no duration under reduced motion", () => {
    const mm = vi.fn(() => ({ matches: true }));
    vi.stubGlobal("matchMedia", mm);
    const { container, rerender } = render(
      <Collapse open keepMounted={false}>
        Fast
      </Collapse>,
    );
    expect((container.firstElementChild as HTMLElement).style.transition).toBe("");
    rerender(
      <Collapse open={false} keepMounted={false}>
        Fast
      </Collapse>,
    );
    expect(screen.queryByText("Fast")).toBeNull();
  });
});

describe("Transition", () => {
  it("enters on the next frames and unmounts after leaving", () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(
        <Transition show={false} transition="slide-up" duration={100}>
          <div>Panel</div>
        </Transition>,
      );
      expect(screen.queryByText("Panel")).toBeNull();
      rerender(
        <Transition show transition="slide-up" duration={100}>
          <div>Panel</div>
        </Transition>,
      );
      const el = screen.getByText("Panel");
      expect(el.style.transform).toBe("translateY(12px)");
      act(() => {
        vi.advanceTimersByTime(50);
      });
      expect(el.style.transform).toBe("");
      expect(el.style.transition).toContain("opacity 100ms");
      rerender(
        <Transition show={false} transition="slide-up" duration={100}>
          <div>Panel</div>
        </Transition>,
      );
      expect(el.style.opacity).toBe("0");
      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(screen.queryByText("Panel")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps a hidden element in the DOM with keepMounted", () => {
    render(
      <Transition show={false} keepMounted transition="pop">
        <div style={{ color: "red" }}>Kept</div>
      </Transition>,
    );
    const el = screen.getByText("Kept");
    expect(el).toHaveAttribute("hidden");
    expect(el.style.color).toBe("red");
    expect(el.style.transform).toBe("scale(0.9) translateY(4px)");
  });
});

const fields: FilterField[] = [
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Paid", value: "paid" },
      { label: "Due", value: "due" },
    ],
  },
  { key: "from", endKey: "to", label: "Dates", type: "dates" },
  { key: "min", label: "Minimum", type: "number" },
];

describe("FilterBar", () => {
  it("shows a chip per active filter and removes date ranges as a pair", () => {
    const change = vi.fn();
    render(
      <FilterBar
        fields={fields}
        value={{ status: "paid", from: "2026-01-05", to: "2026-01-09", min: 3, other: "x" }}
        onChange={change}
        labels={{ clear: "Reset" }}
      />,
    );
    expect(screen.getByText("Status · Paid")).toBeInTheDocument();
    expect(screen.getByText("Dates · 2026-01-05 – 2026-01-09")).toBeInTheDocument();
    expect(screen.getByText("Minimum · 3")).toBeInTheDocument();
    const closers = screen.getAllByRole("button", { name: /remove|close/i });
    fireEvent.click(closers[1]);
    expect(change).toHaveBeenLastCalledWith({ status: "paid", min: 3, other: "x" });
    fireEvent.click(closers[2]);
    expect(change).toHaveBeenLastCalledWith({
      status: "paid",
      from: "2026-01-05",
      to: "2026-01-09",
      other: "x",
    });
    fireEvent.click(screen.getByText("Reset"));
    expect(change).toHaveBeenLastCalledWith({});
  });

  it("falls back to the raw value for an unknown option and hides chips when empty", () => {
    const { rerender } = render(
      <FilterBar fields={fields} value={{ status: "gone" }} onChange={() => {}} />,
    );
    expect(screen.getByText("Status · gone")).toBeInTheDocument();
    rerender(<FilterBar fields={fields} value={{}} onChange={() => {}} />);
    expect(screen.queryByText("Clear all")).toBeNull();
  });

  it("updates and clears a number filter inline", () => {
    const change = vi.fn();
    render(<FilterBar fields={[fields[2]]} value={{ min: 2 }} onChange={change} />);
    const input = screen.getByRole("spinbutton", { name: "Minimum" }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "7" } });
    fireEvent.blur(input);
    expect(change).toHaveBeenLastCalledWith({ min: 7 });
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.blur(input);
    expect(change).toHaveBeenLastCalledWith({});
  });

  it("collects edits in a sheet on narrow screens and applies or discards them", () => {
    observeWidth(320);
    const change = vi.fn();
    render(
      <FilterBar
        fields={[fields[2]]}
        value={{ min: 1 }}
        onChange={change}
        labels={{ filters: "Filter", apply: "Use", cancel: "Back" }}
      />,
    );
    expect(screen.queryByRole("spinbutton", { name: "Minimum" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    const input = screen.getByRole("spinbutton", { name: "Minimum" });
    fireEvent.change(input, { target: { value: "9" } });
    fireEvent.blur(input);
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Use" }));
    expect(change).toHaveBeenCalledWith({ min: 9 });
    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(change).toHaveBeenCalledTimes(1);
  });
});

describe("DrawerForm", () => {
  it("closes after a clean save and on cancel when nothing changed", async () => {
    const close = vi.fn();
    const save = vi.fn().mockResolvedValue({ name: undefined });
    render(
      <DrawerForm open title="Edit" onSave={save} onOpenChange={close} labels={{ save: "Store" }}>
        <Input label="Name" name="name" defaultValue="Ana" />
      </DrawerForm>,
    );
    fireEvent.click(screen.getByText("Cancel"));
    await waitFor(() => expect(close).toHaveBeenCalledWith(false));
    fireEvent.click(screen.getByText("Store"));
    await waitFor(() => expect(save).toHaveBeenCalledWith({ name: "Ana" }));
    await waitFor(() => expect(close).toHaveBeenCalledTimes(2));
  });

  it("shows an alert when saving throws and keeps the drawer open", async () => {
    const close = vi.fn();
    render(
      <DrawerForm
        open
        title="Edit"
        onSave={() => Promise.reject(new Error("down"))}
        onOpenChange={close}
        labels={{ error: "Saving failed" }}
      >
        <Input label="Name" name="name" />
      </DrawerForm>,
    );
    fireEvent.click(screen.getByText("Save"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Saving failed");
    expect(close).not.toHaveBeenCalled();
  });

  it("asks before discarding edits and closes only when confirmed", async () => {
    const close = vi.fn();
    render(
      <DrawerForm open title="Edit" onSave={vi.fn()} onOpenChange={close}>
        <Input label="Name" name="name" />
      </DrawerForm>,
    );
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "x" } });
    fireEvent.click(screen.getByText("Cancel"));
    let ask = await screen.findByRole("dialog", { name: "Discard changes?" });
    fireEvent.click(within(ask).getByText("Cancel"));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Discard changes?" })).toBeNull(),
    );
    expect(close).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByText("Cancel")[0]);
    ask = await screen.findByRole("dialog", { name: "Discard changes?" });
    fireEvent.click(within(ask).getByText("Confirm"));
    await waitFor(() => expect(close).toHaveBeenCalledWith(false));
  });
});

describe("SavedViews", () => {
  it("saves the current view under a new name and deletes one", () => {
    const change = vi.fn();
    const current = { layout: {}, filters: { s: "a" } };
    render(
      <SavedViews
        views={{ Old: current }}
        current={current}
        onChange={change}
        onApply={() => {}}
        label="Name"
        saveLabel="Keep"
      />,
    );
    const save = screen.getByRole("button", { name: "Keep" });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Old" } });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: " Mine " } });
    expect(save).toBeEnabled();
    fireEvent.click(save);
    expect(change).toHaveBeenLastCalledWith(expect.objectContaining({ Old: current }));
    expect(Object.keys(change.mock.lastCall![0])).toHaveLength(2);
    expect(screen.getByLabelText("Name")).toHaveValue("");
    fireEvent.click(screen.getByRole("button", { name: /remove|close/i }));
    expect(change).toHaveBeenLastCalledWith({});
  });
});

describe("Scheduler", () => {
  it("moves between days, shows partial events and clickable titles", () => {
    const date = new Date(2026, 3, 8);
    const move = vi.fn();
    const click = vi.fn();
    const events = [
      { id: "b", title: "Late", start: new Date(2026, 3, 8, 22), end: new Date(2026, 3, 9, 2) },
      { id: "a", title: "Early", start: new Date(2026, 3, 8, 9), end: new Date(2026, 3, 8, 10) },
      { id: "z", title: "Broken", start: new Date(2026, 3, 8, 9), end: new Date(2026, 3, 8, 9) },
    ];
    const { rerender } = render(
      <Scheduler
        date={date}
        onDateChange={move}
        events={events}
        onEventClick={click}
        labels={{ previous: "Back", next: "On", today: "Now" }}
      />,
    );
    const titles = screen.getAllByRole("article").map((a) => a.textContent);
    expect(titles[0]).toContain("Early");
    expect(titles[1]).toContain("…");
    expect(screen.queryByText("Broken")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Early" }));
    expect(click).toHaveBeenCalledWith(events[1]);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(move.mock.lastCall![0].getDate()).toBe(7);
    fireEvent.click(screen.getByRole("button", { name: "On" }));
    expect(move.mock.lastCall![0].getDate()).toBe(9);
    fireEvent.click(screen.getByRole("button", { name: "Now" }));
    expect(move.mock.lastCall![0].toDateString()).toBe(new Date().toDateString());
    rerender(<Scheduler date={date} onDateChange={move} events={[]} emptyContent="Free day" />);
    expect(screen.getByText("Free day")).toBeInTheDocument();
  });
});
