import { describe, expect, it, vi } from "vitest";
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { confirm, message } from "../src";

/**
 * The library's headline promise: call confirm() / message.*() from anywhere,
 * with no Provider and no setup.
 */

describe("message (imperative, zero setup)", () => {
  it("shows a message without any provider", async () => {
    act(() => {
      message.success("Saved!");
    });
    expect(await screen.findByText("Saved!")).toBeInTheDocument();
  });

  it("announces messages to assistive tech", async () => {
    act(() => {
      message.error("Failed");
    });
    const text = await screen.findByText("Failed");
    expect(text.closest("[role=alert]")).not.toBeNull();
  });

  it("clear() removes visible messages", async () => {
    act(() => {
      message.info("Temporary");
    });
    await screen.findByText("Temporary");
    act(() => {
      message.clear();
    });
    await waitFor(() => expect(screen.queryByText("Temporary")).not.toBeInTheDocument(), {
      timeout: 3000,
    });
  });
});

describe("confirm (imperative, zero setup)", () => {
  it("opens a dialog and calls onConfirm", async () => {
    const onConfirm = vi.fn();
    act(() => {
      confirm({ title: "Delete item?", content: "This cannot be undone.", onConfirm });
    });
    expect(await screen.findByText("Delete item?")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
  });

  it("calls onCancel and closes", async () => {
    const onCancel = vi.fn();
    act(() => {
      confirm({ title: "Leave page?", onCancel });
    });
    await screen.findByText("Leave page?");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByText("Leave page?")).not.toBeInTheDocument(), {
      timeout: 3000,
    });
  });
});
