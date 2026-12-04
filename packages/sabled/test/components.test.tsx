import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Input,
  Modal,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Spinner,
  Textarea,
  Tooltip,
} from "../src";
import { axeViolations } from "./axe";

/**
 * Phase 0 smoke suite: every public component renders without throwing and
 * the basic accessible name / role is present. Known a11y gaps are listed in
 * KNOWN_A11Y_GAPS and asserted to still fail, so fixing one forces this list
 * to shrink (Phase 2 empties it).
 */

type Case = { name: string; ui: React.ReactElement };

const cases: Case[] = [
  { name: "Button", ui: <Button>Save</Button> },
  { name: "Input", ui: <Input label="Email" /> },
  { name: "Textarea", ui: <Textarea label="Bio" /> },
  {
    name: "Select",
    ui: (
      <Select
        label="Fruit"
        options={[
          { value: "a", label: "Apple" },
          { value: "b", label: "Banana" },
        ]}
      />
    ),
  },
  { name: "Checkbox", ui: <Checkbox label="Agree" /> },
  {
    name: "RadioGroup",
    ui: (
      <RadioGroup name="plan" label="Plan">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>
    ),
  },
  { name: "Card", ui: <Card>Body</Card> },
  { name: "Badge", ui: <Badge content="5">Inbox</Badge> },
  { name: "Progress", ui: <Progress value={40} label="Upload" /> },
  { name: "Avatar", ui: <Avatar name="Jane Doe" /> },
  { name: "Spinner", ui: <Spinner /> },
  {
    name: "Tooltip",
    ui: (
      <Tooltip content="Hint">
        <button type="button">Hover me</button>
      </Tooltip>
    ),
  },
];

/** Components with axe violations today. Phase 2 must empty this list. */
const KNOWN_A11Y_GAPS = new Set<string>([]);

describe("components render", () => {
  it.each(cases)("$name renders without crashing", ({ ui }) => {
    const { container } = render(ui);
    expect(container.firstChild).not.toBeNull();
  });
});

describe("components a11y (axe)", () => {
  it.each(cases)("$name", async ({ name, ui }) => {
    const { container } = render(ui);
    const violations = await axeViolations(container);
    if (KNOWN_A11Y_GAPS.has(name)) {
      expect(violations, `${name} now passes axe — remove it from KNOWN_A11Y_GAPS`).not.toEqual([]);
    } else {
      expect(violations).toEqual([]);
    }
  });
});

describe("Button", () => {
  it("fires onClick and is reachable by keyboard", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    const btn = screen.getByRole("button", { name: "Save" });
    await userEvent.tab();
    expect(btn).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not fire onClick when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("forwards ref", () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Save</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });
});

describe("Input", () => {
  it("associates the label with the field", async () => {
    render(<Input label="Email" />);
    const field = screen.getByLabelText("Email");
    await userEvent.type(field, "a@b.c");
    expect(field).toHaveValue("a@b.c");
  });
});

describe("Checkbox", () => {
  it("toggles when the label is clicked", async () => {
    render(<Checkbox label="Agree" />);
    const box = screen.getByRole("checkbox", { name: "Agree" });
    expect(box).not.toBeChecked();
    await userEvent.click(screen.getByText("Agree"));
    expect(box).toBeChecked();
  });
});

describe("Radio", () => {
  it("works standalone, outside a RadioGroup", () => {
    render(<Radio value="x">Solo</Radio>);
    expect(screen.getByRole("radio", { name: "Solo" })).toBeInTheDocument();
  });
});

describe("Modal", () => {
  it("renders a labelled dialog when open and survives closing", () => {
    const { rerender } = render(
      <Modal isOpen onClose={() => {}} title="Settings">
        Content
      </Modal>,
    );
    expect(screen.getByRole("dialog", { name: "Settings" })).toBeInTheDocument();
    rerender(
      <Modal isOpen={false} onClose={() => {}} title="Settings">
        Content
      </Modal>,
    );
  });
});

describe("axe helper", () => {
  it("actually reports violations (guards against a silent no-op)", async () => {
    const { container } = render(<img src="x.png" />);
    expect(await axeViolations(container)).not.toEqual([]);
  });
});

describe("Checkbox color", () => {
  // Native checkboxes ignore `color`; the checked fill comes from accent-color.
  it.each([
    ["primary", "accent-primary"],
    ["success", "accent-success-500"],
    ["danger", "accent-danger-500"],
  ] as const)("%s uses %s", (color, cls) => {
    render(<Checkbox label="x" color={color} />);
    expect(screen.getByRole("checkbox")).toHaveClass(cls);
  });

  it("error state overrides color", () => {
    render(<Checkbox label="x" color="success" error />);
    expect(screen.getByRole("checkbox")).toHaveClass("accent-danger-500");
  });
});

describe("Progress value label", () => {
  it("shows the percentage with showValueLabel even without a label", () => {
    render(<Progress value={65} showValueLabel />);
    expect(screen.getByText("65%")).toBeInTheDocument();
  });

  it("shows a custom valueLabel without a label", () => {
    render(<Progress value={3} maxValue={10} valueLabel="3 of 10" />);
    expect(screen.getByText("3 of 10")).toBeInTheDocument();
  });
});

describe("Avatar isBordered", () => {
  it("uses a visible, color-matched ring", () => {
    render(<Avatar name="Jane Doe" color="danger" isBordered />);
    const el = screen.getByText("JD").parentElement!;
    expect(el).toHaveClass("ring-2", "ring-danger-500");
    expect(el).not.toHaveClass("ring-white");
  });
});

describe("Badge", () => {
  it("renders an empty-content badge as a dot", () => {
    const { container } = render(
      <Badge content="" color="success">
        <span>Avatar</span>
      </Badge>,
    );
    const dot = container.querySelector("span.absolute")!;
    expect(dot).toHaveClass("rounded-full", "w-2.5", "h-2.5");
    expect(dot).toBeEmptyDOMElement();
  });

  it("isOneChar makes the badge as wide as it is tall", () => {
    const { container } = render(
      <Badge content="5" isOneChar>
        <span>Inbox</span>
      </Badge>,
    );
    expect(container.querySelector("span.absolute")).toHaveClass("w-6", "h-6", "px-0");
  });

  it("keeps showing numeric content, including 0", () => {
    render(
      <Badge content={0}>
        <span>Inbox</span>
      </Badge>,
    );
    expect(screen.getByText("0")).toBeInTheDocument();
  });
});

describe("flat field focus indicator", () => {
  it("Input (flat) shows a visible border while focused", async () => {
    render(<Input label="Email" />);
    const field = screen.getByLabelText("Email");
    expect(field).toHaveClass("border-2", "border-transparent");
    await userEvent.click(field);
    expect(field).toHaveClass("border-2", "border-default-400");
    expect(field).not.toHaveClass("border-transparent");
  });

  it("Textarea (flat) shows a visible border while focused", async () => {
    render(<Textarea label="Bio" />);
    const field = screen.getByLabelText("Bio");
    await userEvent.click(field);
    expect(field).toHaveClass("border-2", "border-default-400");
  });
});

describe("clickable Avatar / pressable Card are keyboard buttons", () => {
  it("Avatar with onClick is focusable and activates with Enter and Space", async () => {
    const onClick = vi.fn();
    render(<Avatar name="Jane Doe" onClick={onClick} />);
    const avatar = screen.getByRole("button");
    await userEvent.tab();
    expect(avatar).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("Avatar without onClick is not a button", () => {
    render(<Avatar name="Jane Doe" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("pressable Card activates with Enter", async () => {
    const onClick = vi.fn();
    render(
      <Card isPressable onClick={onClick}>
        Body
      </Card>,
    );
    screen.getByRole("button").focus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
