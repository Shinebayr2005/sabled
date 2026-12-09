import React, { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Drawer, NumberInput, Slider, Upload, notification } from "../src";
import type { UploadFile } from "../src";
import { __resetNotifications } from "../src/components/notification/Notification";
import { formatBytes } from "../src/components/upload/Upload";
import { axeViolations } from "./axe";

/* ---------------- Drawer ---------------- */

const DrawerDemo = (props: Partial<React.ComponentProps<typeof Drawer>>) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open filters</button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        footer={<button onClick={() => setOpen(false)}>Apply</button>}
        {...props}
      >
        <input aria-label="Search" />
      </Drawer>
    </>
  );
};

describe("Drawer", () => {
  it("opens as a labelled modal dialog and passes axe", async () => {
    render(<DrawerDemo />);
    await userEvent.click(screen.getByRole("button", { name: "Open filters" }));
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(await axeViolations()).toEqual([]);
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<DrawerDemo />);
    const trigger = screen.getByRole("button", { name: "Open filters" });
    await userEvent.click(trigger);
    await waitFor(() =>
      expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("closes from the close button and the backdrop, unless disabled", async () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Drawer open onClose={onClose} title="Details">
        Body
      </Drawer>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    const backdrop = screen.getByRole("dialog").previousElementSibling as HTMLElement;
    await userEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(2);
    rerender(
      <Drawer open onClose={onClose} title="Details" closeOnOverlayClick={false}>
        Body
      </Drawer>,
    );
    await userEvent.click(screen.getByRole("dialog").previousElementSibling as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("slides from the chosen edge", () => {
    render(
      <Drawer open onClose={() => {}} aria-label="Menu" placement="left" size="sm">
        Body
      </Drawer>,
    );
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    expect(dialog).toHaveClass("left-0", "w-80");
  });
});

/* ---------------- Notification ---------------- */

describe("notification", () => {
  afterEach(() => {
    act(() => __resetNotifications());
    notification.config({ placement: "top-right", duration: 4500, maxCount: 5 });
  });

  it("shows a titled card in a labelled region, with no provider", async () => {
    act(() => {
      notification.success("Saved", "Your changes are live.");
    });
    const region = await screen.findByRole("region", { name: "Notifications" });
    expect(region).toHaveTextContent("Saved");
    expect(region).toHaveTextContent("Your changes are live.");
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    expect(await axeViolations()).toEqual([]);
  });

  it("uses role=alert for errors and closes from its button", async () => {
    const onClose = vi.fn();
    act(() => {
      notification.error({ title: "Payment failed", onClose });
    });
    expect(await screen.findByRole("alert")).toHaveTextContent("Payment failed");
    await userEvent.click(screen.getByRole("button", { name: "Close notification" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  });

  it("updates in place when the key is reused", async () => {
    act(() => {
      notification.info({ key: "sync", title: "Syncing…", duration: 0 });
    });
    await screen.findByText("Syncing…");
    act(() => {
      notification.success({ key: "sync", title: "Synced", duration: 0 });
    });
    expect(await screen.findByText("Synced")).toBeInTheDocument();
    expect(screen.queryByText("Syncing…")).not.toBeInTheDocument();
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });

  it("stays longer when it has an action, so Undo can be reached", async () => {
    notification.config({ duration: 80 });
    act(() => {
      notification.info({ title: "Plain" });
      notification.info({ title: "Deleted", action: <button type="button">Undo</button> });
    });
    await screen.findByText("Deleted");
    await waitFor(() => expect(screen.queryByText("Plain")).not.toBeInTheDocument(), {
      timeout: 1500,
    });
    // the default for an action is at least 10 s; an explicit duration still wins
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
    act(() => {
      notification.info({
        title: "Short",
        duration: 50,
        action: <button type="button">Retry</button>,
      });
    });
    await waitFor(() => expect(screen.queryByText("Short")).not.toBeInTheDocument(), {
      timeout: 1500,
    });
  });

  it("closes itself after the duration", async () => {
    act(() => {
      notification.info({ title: "Quick", duration: 50 });
    });
    await screen.findByText("Quick");
    await waitFor(() => expect(screen.queryByText("Quick")).not.toBeInTheDocument(), {
      timeout: 1500,
    });
  });

  it("keeps at most maxCount per placement, oldest leaving first", async () => {
    notification.config({ maxCount: 2 });
    act(() => {
      notification.info({ title: "One", duration: 0 });
      notification.info({ title: "Two", duration: 0 });
      notification.info({ title: "Three", duration: 0 });
    });
    await waitFor(() => expect(screen.queryByText("One")).not.toBeInTheDocument(), {
      timeout: 1500,
    });
    expect(screen.getByText("Two")).toBeInTheDocument();
    expect(screen.getByText("Three")).toBeInTheDocument();
  });

  it("closeAll empties every stack", async () => {
    act(() => {
      notification.info({ title: "A", duration: 0 });
      notification.warning({ title: "B", duration: 0, placement: "bottom-left" });
    });
    await screen.findByText("B");
    act(() => notification.closeAll());
    await waitFor(() => expect(screen.queryByText("A")).not.toBeInTheDocument(), {
      timeout: 1500,
    });
    expect(screen.queryByText("B")).not.toBeInTheDocument();
  });
});

/* ---------------- NumberInput ---------------- */

describe("NumberInput", () => {
  it("is a labelled spinbutton and passes axe", async () => {
    render(<NumberInput label="Quantity" defaultValue={2} min={0} max={10} />);
    const input = screen.getByRole("spinbutton", { name: "Quantity" });
    expect(input).toHaveAttribute("aria-valuenow", "2");
    expect(input).toHaveAttribute("aria-valuemin", "0");
    expect(input).toHaveAttribute("aria-valuemax", "10");
    expect(await axeViolations()).toEqual([]);
  });

  it("steps with arrows, Shift and Page keys, and stops at the limits", async () => {
    const onValueChange = vi.fn();
    render(
      <NumberInput label="Qty" defaultValue={5} min={0} max={20} onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("spinbutton");
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(6);
    await userEvent.keyboard("{Shift>}{ArrowUp}{/Shift}");
    expect(onValueChange).toHaveBeenLastCalledWith(16);
    await userEvent.keyboard("{PageUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(20);
    await userEvent.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    await userEvent.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute("aria-valuenow", "0");
  });

  it("clamps typed values on blur and clears to null", async () => {
    const onValueChange = vi.fn();
    render(<NumberInput label="Qty" max={10} onValueChange={onValueChange} />);
    const input = screen.getByRole("spinbutton");
    await userEvent.type(input, "42");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    expect(input).toHaveValue("10");
    await userEvent.clear(input);
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("rounds to the step's precision and formats when not focused", async () => {
    render(
      <NumberInput
        label="Price"
        defaultValue={1.5}
        step={0.25}
        locale="en-US"
        formatOptions={{ style: "currency", currency: "USD" }}
      />,
    );
    const input = screen.getByRole("spinbutton");
    expect(input).toHaveValue("$1.50");
    await userEvent.click(input);
    expect(input).toHaveValue("1.5");
    await userEvent.keyboard("{ArrowUp}");
    expect(input).toHaveAttribute("aria-valuenow", "1.75");
  });

  it("stepper buttons change the value but stay out of the tab order", () => {
    render(<NumberInput label="Qty" defaultValue={1} max={2} />);
    const inc = screen.getByRole("button", { name: "Increase" });
    expect(inc).toHaveAttribute("tabindex", "-1");
    fireEvent.pointerDown(inc);
    fireEvent.pointerUp(inc);
    expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "2");
    expect(inc).toBeDisabled();
  });
});

/* ---------------- Slider ---------------- */

describe("Slider", () => {
  it("is a labelled slider and passes axe", async () => {
    render(<Slider label="Volume" defaultValue={30} />);
    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb).toHaveAttribute("aria-valuenow", "30");
    expect(screen.getByText("30")).toBeInTheDocument();
    expect(await axeViolations()).toEqual([]);
  });

  it("moves with arrows, Page keys, Home and End", async () => {
    const onChangeEnd = vi.fn();
    render(<Slider aria-label="Volume" defaultValue={50} step={5} onChangeEnd={onChangeEnd} />);
    const thumb = screen.getByRole("slider");
    await userEvent.tab();
    expect(thumb).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChangeEnd).toHaveBeenLastCalledWith(55);
    await userEvent.keyboard("{PageDown}");
    expect(onChangeEnd).toHaveBeenLastCalledWith(45);
    await userEvent.keyboard("{End}");
    expect(thumb).toHaveAttribute("aria-valuenow", "100");
    await userEvent.keyboard("{Home}{ArrowLeft}");
    expect(thumb).toHaveAttribute("aria-valuenow", "0");
  });

  it("range thumbs have names and can't cross", async () => {
    const onChange = vi.fn();
    render(<Slider label="Price" defaultValue={[20, 30]} step={10} onChange={onChange} />);
    const lo = screen.getByRole("slider", { name: "Minimum" });
    const hi = screen.getByRole("slider", { name: "Maximum" });
    await userEvent.tab();
    expect(lo).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith([30, 30]);
    expect(lo).toHaveAttribute("aria-valuenow", "30");
    expect(hi).toHaveAttribute("aria-valuenow", "30");
  });

  it("formats values and submits hidden inputs", () => {
    const { container } = render(
      <Slider
        label="Budget"
        name="budget"
        defaultValue={[100, 400]}
        max={500}
        formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />,
    );
    expect(screen.getByRole("slider", { name: "Minimum" })).toHaveAttribute(
      "aria-valuetext",
      expect.stringContaining("100"),
    );
    const hidden = container.querySelectorAll('input[type="hidden"][name="budget"]');
    expect([...hidden].map((i) => (i as HTMLInputElement).value)).toEqual(["100", "400"]);
  });

  it("is not focusable when disabled", () => {
    render(<Slider aria-label="Off" disabled />);
    const thumb = screen.getByRole("slider");
    expect(thumb).toHaveAttribute("tabindex", "-1");
    expect(thumb).toHaveAttribute("aria-disabled", "true");
  });
});

/* ---------------- Upload ---------------- */

const fileInput = (c: HTMLElement) => c.querySelector('input[type="file"]') as HTMLInputElement;
const makeFile = (name: string, size = 1000, type = "text/plain") =>
  new File([new Uint8Array(size)], name, { type });

describe("Upload", () => {
  const user = () => userEvent.setup({ applyAccept: false });

  it("has a keyboard-reachable trigger and passes axe", async () => {
    render(<Upload description="PDF, up to 1 MB" />);
    const trigger = screen.getByRole("button", { name: /browse/i });
    expect(trigger).toHaveAccessibleDescription("PDF, up to 1 MB");
    await userEvent.tab();
    expect(trigger).toHaveFocus();
    expect(await axeViolations()).toEqual([]);
  });

  it("lists picked files and removes them", async () => {
    const onChange = vi.fn();
    const { container } = render(<Upload multiple onChange={onChange} />);
    await user().upload(fileInput(container), [makeFile("a.txt"), makeFile("b.txt", 2048)]);
    expect(screen.getByText("a.txt")).toBeInTheDocument();
    expect(screen.getByText("2.0 KB")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: "a.txt", status: "done" }),
      expect.objectContaining({ name: "b.txt", status: "done" }),
    ]);
    await userEvent.click(screen.getByRole("button", { name: "Remove a.txt" }));
    expect(screen.queryByText("a.txt")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("a.txt removed");
  });

  it("rejects wrong types, large files and extras with a reason", async () => {
    const { container } = render(
      <Upload multiple accept=".png,image/jpeg" maxSize={1500} maxCount={2} />,
    );
    await user().upload(fileInput(container), [
      makeFile("ok.png", 100, "image/png"),
      makeFile("notes.txt"),
      makeFile("big.jpg", 5000, "image/jpeg"),
      makeFile("two.jpg", 100, "image/jpeg"),
      makeFile("three.jpg", 100, "image/jpeg"),
    ]);
    expect(screen.getByText("This file type isn't allowed")).toBeInTheDocument();
    expect(screen.getByText("Larger than 1.5 KB")).toBeInTheDocument();
    expect(screen.getByText("Only 2 files allowed")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("notes.txt");
  });

  it("uploads with progress, then marks done", async () => {
    let finish!: (url: string) => void;
    let report!: (p: number) => void;
    const upload = vi.fn(
      (_f: File, ctx: { onProgress: (p: number) => void }) =>
        new Promise<string>((res) => {
          report = ctx.onProgress;
          finish = res;
        }),
    );
    const { container } = render(<Upload upload={upload} />);
    await user().upload(fileInput(container), makeFile("report.pdf", 10, "application/pdf"));
    const bar = screen.getByRole("progressbar", { name: "Uploading report.pdf" });
    act(() => report(40));
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    await act(async () => finish("https://cdn.example/report.pdf"));
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "report.pdf" })).toHaveAttribute(
      "href",
      "https://cdn.example/report.pdf",
    );
    expect(screen.getByRole("status")).toHaveTextContent("report.pdf uploaded");
  });

  it("shows the error and retries", async () => {
    const upload = vi
      .fn()
      .mockRejectedValueOnce(new Error("Server is busy"))
      .mockResolvedValueOnce(undefined);
    const { container } = render(<Upload upload={upload} />);
    await user().upload(fileInput(container), makeFile("data.csv"));
    expect(await screen.findByText("Server is busy")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Retry data.csv" }));
    await waitFor(() => expect(screen.getByRole("img", { name: "Uploaded" })).toBeInTheDocument());
    expect(upload).toHaveBeenCalledTimes(2);
  });

  it("aborts an upload when its file is removed", async () => {
    let signal!: AbortSignal;
    const upload = (_f: File, ctx: { signal: AbortSignal }) => {
      signal = ctx.signal;
      return new Promise<void>(() => {});
    };
    const { container } = render(<Upload upload={upload} />);
    await user().upload(fileInput(container), makeFile("slow.zip"));
    await userEvent.click(screen.getByRole("button", { name: "Remove slow.zip" }));
    expect(signal.aborted).toBe(true);
  });

  it("works controlled and replaces the file when maxCount is 1", async () => {
    const Controlled = () => {
      const [files, setFiles] = useState<UploadFile[]>([]);
      return (
        <>
          <Upload fileList={files} onChange={setFiles} maxCount={1} variant="button" />
          <span data-testid="count">{files.length}</span>
        </>
      );
    };
    const { container } = render(<Controlled />);
    expect(screen.getByRole("button", { name: "Choose file" })).toBeInTheDocument();
    await user().upload(fileInput(container), makeFile("first.txt"));
    await user().upload(fileInput(container), makeFile("second.txt"));
    expect(screen.queryByText("first.txt")).not.toBeInTheDocument();
    expect(screen.getByText("second.txt")).toBeInTheDocument();
    expect(screen.getByTestId("count")).toHaveTextContent("1");
  });

  it("accepts dropped files", () => {
    const onChange = vi.fn();
    render(<Upload onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: /browse/i });
    fireEvent.drop(trigger, { dataTransfer: { files: [makeFile("dropped.txt")] } });
    expect(screen.getByText("dropped.txt")).toBeInTheDocument();
  });

  it("formats sizes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(25 * 1024 * 1024)).toBe("25 MB");
  });
});
