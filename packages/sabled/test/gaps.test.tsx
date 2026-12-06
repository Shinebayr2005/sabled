// Props added after comparing each component with antd + HeroUI (0.4.x).
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "../src";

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
