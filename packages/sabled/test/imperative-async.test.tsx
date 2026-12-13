import { afterEach, describe, expect, it, vi } from "vitest";
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { confirm, message } from "../src";

afterEach(() => {
  act(() => message.clear());
});

describe("await confirm()", () => {
  it("resolves true when confirmed", async () => {
    let result: Promise<boolean>;
    act(() => {
      result = confirm({ title: "Proceed?" });
    });
    await userEvent.click(await screen.findByRole("button", { name: "Confirm" }));
    await expect(result!).resolves.toBe(true);
  });

  it("resolves false when cancelled or closed with Escape", async () => {
    let a: Promise<boolean>;
    act(() => {
      a = confirm({ title: "First" });
    });
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    await expect(a!).resolves.toBe(false);

    let b: Promise<boolean>;
    act(() => {
      b = confirm({ title: "Second" });
    });
    await screen.findByRole("dialog", { name: "Second" });
    await userEvent.keyboard("{Escape}");
    await expect(b!).resolves.toBe(false);
  });

  it("async onConfirm shows loading, then closes and resolves true", async () => {
    let finish!: () => void;
    const onConfirm = vi.fn(() => new Promise<void>((r) => (finish = r)));
    let result: Promise<boolean>;
    act(() => {
      result = confirm({ title: "Save?", onConfirm });
    });
    const ok = await screen.findByRole("button", { name: "Confirm" });
    await userEvent.click(ok);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(ok).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.getByRole("dialog", { name: "Save?" })).toBeInTheDocument();
    act(() => finish());
    await expect(result!).resolves.toBe(true);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("rejected onConfirm keeps the dialog open for a retry", async () => {
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("nope")).mockResolvedValueOnce(1);
    let result: Promise<boolean>;
    act(() => {
      result = confirm({ title: "Retry?", onConfirm });
    });
    const ok = await screen.findByRole("button", { name: "Confirm" });
    await userEvent.click(ok);
    await waitFor(() => expect(ok).not.toHaveAttribute("aria-busy"));
    expect(screen.getByRole("dialog", { name: "Retry?" })).toBeInTheDocument();
    await userEvent.click(ok);
    await expect(result!).resolves.toBe(true);
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });
});

describe("message.update / loading / promise", () => {
  it("returns a stable id that update() can change", async () => {
    let id = 0;
    act(() => {
      id = message.info("Uploading…");
    });
    await screen.findByText("Uploading…");
    act(() => message.update(id, { text: "Uploaded", type: "success" }));
    expect(await screen.findByText("Uploaded")).toBeInTheDocument();
    expect(screen.queryByText("Uploading…")).not.toBeInTheDocument();
  });

  it("loading messages stay until updated", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    act(() => {
      message.loading("Working");
    });
    await screen.findByText("Working");
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByText("Working")).toBeInTheDocument();
    vi.useRealTimers();
  });

  it("promise(): loading, then success with the resolved value", async () => {
    let finish!: (v: number) => void;
    const p = new Promise<number>((r) => (finish = r));
    let returned: Promise<number>;
    act(() => {
      returned = message.promise(p, {
        loading: "Saving",
        success: (n) => `Saved ${n} items`,
        error: "Failed",
      });
    });
    expect(returned!).toBe(p);
    await screen.findByText("Saving");
    await act(async () => finish(3));
    expect(await screen.findByText("Saved 3 items")).toBeInTheDocument();
  });

  it("promise(): error message on rejection, rejection still reaches the caller", async () => {
    const p = Promise.reject(new Error("boom"));
    let returned: Promise<unknown>;
    act(() => {
      returned = message.promise(p, {
        loading: "Saving",
        success: "Saved",
        error: (e) => `Failed: ${(e as Error).message}`,
      });
    });
    await expect(returned!).rejects.toThrow("boom");
    expect(await screen.findByText("Failed: boom")).toBeInTheDocument();
    const live = screen.getByText("Failed: boom").closest("[aria-live]")!;
    expect(live).toHaveAttribute("role", "alert");
  });

  it("allows a new message with the same key during exit", async () => {
    let first = 0;
    act(() => {
      first = message.info({ key: "job", text: "Starting", persistent: true });
    });
    const old = (await screen.findByText("Starting")).closest("[data-message-element]")!;
    act(() => {
      message.dismiss(first);
      message.success({ key: "job", text: "Finished", persistent: true });
    });
    expect(old).toHaveAttribute("data-state", "closed");
    expect(old).toHaveAttribute("inert");
    await waitFor(() => expect(old).not.toBeInTheDocument());
    expect(screen.getByText("Finished")).toBeVisible();
  });

  it("dismiss() closes without firing onDismiss-style user close handlers twice", async () => {
    const onClose = vi.fn();
    let id = 0;
    act(() => {
      id = message.info({ text: "Bye", onClose });
    });
    await screen.findByText("Bye");
    act(() => message.dismiss(id));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1), { timeout: 2000 });
    act(() => message.dismiss(id));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
