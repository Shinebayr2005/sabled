import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Message, message } from "../src";

const types = ["success", "error", "info", "warning", "loading"] as const;
const variants = ["default", "solid", "minimal", "outlined", "ghost"] as const;
const sizes = ["sm", "md", "lg"] as const;
const radii = ["none", "sm", "md", "lg", "xl", "full"] as const;

describe("Message view", () => {
  it("styles every type, variant and size, with progress, actions and descriptions", () => {
    let id = 0;
    for (const type of types)
      for (const variant of variants) {
        const size = sizes[id % 3];
        const action = id % 2 ? { label: "Undo " + id, onClick: vi.fn() } : undefined;
        const { container, unmount } = render(
          <Message
            id={++id}
            type={type}
            variant={variant}
            size={size}
            radius={radii[id % radii.length]}
            text={"Title " + id}
            description={id % 3 ? "Details" : undefined}
            showProgress
            action={action}
            position={id % 2 ? "bottom-left" : "top"}
            onClose={() => {}}
          />,
        );
        const root = container.querySelector<HTMLElement>("[data-message-element]")!;
        expect(root).toHaveAttribute("role", type === "error" ? "alert" : "status");
        expect(root).toHaveAttribute("data-side", id % 2 ? "bottom" : "top");
        // loading messages never time out, so they have no progress bar
        expect(!!root.querySelector(".sb-message-progress")).toBe(type !== "loading");
        if (type === "loading") expect(root.querySelector(".animate-spin")).not.toBeNull();
        if (variant === "minimal" || variant === "ghost")
          expect(root.className).not.toMatch(/border-l-4|border-2/);
        if (action) {
          fireEvent.click(screen.getByRole("button", { name: action.label }));
          expect(action.onClick).toHaveBeenCalled();
        }
        unmount();
      }
  });

  it("can hide the icon and the close button", () => {
    const { container } = render(
      <Message
        id={99}
        type="info"
        text="Plain"
        showIcon={false}
        closable={false}
        onClose={() => {}}
      />,
    );
    const root = container.querySelector("[data-message-element]")!;
    expect(root.querySelector("svg")).toBeNull();
    expect(root).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(root, { key: "Escape" });
    expect(screen.getByText("Plain")).toBeInTheDocument();
  });

  it("pauses its timer on hover and closes when time is up", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { container } = render(
      <Message id={7} type="success" text="Saved" duration={1000} onClose={onClose} />,
    );
    const root = container.querySelector("[data-message-element]")!;
    act(() => vi.advanceTimersByTime(600));
    fireEvent.mouseEnter(root);
    act(() => vi.advanceTimersByTime(2000));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseLeave(root);
    act(() => vi.advanceTimersByTime(2000));
    expect(onClose).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("does not pause when pauseOnHover is off, and persistent ones never close", () => {
    vi.useFakeTimers();
    const quick = vi.fn();
    const stay = vi.fn();
    const { container } = render(
      <>
        <Message
          id={8}
          type="info"
          text="Quick"
          duration={500}
          pauseOnHover={false}
          onClose={quick}
        />
        <Message id={9} type="info" text="Stay" persistent onClose={stay} />
      </>,
    );
    const [a, b] = container.querySelectorAll("[data-message-element]");
    fireEvent.mouseEnter(a);
    fireEvent.mouseEnter(b);
    act(() => vi.advanceTimersByTime(3000));
    expect(quick).toHaveBeenCalled();
    expect(stay).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("Escape and the close button dismiss it and report a user dismissal once", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const onDismiss = vi.fn();
    const { container } = render(
      <Message
        id={10}
        type="warning"
        variant="solid"
        text="Careful"
        onClose={onClose}
        onDismiss={onDismiss}
      />,
    );
    const root = container.querySelector("[data-message-element]")!;
    fireEvent.keyDown(root, { key: "Enter" });
    expect(onDismiss).not.toHaveBeenCalled();
    fireEvent.keyDown(root, { key: "Escape" });
    fireEvent.click(root.querySelectorAll("button")[0]);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(1000));
    expect(onClose).toHaveBeenCalled();
    vi.useRealTimers();
  });
});

describe("message API", () => {
  afterEach(async () => {
    vi.useRealTimers();
    act(() => message.clear());
    message.config({ maxCount: 5, stack: false, position: "top-right" });
    // let exits, the queue and stack layout finish here: a timer left over
    // would render into React after this file's DOM is gone
    await act(() => new Promise((done) => setTimeout(done, 400)));
    expect(document.querySelectorAll(".sb-message-wrapper")).toHaveLength(0);
  });

  it("warns on bad input and falls back from an unknown position", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    // @ts-expect-error testing a bad call
    expect(message(null)).toBe(-1);
    act(() => {
      // @ts-expect-error testing a bad position
      message({ text: "Somewhere", position: "middle", priority: "high" });
    });
    expect(warn).toHaveBeenCalledTimes(2);
    expect(await screen.findByText("Somewhere")).toBeInTheDocument();
    expect(document.getElementById("message-container-top-right")).toContainElement(
      screen.getByText("Somewhere"),
    );
    warn.mockRestore();
  });

  it("places high priority messages first and bottom messages in reverse", async () => {
    for (const position of ["bottom-right", "bottom-left", "bottom", "top-left", "top"] as const)
      act(() => {
        message.info({ text: "A " + position, position, priority: "high" });
        message.info({ text: "B " + position, position, priority: "high" });
      });
    const box = document.getElementById("message-container-bottom-right")!;
    expect(box.style.cssText).toContain("column-reverse");
    expect(box.firstElementChild).toHaveTextContent("B bottom-right");
    expect(message.getCount("bottom-right")).toBe(2);
    expect(message.getCount("nowhere")).toBe(0);
    expect(message.canAddMessage("bottom-right", 2)).toBe(false);
    expect(message.canAddMessage("left" as never)).toBe(true);
  });

  it("keeps at most maxCount, dropping the oldest from the visual end", async () => {
    act(() => {
      for (let i = 1; i <= 3; i++)
        message.info({ text: "Top " + i, maxCount: 2, priority: "high", persistent: true });
      for (let i = 1; i <= 3; i++)
        message.info({
          text: "Bottom " + i,
          position: "bottom",
          maxCount: 2,
          priority: "high",
          persistent: true,
        });
    });
    const live = (id: string) =>
      [...document.getElementById(id)!.children].filter(
        (el) => !(el as HTMLElement).dataset.leaving,
      ).length;
    expect(live("message-container-top-right")).toBe(2);
    expect(live("message-container-bottom")).toBe(2);
  });

  it("updates by key, updates and dismisses queued messages and runs onClose", async () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    let first = 0;
    let queued = 0;
    act(() => {
      first = message.info({ key: "sync", text: "Syncing", onClose });
      queued = message.info("Queued");
    });
    act(() => {
      expect(message.info({ key: "sync", text: "Synced" })).toBe(first);
      message.update(queued, "Queued (edited)");
      message.update(12345, "nothing");
    });
    act(() => vi.advanceTimersByTime(150));
    expect(screen.getByText("Synced")).toBeInTheDocument();
    expect(screen.getByText("Queued (edited)")).toBeInTheDocument();
    act(() => message.dismiss(first));
    act(() => message.dismiss(first)); // twice is harmless
    act(() => vi.advanceTimersByTime(1000));
    expect(onClose).toHaveBeenCalledTimes(1);
    const later = message.info("Never shown");
    act(() => message.dismiss(later));
    act(() => vi.advanceTimersByTime(500));
    expect(screen.queryByText("Never shown")).toBeNull();
    vi.useRealTimers();
  });

  it("dismissAll can target one position", async () => {
    vi.useFakeTimers();
    act(() => {
      message.warning({ text: "Left", position: "top-left", priority: "high" });
      message.error({ text: "Right", priority: "high" });
    });
    act(() => message.dismissAll("top-left"));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByText("Left")).toBeNull();
    expect(screen.getByText("Right")).toBeInTheDocument();
    act(() => message.dismissAll());
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByText("Right")).toBeNull();
    vi.useRealTimers();
  });

  it("promise() turns a loading message into success or error, with functions", async () => {
    const ok = message.promise(() => Promise.resolve(3), {
      loading: "Working",
      success: (n) => ({ text: "Got " + n }),
      error: "Nope",
    });
    const bad = message.promise(
      Promise.reject(new Error("x")),
      {
        loading: { text: "Trying" },
        success: "Fine",
        error: (e) => "Failed: " + (e as Error).message,
      },
      { position: "bottom" },
    );
    await act(async () => {
      await ok;
      await bad.catch(() => {});
    });
    expect(await screen.findByText("Got 3")).toBeInTheDocument();
    expect(await screen.findByText("Failed: x")).toBeInTheDocument();
  });

  it("stacks messages when asked", async () => {
    act(() => {
      message.config({ stack: true });
      message.loading({ text: "One", priority: "high" });
      message.success({ text: "Two", priority: "high" });
    });
    expect(await screen.findByText("Two")).toBeInTheDocument();
    const wrapper = screen.getByText("Two").closest<HTMLElement>(".sb-message-wrapper")!;
    expect(wrapper.style.gridArea).toContain("1");
  });
});
