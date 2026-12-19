import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Drawer, Modal, NumberInput, confirm } from "../src";

function Stack({ onModalClose }: { onModalClose: () => void }) {
  const [drawer, setDrawer] = useState(false);
  return (
    <Modal open onClose={onModalClose} title="Settings">
      <button type="button" onClick={() => setDrawer(true)}>
        More
      </button>
      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Details">
        <button type="button">Inner</button>
      </Drawer>
    </Modal>
  );
}

describe("stacked dialogs", () => {
  it("Escape closes only the top dialog and returns focus inside the one below", async () => {
    const onModalClose = vi.fn();
    render(<Stack onModalClose={onModalClose} />);
    const more = await screen.findByRole("button", { name: "More" });
    await userEvent.click(more);
    const drawer = await screen.findByRole("dialog", { name: "Details" });
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true));

    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Details" })).not.toBeInTheDocument(),
    );
    expect(onModalClose).not.toHaveBeenCalled();
    expect(more).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(onModalClose).toHaveBeenCalledTimes(1));
  });

  it("Tab stays in the top dialog while another is open below it", async () => {
    render(<Stack onModalClose={() => {}} />);
    await userEvent.click(await screen.findByRole("button", { name: "More" }));
    const drawer = await screen.findByRole("dialog", { name: "Details" });
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true));
    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
      expect(drawer.contains(document.activeElement)).toBe(true);
    }
  });

  it("a closing Modal is inert and marked closed while it animates out", async () => {
    function Harness() {
      const [open, setOpen] = useState(true);
      return (
        <Modal open={open} onClose={() => setOpen(false)} title="Bye">
          <button type="button" onClick={() => setOpen(false)}>
            Done
          </button>
        </Modal>
      );
    }
    render(<Harness />);
    await userEvent.click(await screen.findByRole("button", { name: "Done" }));
    const layer = document.querySelector<HTMLElement>("[data-state]");
    expect(layer).toHaveAttribute("data-state", "closed");
    expect(layer).toHaveAttribute("inert");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("confirm() over a Modal takes Escape first", async () => {
    const onModalClose = vi.fn();
    const onCancel = vi.fn();
    render(
      <Modal open onClose={onModalClose} title="Edit">
        <p>Body</p>
      </Modal>,
    );
    await screen.findByRole("dialog", { name: "Edit" });
    act(() => {
      confirm({ title: "Discard?", onCancel });
    });
    await screen.findByRole("dialog", { name: "Discard?" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
    expect(onModalClose).not.toHaveBeenCalled();
  });
});

describe("focus return after a tap in Safari", () => {
  function Opener() {
    const [open, setOpen] = useState(false);
    return (
      <main tabIndex={-1}>
        <button type="button" onClick={() => setOpen(true)}>
          Filters
        </button>
        <Drawer open={open} onClose={() => setOpen(false)} title="Filters">
          <button type="button">Apply</button>
        </Drawer>
      </main>
    );
  }

  it("returns focus to the pressed opener that Safari left unfocused", async () => {
    render(<Opener />);
    const opener = screen.getByRole("button", { name: "Filters" });
    // Safari: the press focuses the nearest focusable ancestor, not the button
    fireEvent.pointerDown(opener);
    act(() => screen.getByRole("main").focus());
    fireEvent.click(opener);
    const drawer = await screen.findByRole("dialog", { name: "Filters" });
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(opener).toHaveFocus());
  });
});

describe("NumberInput press and hold", () => {
  it("stops repeating when the window loses focus", () => {
    vi.useFakeTimers();
    try {
      render(<NumberInput label="Qty" defaultValue={0} />);
      const inc = screen.getByRole("button", { name: "Increase" });
      fireEvent.pointerDown(inc);
      act(() => {
        vi.advanceTimersByTime(520);
      });
      const input = screen.getByRole("spinbutton");
      const during = Number(input.getAttribute("aria-valuenow"));
      expect(during).toBeGreaterThan(1);
      fireEvent.blur(window);
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(Number(input.getAttribute("aria-valuenow"))).toBe(during);
    } finally {
      vi.useRealTimers();
    }
  });

  it("ignores secondary mouse buttons", () => {
    render(<NumberInput label="Qty" defaultValue={0} />);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Increase" }), { button: 2 });
    expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "0");
  });
});

describe("Tour inside the dialog stack", () => {
  it("Escape skips the tour but leaves a confirm() above it to answer first", async () => {
    const { Tour } = await import("../src");
    const onOpenChange = vi.fn();
    const onCancel = vi.fn();
    render(<Tour open onOpenChange={onOpenChange} steps={[{ title: "Welcome" }]} />);
    await screen.findByRole("dialog", { name: "Welcome" });
    act(() => {
      confirm({ title: "Really skip?", onCancel });
    });
    await screen.findByRole("dialog", { name: "Really skip?" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
    expect(onOpenChange).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Really skip?" })).not.toBeInTheDocument(),
    );
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
