import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Alert, Button, Chip, Divider, Empty, Skeleton, Switch } from "../src";
import { axeViolations } from "./axe";

describe("Divider", () => {
  it("is a separator with its orientation", () => {
    render(<Divider orientation="vertical" />);
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  });

  it("keeps a label readable (separators hide their content)", () => {
    render(<Divider>or</Divider>);
    expect(screen.queryByRole("separator")).toBeNull();
    expect(screen.getByText("or")).toBeVisible();
  });

  it("supports dashed lines", () => {
    render(<Divider variant="dashed" />);
    expect(screen.getByRole("separator")).toHaveClass("border-dashed");
  });
});

describe("Skeleton", () => {
  it("announces loading once and shows content when loaded", () => {
    const { rerender } = render(
      <Skeleton>
        <p>Ada Lovelace</p>
      </Skeleton>,
    );
    expect(screen.getByRole("status", { name: "Loading" })).toHaveAttribute("aria-busy", "true");
    // the content is only there to size the placeholder
    const hidden = screen.getByText("Ada Lovelace").parentElement;
    expect(hidden).toHaveClass("invisible");
    expect(hidden).toHaveAttribute("aria-hidden", "true");

    rerender(
      <Skeleton isLoaded>
        <p>Ada Lovelace</p>
      </Skeleton>,
    );
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByText("Ada Lovelace")).toBeVisible();
  });

  it("draws lines, the last one shorter", () => {
    const { container } = render(<Skeleton lines={3} />);
    const lines = container.querySelectorAll("[aria-hidden]");
    expect(lines).toHaveLength(3);
    expect(lines[2]).toHaveClass("w-3/5");
  });

  it('stays silent with label=""', () => {
    render(<Skeleton label="" className="h-4" />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("Chip", () => {
  it("renders a close button that calls onClose", async () => {
    const onClose = vi.fn();
    render(
      <Chip onClose={onClose} closeLabel="Remove React">
        React
      </Chip>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Remove React" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("reaches the close button with the keyboard", async () => {
    const onClose = vi.fn();
    render(<Chip onClose={onClose}>Tag</Chip>);
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Remove" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onClose).toHaveBeenCalled();
  });

  it("disables the close button", () => {
    render(
      <Chip onClose={() => {}} isDisabled>
        Tag
      </Chip>,
    );
    expect(screen.getByRole("button", { name: "Remove" })).toBeDisabled();
  });

  it("applies color and variant", () => {
    render(
      <Chip color="success" variant="solid">
        Paid
      </Chip>,
    );
    expect(screen.getByText("Paid").parentElement).toHaveClass("bg-success");
  });
});

describe("Alert", () => {
  it("uses role=alert for danger and status for info", () => {
    render(
      <>
        <Alert color="danger" title="Payment failed" />
        <Alert title="Heads up" />
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Payment failed");
    expect(screen.getByRole("status")).toHaveTextContent("Heads up");
  });

  it("closes itself when uncontrolled", async () => {
    const onClose = vi.fn();
    render(<Alert title="Saved" isClosable onClose={onClose} />);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
    expect(screen.queryByText("Saved")).toBeNull();
  });

  it("stays when isVisible is controlled", async () => {
    const Controlled = () => {
      const [visible, setVisible] = useState(true);
      return (
        <>
          <Alert title="Saved" isClosable isVisible={visible} onClose={() => {}} />
          <button onClick={() => setVisible(false)}>hide</button>
        </>
      );
    };
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByText("Saved")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "hide" }));
    expect(screen.queryByText("Saved")).toBeNull();
  });

  it("renders description, children and action", () => {
    render(
      <Alert title="Update" action={<Button size="sm">Reload</Button>}>
        A new version is ready.
      </Alert>,
    );
    expect(screen.getByText("A new version is ready.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload" })).toBeInTheDocument();
  });
});

describe("Empty", () => {
  it('says "No data" by default and renders actions', () => {
    render(
      <Empty>
        <Button>Create project</Button>
      </Empty>,
    );
    expect(screen.getByText("No data")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create project" })).toBeInTheDocument();
  });

  it("hides the image with image={null}", () => {
    const { container } = render(<Empty image={null} />);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("Switch", () => {
  it("is a switch named by its label and toggles when uncontrolled", async () => {
    const onValueChange = vi.fn();
    render(<Switch onValueChange={onValueChange}>Wi-Fi</Switch>);
    const sw = screen.getByRole("switch", { name: "Wi-Fi" });
    expect(sw).not.toBeChecked();
    await userEvent.click(screen.getByText("Wi-Fi"));
    expect(sw).toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it("toggles with Space", async () => {
    render(<Switch defaultSelected>Dark mode</Switch>);
    await userEvent.tab();
    const sw = screen.getByRole("switch", { name: "Dark mode" });
    expect(sw).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(sw).not.toBeChecked();
  });

  it("follows isSelected when controlled", async () => {
    const onValueChange = vi.fn();
    render(
      <Switch isSelected={false} onValueChange={onValueChange}>
        Sync
      </Switch>,
    );
    await userEvent.click(screen.getByRole("switch"));
    expect(onValueChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("switch")).not.toBeChecked();
  });

  it("ignores clicks while loading and when disabled", async () => {
    const onValueChange = vi.fn();
    render(
      <>
        <Switch isLoading onValueChange={onValueChange}>
          Saving
        </Switch>
        <Switch isDisabled onValueChange={onValueChange}>
          Locked
        </Switch>
      </>,
    );
    await userEvent.click(screen.getByRole("switch", { name: "Saving" }));
    await userEvent.click(screen.getByRole("switch", { name: "Locked" }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("switch", { name: "Saving" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("switch", { name: "Locked" })).toBeDisabled();
  });

  it("links the description", () => {
    render(<Switch description="Uses more battery">Location</Switch>);
    expect(screen.getByRole("switch")).toHaveAccessibleDescription("Uses more battery");
  });
});

describe("wave 1 passes axe", () => {
  it("has no violations", async () => {
    const { container } = render(
      <div>
        <Divider />
        <Divider>or</Divider>
        <Skeleton lines={2} />
        <Chip onClose={() => {}} variant="dot" color="success">
          Online
        </Chip>
        <Alert color="warning" title="Low storage" isClosable action={<Button>Manage</Button>} />
        <Empty title="No projects" description="Create one to get started." />
        <Switch description="Applies to all devices">Notifications</Switch>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
