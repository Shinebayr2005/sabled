import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Drawer, Modal, Popover, Tooltip, type DrawerProps } from "../src";

const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));
beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const noop = () => {};
const field = () => screen.getByLabelText<HTMLInputElement>("Draft");
const cases = {
  Modal: (open: boolean, after?: (o: boolean) => void) => (
    <Modal open={open} onClose={noop} title="T" keepMounted afterOpenChange={after}>
      <input aria-label="Draft" />
    </Modal>
  ),
  Drawer: (open: boolean, after?: (o: boolean) => void) => (
    <Drawer open={open} onClose={noop} title="T" keepMounted afterOpenChange={after}>
      <input aria-label="Draft" />
    </Drawer>
  ),
  Popover: (open: boolean, after?: (o: boolean) => void) => (
    <Popover
      open={open}
      title="T"
      keepMounted
      afterOpenChange={after}
      content={<input aria-label="Draft" />}
    >
      <button type="button">Open</button>
    </Popover>
  ),
};

describe.each(Object.entries(cases))("%s", (_name, overlay) => {
  it("keepMounted keeps typed text through closing, hidden and out of reach", () => {
    const { rerender } = render(overlay(false));
    const input = field();
    expect(input).not.toBeVisible();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(input).not.toHaveFocus();
    expect(document.body.style.overflow).not.toBe("hidden");

    rerender(overlay(true));
    tick(500);
    expect(input).toBeVisible();
    expect(input.closest("[role=dialog]")!.contains(document.activeElement)).toBe(true);
    fireEvent.change(input, { target: { value: "hello" } });

    rerender(overlay(false));
    // still leaving: seen, but it takes no input
    expect(input.closest("[inert]")).not.toBeNull();
    tick(500);
    expect(field()).toBe(input);
    expect(input).not.toBeVisible();
    expect(input.closest("[inert]")).not.toBeNull();

    rerender(overlay(true));
    tick(500);
    expect(input).toBeVisible();
    expect(input).toHaveValue("hello");
    expect(input.closest("[inert]")).toBeNull();
  });

  it("afterOpenChange waits for the motion, both ways", () => {
    const after = vi.fn();
    const { rerender } = render(overlay(false, after));
    tick(1000);
    expect(after).not.toHaveBeenCalled();
    rerender(overlay(true, after));
    tick(50);
    expect(after).not.toHaveBeenCalled();
    tick(500);
    expect(after.mock.calls).toEqual([[true]]);
    rerender(overlay(false, after));
    tick(50);
    expect(after).toHaveBeenCalledTimes(1);
    tick(500);
    expect(after.mock.calls).toEqual([[true], [false]]);
  });

  it("afterOpenChange under rapid reversal reports only where it ended", () => {
    const after = vi.fn();
    const { rerender } = render(overlay(true, after));
    tick(20);
    // closed before it had opened: the close still counts
    rerender(overlay(false, after));
    tick(500);
    expect(after.mock.calls).toEqual([[false]]);
    rerender(overlay(true, after));
    tick(500);
    // turned around while leaving: it never closed
    rerender(overlay(false, after));
    tick(20);
    rerender(overlay(true, after));
    tick(500);
    expect(after.mock.calls).toEqual([[false], [true]]);
  });
});

describe("Tooltip", () => {
  it("keepMounted hides the tip and unlinks it while closed", () => {
    const tip = (open: boolean) => (
      <Tooltip content="Tip" open={open} keepMounted>
        <button type="button">B</button>
      </Tooltip>
    );
    const { rerender } = render(tip(false));
    const text = screen.getByText("Tip");
    expect(text).not.toBeVisible();
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-describedby");
    rerender(tip(true));
    expect(text).toBeVisible();
    expect(screen.getByRole("button")).toHaveAccessibleDescription("Tip");
    rerender(tip(false));
    tick(500);
    expect(screen.getByText("Tip")).toBe(text);
    expect(text).not.toBeVisible();
  });
});

describe("Modal and Drawer", () => {
  it("a kept Modal is in the server's HTML, hidden", () => {
    const html = renderToString(cases.Modal(false));
    expect(html).toContain("Draft");
    expect(html).toContain("display:none");
  });

  it("take a close icon, and a name without a title", () => {
    const icon = <i data-testid="icon" />;
    const { unmount } = render(
      <Modal open onClose={noop} aria-label="Named" closeIcon={icon}>
        x
      </Modal>,
    );
    expect(screen.getByRole("dialog", { name: "Named" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toContainElement(
      screen.getByTestId("icon"),
    );
    unmount();
    render(
      <Drawer open onClose={noop} title="D" closeIcon={icon}>
        x
      </Drawer>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toContainElement(
      screen.getByTestId("icon"),
    );
  });
});

describe("Drawer resizable", () => {
  /** jsdom has no layout: a panel is as large as its inline style, else 416. */
  const layout = () => {
    for (const [prop, side] of [
      ["offsetWidth", "width"],
      ["offsetHeight", "height"],
    ] as const)
      vi.spyOn(HTMLElement.prototype, prop, "get").mockImplementation(function (this: HTMLElement) {
        return parseFloat(this.style[side]) || 416;
      });
  };
  const open = (props: Partial<DrawerProps> = {}) => {
    layout();
    const spies = { onResize: vi.fn(), onResizeEnd: vi.fn() };
    render(
      <Drawer open onClose={noop} title="D" resizable {...spies} {...props}>
        <input aria-label="First" />
      </Drawer>,
    );
    return spies;
  };
  const handle = () => screen.getByRole("separator", { name: "Resize" });
  const panel = () => screen.getByRole("dialog");
  const at = (type: "pointerDown" | "pointerMove" | "pointerUp", x: number, y = 0) =>
    fireEvent[type](handle(), { button: 0, clientX: x, clientY: y });

  it.each([
    ["right", "width", -60, 0],
    ["left", "width", 60, 0],
    ["top", "height", 0, 60],
    ["bottom", "height", 0, -60],
  ] as const)("%s grows when its inner edge is pulled out", (placement, side, dx, dy) => {
    const { onResize, onResizeEnd } = open({ placement });
    at("pointerDown", 500, 500);
    at("pointerMove", 500 + dx, 500 + dy);
    expect(panel().style[side]).toBe("476px");
    expect(onResize).toHaveBeenLastCalledWith(476);
    expect(onResizeEnd).not.toHaveBeenCalled();
    at("pointerUp", 500 + dx, 500 + dy);
    expect(onResizeEnd.mock.calls).toEqual([[476]]);
    at("pointerMove", 0, 0);
    expect(panel().style[side]).toBe("476px");
  });

  it("stops at minSize, maxSize and the screen", () => {
    open({ minSize: 300, maxSize: 600 });
    at("pointerDown", 500);
    at("pointerMove", 5000);
    expect(panel().style.width).toBe("300px");
    at("pointerMove", -5000);
    expect(panel().style.width).toBe("600px");
    expect(handle()).toHaveAttribute("aria-valuemin", "300");
    expect(handle()).toHaveAttribute("aria-valuemax", "600");
    expect(handle()).toHaveAttribute("aria-valuenow", "600");
  });

  it("never grows past the screen, and survives numbers that make no sense", () => {
    open({ minSize: NaN, maxSize: NaN, defaultSize: NaN });
    expect(panel().style.width).toBe("");
    fireEvent.keyDown(handle(), { key: "End" });
    expect(panel().style.width).toBe(window.innerWidth - 48 + "px");
    fireEvent.keyDown(handle(), { key: "Home" });
    expect(panel().style.width).toBe("200px");
  });

  it("starts from a step as well as from pixels", () => {
    open({ defaultSize: "lg" });
    const large = panel().className;
    expect(panel().style.width).toBe("");
    cleanup();
    open({ size: "lg" });
    expect(panel().className).toBe(large);
  });

  it("the arrow keys move the edge the way they point", () => {
    const { onResizeEnd } = open({ defaultSize: 400 });
    fireEvent.keyDown(handle(), { key: "ArrowLeft" });
    expect(panel().style.width).toBe("410px");
    fireEvent.keyDown(handle(), { key: "ArrowRight", shiftKey: true });
    expect(panel().style.width).toBe("360px");
    fireEvent.keyDown(handle(), { key: "ArrowUp" });
    expect(onResizeEnd.mock.calls).toEqual([[410], [360]]);
  });

  it("a number as size is controlled", () => {
    layout();
    const Controlled = () => {
      const [size, setSize] = useState(300);
      return (
        <Drawer
          open
          onClose={noop}
          title="D"
          resizable
          size={size}
          onResize={(n) => setSize(Math.min(n, 320))}
        />
      );
    };
    render(<Controlled />);
    at("pointerDown", 500);
    at("pointerMove", 490);
    expect(panel().style.width).toBe("310px");
    at("pointerMove", 300);
    expect(panel().style.width).toBe("320px");
  });

  it("a press without a move changes nothing, and the content has the first focus", () => {
    const { onResize, onResizeEnd } = open();
    expect(handle()).not.toHaveFocus();
    at("pointerDown", 500);
    at("pointerUp", 500);
    expect(onResize).not.toHaveBeenCalled();
    expect(onResizeEnd).not.toHaveBeenCalled();
  });
});
