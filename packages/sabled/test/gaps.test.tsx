// Props added after comparing each component with antd + HeroUI (0.4.x).
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Badge, Button, Checkbox, Input, Modal, Spinner, Tooltip } from "../src";

describe("Button", () => {
  it("isIconOnly makes a square button", () => {
    render(
      <Button isIconOnly aria-label="Settings">
        ⚙
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Settings" });
    expect(btn).toHaveClass("w-10", "h-10");
    expect(btn.className).not.toContain("px-4");
  });

  it("isLoading is an alias of loading", () => {
    const onClick = vi.fn();
    render(
      <Button isLoading onClick={onClick}>
        Save
      </Button>,
    );
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("isIconOnly + loading shows only the spinner", () => {
    render(
      <Button isIconOnly loading aria-label="Save">
        <span data-testid="icon">💾</span>
      </Button>,
    );
    expect(screen.queryByTestId("icon")).toBeNull();
  });

  it("href renders a link with button styles", () => {
    render(
      <Button href="/docs" color="primary">
        Docs
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).toHaveClass("bg-primary");
  });

  it("target=_blank gets a safe rel", () => {
    render(
      <Button href="https://example.com" target="_blank">
        Out
      </Button>,
    );
    expect(screen.getByRole("link")).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("a disabled link is inert", () => {
    const onClick = vi.fn();
    render(
      <Button href="/x" isDisabled onClick={onClick}>
        Off
      </Button>,
    );
    const link = screen.getByRole("link");
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Input", () => {
  it("password fields get a show/hide toggle", () => {
    render(<Input type="password" label="Password" defaultValue="secret" />);
    const field = screen.getByLabelText("Password");
    expect(field).toHaveAttribute("type", "password");
    const toggle = screen.getByRole("button", { name: "Show password" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(toggle);
    expect(field).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("showPasswordToggle={false} hides the toggle", () => {
    render(<Input type="password" aria-label="pw" showPasswordToggle={false} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("showCharCount shows count/maxLength and enforces maxLength", () => {
    render(<Input aria-label="name" maxLength={10} showCharCount defaultValue="abc" />);
    expect(screen.getByText("3/10")).toBeInTheDocument();
    const field = screen.getByLabelText("name");
    expect(field).toHaveAttribute("maxlength", "10");
    fireEvent.change(field, { target: { value: "abcdef" } });
    expect(screen.getByText("6/10")).toBeInTheDocument();
  });
});

describe("Badge", () => {
  it("max caps numbers as max+", () => {
    render(<Badge content={120} max={99} />);
    expect(screen.getByText("99+")).toBeInTheDocument();
  });

  it("numbers within max are shown as is", () => {
    render(<Badge content={7} max={99} />);
    expect(screen.getByText("7")).toBeInTheDocument();
  });

  it("showZero={false} hides a zero count, wrapper keeps its child", () => {
    render(
      <Badge content={0} showZero={false}>
        <span>Inbox</span>
      </Badge>,
    );
    expect(screen.getByText("Inbox")).toBeInTheDocument();
    expect(screen.queryByText("0")).toBeNull();
  });

  it("zero is shown by default", () => {
    render(<Badge content={0} />);
    expect(screen.getByText("0")).toBeInTheDocument();
  });
});

describe("Checkbox", () => {
  it("label accepts rich content", () => {
    render(
      <Checkbox
        label={
          <>
            I accept the <a href="/terms">terms</a>
          </>
        }
      />,
    );
    expect(screen.getByRole("checkbox", { name: "I accept the terms" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "terms" })).toBeInTheDocument();
  });
});

describe("Tooltip", () => {
  const flush = (ms = 1000) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });

  it("isOpen controls visibility", () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <Tooltip content="Hint" isOpen>
        <button type="button">T</button>
      </Tooltip>,
    );
    expect(screen.getByRole("tooltip")).toHaveTextContent("Hint");
    rerender(
      <Tooltip content="Hint" isOpen={false}>
        <button type="button">T</button>
      </Tooltip>,
    );
    flush();
    expect(screen.queryByRole("tooltip")).toBeNull();
    vi.useRealTimers();
  });

  it("controlled: hover asks via onOpenChange but does not open by itself", () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    render(
      <Tooltip content="Hint" isOpen={false} onOpenChange={onOpenChange} delay={0}>
        <button type="button">T</button>
      </Tooltip>,
    );
    fireEvent.mouseEnter(screen.getByRole("button").parentElement!);
    flush(10);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("tooltip")).toBeNull();
    vi.useRealTimers();
  });

  it('trigger="click" toggles and closes on outside press', () => {
    vi.useFakeTimers();
    render(
      <>
        <Tooltip content="Hint" trigger="click">
          <button type="button">T</button>
        </Tooltip>
        <p>outside</p>
      </>,
    );
    const btn = screen.getByRole("button");
    fireEvent.mouseEnter(btn.parentElement!);
    flush();
    expect(screen.queryByRole("tooltip")).toBeNull(); // hover does nothing
    fireEvent.click(btn);
    flush(50); // position is measured on the next frame
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByText("outside"));
    flush();
    expect(screen.queryByRole("tooltip")).toBeNull();
    vi.useRealTimers();
  });

  it("Escape dismisses it", () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    render(
      <Tooltip content="Hint" defaultOpen onOpenChange={onOpenChange}>
        <button type="button">T</button>
      </Tooltip>,
    );
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    flush();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("tooltip")).toBeNull();
    vi.useRealTimers();
  });
});

describe("Modal", () => {
  const overlay = () => screen.getByRole("dialog").parentElement!.parentElement!;

  it("defaults: centred, body scrolls inside", () => {
    render(
      <Modal isOpen onClose={() => {}} title="T">
        body
      </Modal>,
    );
    expect(screen.getByRole("dialog").parentElement).toHaveClass("items-center");
    expect(screen.getByRole("dialog")).toHaveClass("max-h-[90vh]");
    expect(screen.getByText("body")).toHaveClass("overflow-y-auto");
  });

  it('placement="top" and scrollBehavior="outside"', () => {
    render(
      <Modal isOpen onClose={() => {}} title="T" placement="top" scrollBehavior="outside">
        body
      </Modal>,
    );
    expect(screen.getByRole("dialog").parentElement).toHaveClass("items-start");
    expect(screen.getByRole("dialog")).not.toHaveClass("max-h-[90vh]");
    expect(screen.getByText("body")).not.toHaveClass("overflow-y-auto");
    expect(overlay()).toHaveClass("overflow-y-auto");
  });

  it("title accepts React content and still labels the dialog", () => {
    render(
      <Modal isOpen onClose={() => {}} title={<span>Rich title</span>}>
        body
      </Modal>,
    );
    expect(screen.getByRole("dialog", { name: "Rich title" })).toBeInTheDocument();
  });
});

describe("Spinner", () => {
  it("is announced as a status with a name", () => {
    render(<Spinner />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("a visible label names it", () => {
    render(<Spinner label="Saving…" />);
    expect(screen.getByRole("status")).toHaveTextContent("Saving…");
  });

  it("wraps children: covers them while spinning", () => {
    const { rerender } = render(
      <Spinner>
        <button type="button">Inside</button>
      </Spinner>,
    );
    const btn = screen.getByText("Inside");
    expect(btn.parentElement).toHaveClass("opacity-50");
    expect((btn.parentElement as HTMLElement & { inert: boolean }).inert).toBe(true);
    expect(screen.getByRole("status")).toBeInTheDocument();
    rerender(
      <Spinner spinning={false}>
        <button type="button">Inside</button>
      </Spinner>,
    );
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("button", { name: "Inside" }).parentElement).not.toHaveClass(
      "opacity-50",
    );
  });

  it("delay postpones the spinner", () => {
    vi.useFakeTimers();
    render(<Spinner delay={300} />);
    expect(screen.queryByRole("status")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByRole("status")).toBeInTheDocument();
    vi.useRealTimers();
  });
});
