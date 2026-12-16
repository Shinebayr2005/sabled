import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { DragHandle, Sheet, SortableList } from "../src";

const frames = () =>
  act(async () => {
    await new Promise((r) => requestAnimationFrame(() => r(null)));
  });

function Fruits({
  onReorder = () => {},
  disabled,
}: {
  onReorder?: (x: string[]) => void;
  disabled?: boolean;
}) {
  const [items, setItems] = useState(["Apple", "Banana", "Cherry"]);
  return (
    <SortableList
      items={items}
      getKey={(x) => x}
      disabled={disabled}
      onReorder={(next) => {
        setItems(next);
        onReorder(next);
      }}
    >
      {(item, { handleProps, dragging }) => (
        <div data-testid={item} data-moving={dragging || undefined}>
          <DragHandle {...handleProps} />
          {item}
        </div>
      )}
    </SortableList>
  );
}

const handle = (name: string) => screen.getByRole("button", { name: "Move " + name });
const status = () => screen.getByRole("status").textContent;
const order = () => screen.getAllByRole("listitem").map((li) => li.textContent);

describe("SortableList keyboard", () => {
  it("picks up, moves, jumps to the ends and drops with announcements", async () => {
    const reorder = vi.fn();
    render(<Fruits onReorder={reorder} />);
    const apple = handle("Apple");
    fireEvent.keyDown(apple, { key: "ArrowDown" }); // nothing held yet
    expect(status()).toBe("");
    fireEvent.keyDown(apple, { key: " " });
    expect(status()).toContain("Picked up Apple. Position 1 of 3");
    expect(handle("Apple")).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(handle("Apple"), { key: "ArrowDown" });
    expect(order()).toEqual(["Banana", "Apple", "Cherry"]);
    expect(status()).toBe("Apple, position 2 of 3.");
    fireEvent.keyDown(handle("Apple"), { key: "End" });
    expect(order()).toEqual(["Banana", "Cherry", "Apple"]);
    fireEvent.keyDown(handle("Apple"), { key: "ArrowRight" }); // clamped at the end
    fireEvent.keyDown(handle("Apple"), { key: "Home" });
    expect(order()).toEqual(["Apple", "Banana", "Cherry"]);
    fireEvent.keyDown(handle("Apple"), { key: "ArrowLeft" });
    fireEvent.keyDown(handle("Apple"), { key: "x" }); // ignored while held
    fireEvent.keyDown(handle("Apple"), { key: "End" });
    fireEvent.keyDown(handle("Apple"), { key: "Enter" });
    expect(reorder).toHaveBeenCalledWith(["Banana", "Cherry", "Apple"]);
    expect(status()).toBe("Apple dropped at position 3 of 3.");
    await frames();
    expect(handle("Apple")).toHaveAttribute("aria-pressed", "false");
  });

  it("dropping in place does not reorder, and Escape or Tab cancel", () => {
    const reorder = vi.fn();
    render(<Fruits onReorder={reorder} />);
    fireEvent.keyDown(handle("Banana"), { key: "Enter" });
    fireEvent.keyDown(handle("Banana"), { key: " " });
    expect(reorder).not.toHaveBeenCalled();
    fireEvent.keyDown(handle("Banana"), { key: " " });
    fireEvent.keyDown(handle("Banana"), { key: "ArrowUp" });
    fireEvent.keyDown(handle("Banana"), { key: "Escape" });
    expect(status()).toBe("Move cancelled. Banana is back at position 2.");
    expect(order()).toEqual(["Apple", "Banana", "Cherry"]);
    fireEvent.keyDown(handle("Cherry"), { key: " " });
    fireEvent.keyDown(handle("Cherry"), { key: "Tab" });
    expect(status()).toContain("Cherry is back at position 3");
    expect(reorder).not.toHaveBeenCalled();
  });

  it("ignores keys and pointers when disabled", () => {
    const reorder = vi.fn();
    render(<Fruits onReorder={reorder} disabled />);
    fireEvent.keyDown(handle("Apple"), { key: " " });
    fireEvent.pointerDown(handle("Apple"), { button: 0, clientY: 10 });
    expect(status()).toBe("");
    expect(handle("Apple").style.cursor).toBe("");
  });
});

describe("SortableList pointer", () => {
  it("drags a row past its neighbours and drops it there", () => {
    const reorder = vi.fn();
    render(<Fruits onReorder={reorder} />);
    const rows = screen.getAllByRole("listitem");
    rows.forEach((row, i) => {
      row.getBoundingClientRect = () =>
        ({ top: i * 40, height: 32, bottom: i * 40 + 32, left: 0, right: 0, width: 0 }) as DOMRect;
    });
    const apple = handle("Apple");
    fireEvent.pointerDown(apple, { button: 2, clientY: 10 }); // not the main button
    expect(screen.getByTestId("Apple")).not.toHaveAttribute("data-moving");
    fireEvent.pointerDown(apple, { button: 0, clientY: 10 });
    expect(screen.getByTestId("Apple")).toHaveAttribute("data-moving");
    expect(apple.style.cursor).toBe("grabbing");
    fireEvent.pointerMove(apple, { clientY: 95 });
    expect(rows[0].style.transform).toBe("translateY(85px)");
    expect(rows[1].style.transform).toBe("translateY(-40px)");
    expect(rows[2].style.transform).toBe("translateY(-40px)");
    fireEvent.pointerUp(apple);
    expect(reorder).toHaveBeenCalledWith(["Banana", "Cherry", "Apple"]);
    expect(status()).toBe("Apple moved to position 3 of 3.");
  });

  it("shifts rows down when dragging up and does nothing when dropped in place", () => {
    const reorder = vi.fn();
    render(<Fruits onReorder={reorder} />);
    const rows = screen.getAllByRole("listitem");
    rows.forEach((row, i) => {
      row.getBoundingClientRect = () => ({ top: i * 40, height: 32 }) as DOMRect;
    });
    const cherry = handle("Cherry");
    fireEvent.pointerDown(cherry, { button: 0, clientY: 90 });
    fireEvent.pointerMove(cherry, { clientY: 0 });
    expect(rows[0].style.transform).toBe("translateY(40px)");
    fireEvent.pointerMove(cherry, { clientY: 90 });
    fireEvent.pointerCancel(cherry);
    expect(reorder).not.toHaveBeenCalled();
  });
});

describe("Sheet", () => {
  function Demo(props: Partial<React.ComponentProps<typeof Sheet>>) {
    const [open, setOpen] = useState(true);
    return (
      <>
        <span data-testid="state">{String(open)}</span>
        <Sheet open={open} onOpenChange={setOpen} {...props}>
          <button>Inside</button>
        </Sheet>
      </>
    );
  }
  const state = () => screen.getByTestId("state").textContent;

  it("labels itself, shows its parts and closes on Escape", () => {
    render(<Demo title="Filters" description="Pick some" footer={<span>Foot</span>} />);
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(dialog).toHaveAccessibleDescription("Pick some");
    expect(screen.getByText("Foot")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape", isComposing: true });
    expect(state()).toBe("true");
    fireEvent.keyDown(document, { key: "Enter" });
    expect(state()).toBe("true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(state()).toBe("false");
  });

  it("uses a fallback name and respects dismissible on the backdrop", () => {
    const { rerender } = render(<Demo aria-label="Options" dismissible={false} />);
    const dialog = screen.getByRole("dialog", { name: "Options" });
    const backdrop = dialog.previousElementSibling as HTMLElement;
    fireEvent.click(backdrop);
    expect(state()).toBe("true");
    rerender(<Demo />);
    expect(screen.getByRole("dialog", { name: "Sheet" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("dialog").previousElementSibling as HTMLElement);
    expect(state()).toBe("false");
  });

  it("resists an upward drag and closes on a downward flick", async () => {
    render(<Demo title="Drag me" />);
    await frames();
    await frames();
    const dialog = screen.getByRole("dialog");
    const header = screen.getByText("Drag me").parentElement!;
    fireEvent.pointerDown(header, { button: 1, clientY: 100 });
    expect(dialog.style.transition).not.toBe("none");
    fireEvent.pointerDown(header, { button: 0, clientY: 100 });
    expect(dialog.style.transition).toBe("none");
    fireEvent.pointerMove(header, { clientY: 40 });
    expect(dialog.style.transform).toBe("translateY(-10px)");
    fireEvent.pointerUp(header);
    expect(state()).toBe("true");
    expect(dialog.style.transform).toBe("translateY(0px)");
    fireEvent.pointerDown(header, { button: 0, clientY: 100 });
    fireEvent.pointerMove(header, { clientY: 300 });
    fireEvent.pointerUp(header);
    expect(state()).toBe("false");
  });
});
