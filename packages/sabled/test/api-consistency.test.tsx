import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button, Checkbox, Modal, Radio, RadioGroup, Select, Spinner } from "../src";

const options = [{ value: "a", label: "Apple" }];

describe("shared size names (sm/md/lg) everywhere", () => {
  it("Select accepts sm/md/lg", () => {
    render(<Select options={options} placeholder="Pick" size="sm" />);
    // same height as Input size="sm"
    expect(screen.getByRole("combobox")).toHaveClass("min-h-8");
  });

  it("Checkbox accepts sm/lg", () => {
    render(<Checkbox label="x" size="lg" />);
    expect(screen.getByRole("checkbox")).toHaveClass("size-6");
  });

  it("Modal accepts xl", () => {
    render(
      <Modal open onClose={() => {}} title="Wide" size="xl">
        Body
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toHaveClass("max-w-4xl");
  });
});

describe("full color set", () => {
  it("Select supports secondary", () => {
    render(<Select options={options} placeholder="Pick" color="secondary" variant="filled" />);
    expect(screen.getByRole("combobox").className).toMatch(/secondary/);
  });

  it("Checkbox supports secondary and warning", () => {
    render(
      <>
        <Checkbox label="s" color="secondary" />
        <Checkbox label="w" color="warning" />
      </>,
    );
    expect(screen.getByLabelText("s")).toHaveClass("checked:bg-secondary");
    expect(screen.getByLabelText("w")).toHaveClass("checked:bg-warning");
  });

  it("Spinner supports secondary", () => {
    const { container } = render(<Spinner color="secondary" />);
    expect(container.innerHTML).toContain("text-secondary");
  });
});

describe("disabled / invalid work on every form component", () => {
  it("Button, Checkbox and Select honour disabled", () => {
    render(
      <>
        <Button disabled>Btn</Button>
        <Checkbox label="Chk" disabled />
        <Select options={options} placeholder="Sel" disabled />
      </>,
    );
    expect(screen.getByRole("button", { name: "Btn" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Chk" })).toBeDisabled();
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-disabled", "true");
  });

  it("RadioGroup honours isDisabled", () => {
    render(
      <RadioGroup name="g" label="Plan" disabled>
        <Radio value="a">A</Radio>
      </RadioGroup>,
    );
    expect(screen.getByRole("radio", { name: "A" })).toBeDisabled();
  });

  it("Checkbox and Select honour isInvalid", () => {
    render(
      <>
        <Checkbox label="Chk" invalid />
        <Select options={options} placeholder="Sel" invalid />
      </>,
    );
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-invalid", "true");
  });
});
