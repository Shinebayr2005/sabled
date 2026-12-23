import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Message, Tooltip } from "../src";

describe("Tooltip closeDelay", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = (closeDelay?: number) =>
    render(
      <Tooltip content="Hint" delay={0} closeDelay={closeDelay}>
        <button type="button">Target</button>
      </Tooltip>,
    );

  const target = () => screen.getByRole("button", { name: "Target" }).parentElement!;
  const advance = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });

  it("stays open for closeDelay after the pointer leaves", () => {
    setup(300);
    fireEvent.mouseEnter(target());
    advance(10);
    expect(screen.getByText("Hint")).toBeInTheDocument();

    fireEvent.mouseLeave(target());
    advance(250);
    expect(screen.getByText("Hint")).toBeInTheDocument();

    advance(100); // closeDelay ends: the exit animation starts (after a render)
    advance(1000);
    expect(screen.queryByText("Hint")).not.toBeInTheDocument();
  });

  it("re-entering during closeDelay keeps it open", () => {
    setup(300);
    fireEvent.mouseEnter(target());
    advance(10);
    fireEvent.mouseLeave(target());
    advance(200);
    fireEvent.mouseEnter(target());
    advance(2000);
    expect(screen.getByText("Hint")).toBeInTheDocument();
  });

  it("closeDelay={0} starts closing immediately", () => {
    setup(0);
    fireEvent.mouseEnter(target());
    advance(10);
    fireEvent.mouseLeave(target());
    advance(1000);
    expect(screen.queryByText("Hint")).not.toBeInTheDocument();
  });
});

describe("Message onDismiss", () => {
  it("fires when the user closes the message, along with onClose", () => {
    const onClose = vi.fn();
    const onDismiss = vi.fn();
    render(<Message id={1} type="info" text="Hi" onClose={onClose} onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole("button", { name: "Close message" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not fire when the message closes by itself", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const onDismiss = vi.fn();
    render(
      <Message
        id={2}
        type="info"
        text="Auto"
        duration={1000}
        onClose={onClose}
        onDismiss={onDismiss}
      />,
    );
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onClose).toHaveBeenCalled();
    expect(onDismiss).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});

describe("Tooltip delay", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("Escape during the delay cancels the pending open", () => {
    render(
      <Tooltip content="Hint" delay={500}>
        <button type="button">Target</button>
      </Tooltip>,
    );
    const target = screen.getByRole("button", { name: "Target" });
    fireEvent.focus(target);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    fireEvent.keyDown(document, { key: "Escape" });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText("Hint")).not.toBeInTheDocument();
  });

  it("opens after the delay when nothing cancels it", () => {
    render(
      <Tooltip content="Hint" delay={500}>
        <button type="button">Target</button>
      </Tooltip>,
    );
    fireEvent.focus(screen.getByRole("button", { name: "Target" }));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText("Hint")).toBeInTheDocument();
  });
});

describe("Tooltip arrow", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const open = (props: Partial<React.ComponentProps<typeof Tooltip>>) => {
    render(
      <Tooltip content="Hint" delay={0} {...props}>
        <button type="button">Target</button>
      </Tooltip>,
    );
    fireEvent.mouseEnter(screen.getByRole("button", { name: "Target" }).parentElement!);
    act(() => {
      vi.advanceTimersByTime(10);
    });
    const tooltip = screen.getByRole("tooltip");
    const arrow = tooltip.querySelector<HTMLElement>("[aria-hidden='true']")!;
    const body = screen.getByText("Hint").closest("div.rounded-lg") as HTMLElement;
    return { arrow, body };
  };

  it.each([
    ["primary", "solid"],
    ["success", "light"],
    ["danger", "outlined"],
  ] as const)("%s/%s arrow uses the body background", (color, variant) => {
    const { arrow, body } = open({ color, variant });
    const bg = [...body.classList].find((c) => c.startsWith("bg-"))!;
    expect(arrow).toHaveClass(bg);
  });

  it("borders only the two outer edges for the placement", () => {
    const { arrow } = open({ placement: "top", variant: "outlined" });
    expect(arrow).toHaveClass("border-r-2", "border-b-2");
    expect(arrow.style.clipPath).toContain("polygon");
  });
});
