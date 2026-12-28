import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Badge, Button, ButtonGroup, Card, Tab, Tabs } from "../src";

const colors = ["default", "primary", "secondary", "success", "warning", "danger"] as const;

describe("Button looks", () => {
  it("draws gradient, dashed and link in every color", () => {
    for (const color of colors) {
      const { unmount } = render(
        <>
          <Button variant="gradient" color={color}>
            Gradient
          </Button>
          <Button variant="dashed" color={color}>
            Dashed
          </Button>
          <Button variant="link" color={color}>
            Link
          </Button>
        </>,
      );
      for (const name of ["Gradient", "Dashed", "Link"])
        expect(screen.getByRole("button", { name }).className).not.toContain("undefined");
      expect(screen.getByRole("button", { name: "Gradient" }).className).toContain("sb-gradient");
      expect(screen.getByRole("button", { name: "Dashed" }).className).toContain("border-dashed");
      expect(screen.getByRole("button", { name: "Link" }).className).toContain("underline");
      unmount();
    }
  });

  it("joins dashed buttons on one line", () => {
    render(
      <ButtonGroup variant="dashed" aria-label="Views">
        <Button>Day</Button>
        <Button>Week</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group").className).toContain("-ms-[2px]");
    expect(screen.getByRole("button", { name: "Week" }).className).toContain("border-dashed");
  });
});

describe("Card filled", () => {
  it("has a background and no line", () => {
    render(
      <Card variant="filled" data-testid="card">
        Text
      </Card>,
    );
    const { className } = screen.getByText("Text").closest(".sb")!;
    expect(className).toContain("bg-default-100");
    expect(className).not.toMatch(/\bborder\b/);
  });
});

describe("Badge processing", () => {
  const wave = (root: HTMLElement) => root.querySelector(".sb-badge-wave");

  it("spreads a ring that screen readers don't meet", () => {
    const { container } = render(<Badge content="Live" processing color="danger" />);
    expect(wave(container)).toHaveAttribute("aria-hidden");
    expect(wave(container)!.className).toContain("border-danger");
    expect(container.textContent).toBe("Live");
  });

  it("works around an element, as a dot, and goes with the badge", () => {
    const { container, rerender } = render(
      <Badge content="" processing>
        <i>Avatar</i>
      </Badge>,
    );
    expect(wave(container)!.className).toContain("sb-badge-wave-dot");
    rerender(
      <Badge content="" processing invisible>
        <i>Avatar</i>
      </Badge>,
    );
    expect(wave(container)).toBeNull();
  });

  it("stays still when not asked, or with disableAnimation", () => {
    const { container } = render(
      <>
        <Badge content="1" />
        <Badge content="2" processing disableAnimation />
      </>,
    );
    expect(wave(container)).toBeNull();
  });
});

describe("Tabs card", () => {
  const tabs = (props: object) => (
    <Tabs variant="card" aria-label="Files" {...props}>
      <Tab id="a" title="A">
        Panel A
      </Tab>
      <Tab id="b" title="B">
        Panel B
      </Tab>
    </Tabs>
  );

  it("selects as the other looks do, and stands on a line", async () => {
    render(tabs({}));
    expect(screen.getByRole("tablist").className).toContain("sb-tabs-line");
    await userEvent.click(screen.getByRole("tab", { name: "B" }));
    expect(screen.getByText("Panel B")).toBeVisible();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "A" })).toHaveFocus();
  });

  it("draws the line once when there is a bar around the list", () => {
    const { container } = render(tabs({ onAdd: () => {} }));
    expect(container.querySelectorAll(".sb-tabs-line")).toHaveLength(1);
    expect(screen.getByRole("tablist").className).not.toContain("sb-tabs-line");
  });

  it("puts the line at the end when vertical", () => {
    render(tabs({ placement: "start" }));
    expect(screen.getByRole("tablist").className).toContain("sb-tabs-line-end");
  });
});
