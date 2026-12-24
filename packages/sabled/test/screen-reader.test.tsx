import React, { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  Calendar,
  Combobox,
  DragHandle,
  Dropdown,
  Input,
  SortableList,
  message,
  notification,
} from "../src";

// What NVDA got wrong in scripts/screen-reader/run.mjs, kept as fast checks.

describe("toasts", () => {
  let root: ShadowRoot | undefined;
  beforeEach(() => {
    vi.useFakeTimers();
    const attach = Element.prototype.attachShadow;
    vi.spyOn(Element.prototype, "attachShadow").mockImplementation(function (this: Element, init) {
      return (root = attach.call(this, init));
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("are read from a live region that was there before the text", () => {
    act(() => void message.success("Changes saved"));
    const region = root!.querySelector("[aria-live=polite]")!;
    expect(region.textContent).toBe("");
    act(() => void vi.advanceTimersByTime(150));
    expect(region.textContent).toBe("Changes saved");
    // the toast itself is still the only match for a test or a page script
    expect(screen.getAllByText("Changes saved")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "off");

    act(() => void vi.advanceTimersByTime(6000));
    expect(region.textContent).toBe("");
    act(() => void notification.open({ title: "Report ready", description: "12 pages" }));
    act(() => void vi.advanceTimersByTime(150));
    expect(region.textContent).toBe("Report ready. 12 pages");

    // errors are alerts: read as they appear, so not said twice
    act(() => void vi.advanceTimersByTime(6000));
    act(() => void message.error("Not saved"));
    act(() => void vi.advanceTimersByTime(150));
    expect(region.textContent).not.toContain("Not saved");
  });
});

describe("arrow keys reach the component", () => {
  it("Calendar is an application around its grid", () => {
    render(<Calendar defaultValue={new Date(2026, 2, 12)} />);
    expect(screen.getByRole("application")).toContainElement(screen.getByRole("grid"));
  });

  const List = () => {
    const [items, setItems] = useState(["Design", "Build", "Ship"]);
    return (
      <SortableList items={items} getKey={(t) => t} onReorder={setItems}>
        {(t, { handleProps }) => (
          <span>
            <DragHandle {...handleProps} />
            {t}
          </span>
        )}
      </SortableList>
    );
  };
  const handle = () => screen.getByRole("button", { name: "Move Design" });

  it("a click without a pointer picks a row up, as Space does in reading mode", () => {
    render(<List />);
    fireEvent.click(handle(), { detail: 1 }); // a mouse click does not
    expect(handle()).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(handle(), { detail: 0 });
    expect(handle()).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("application")).toContainElement(handle());
    fireEvent.keyDown(handle(), { key: "ArrowDown" });
    fireEvent.keyDown(handle(), { key: " " });
    expect(screen.getByRole("status")).toHaveTextContent("Design dropped at position 2 of 3.");
    expect(screen.queryByRole("application")).toBeNull();
    // the click some browsers send when that Space comes up must not lift it again
    fireEvent.click(handle(), { detail: 0 });
    expect(handle()).toHaveAttribute("aria-pressed", "false");
  });
});

describe("the field is read before its options", () => {
  it("Combobox opened by focus names no active option until a key moves", () => {
    render(<Combobox label="Size" options={["Small", "Large"]} />);
    const box = screen.getByRole("combobox");
    fireEvent.focus(box);
    expect(box).toHaveAttribute("aria-expanded", "true");
    expect(box).not.toHaveAttribute("aria-activedescendant");
    fireEvent.keyDown(box, { key: "ArrowDown" });
    expect(box).toHaveAttribute("aria-activedescendant");
  });

  it("Dropdown is collapsed by the time focus is back on its button", () => {
    render(
      <Dropdown items={[{ key: "edit", label: "Edit" }]}>
        <button>Actions</button>
      </Dropdown>,
    );
    const button = screen.getByRole("button");
    fireEvent.click(button);
    const seen: (string | null)[] = [];
    button.addEventListener("focus", () => seen.push(button.getAttribute("aria-expanded")));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(seen).toEqual(["false"]);
  });

  it("an empty required Input is not reported as invalid", () => {
    render(<Input label="Company" required />);
    expect(screen.getByLabelText("Company")).toHaveAttribute("aria-invalid", "false");
  });
});
