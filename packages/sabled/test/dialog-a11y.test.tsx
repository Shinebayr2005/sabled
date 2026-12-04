import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal, confirm } from "../src";

function ModalHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <button type="button">Behind</button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Settings">
        <input aria-label="Name" />
        <button type="button">Save</button>
      </Modal>
    </>
  );
}

describe("Modal focus management", () => {
  it("moves focus into the dialog when it opens", async () => {
    render(<ModalHarness />);
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = await screen.findByRole("dialog", { name: "Settings" });
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  });

  it("keeps Tab and Shift+Tab inside the dialog", async () => {
    render(<ModalHarness />);
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    for (let i = 0; i < 5; i++) {
      await userEvent.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
    for (let i = 0; i < 5; i++) {
      await userEvent.tab({ shift: true });
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it("returns focus to the opener after closing", async () => {
    render(<ModalHarness />);
    const opener = screen.getByRole("button", { name: "Open" });
    await userEvent.click(opener);
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument(), {
      timeout: 2000,
    });
    expect(opener).toHaveFocus();
  });
});

describe("confirm() dialog a11y", () => {
  it("is a labelled dialog that receives focus", async () => {
    act(() => {
      confirm({ title: "Delete file?", content: "It cannot be undone." });
    });
    const dialog = await screen.findByRole("dialog", { name: "Delete file?" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("It cannot be undone.");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  });

  it("closes on Escape and calls onCancel", async () => {
    const onCancel = vi.fn();
    act(() => {
      confirm({ title: "Leave?", onCancel });
    });
    await screen.findByRole("dialog", { name: "Leave?" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("does not close on Escape when closable is false", async () => {
    const onCancel = vi.fn();
    act(() => {
      confirm({ title: "Required", closable: false, onCancel });
    });
    await screen.findByRole("dialog", { name: "Required" });
    await userEvent.keyboard("{Escape}");
    await new Promise((r) => setTimeout(r, 400));
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Required" })).toBeInTheDocument();
  });

  it("the close (×) button has an accessible name", async () => {
    act(() => {
      confirm({ title: "Named close" });
    });
    await screen.findByRole("dialog", { name: "Named close" });
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });
});

describe("click outside", () => {
  it("clicking the backdrop cancels confirm()", async () => {
    let result: Promise<boolean>;
    act(() => {
      result = confirm({ title: "Outside?" });
    });
    const dialog = await screen.findByRole("dialog", { name: "Outside?" });
    const backdrop = dialog.parentElement!.querySelector<HTMLElement>(
      ":scope > [aria-hidden='true']",
    )!;
    await userEvent.click(backdrop);
    await expect(result!).resolves.toBe(false);
  });

  it("clicking inside the dialog does not close it", async () => {
    let result: Promise<boolean> | undefined;
    act(() => {
      result = confirm({ title: "Inside?" });
    });
    const dialog = await screen.findByRole("dialog", { name: "Inside?" });
    await userEvent.click(dialog);
    await new Promise((r) => setTimeout(r, 400));
    expect(screen.getByRole("dialog", { name: "Inside?" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await expect(result!).resolves.toBe(false);
  });
});
