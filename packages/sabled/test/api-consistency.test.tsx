import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  Button,
  Calendar,
  Checkbox,
  Input,
  DatePicker,
  Modal,
  Radio,
  RadioGroup,
  Select,
  Slider,
  Spinner,
} from "../src";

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

describe("field values", () => {
  it("DatePicker reports a clear once when both callback names reference the same handler", () => {
    const changed = vi.fn();
    render(
      <DatePicker
        label="Date"
        defaultValue={new Date(2026, 0, 1)}
        onChange={changed}
        onValueChange={changed}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear date" }));
    expect(changed).toHaveBeenCalledTimes(1);
    expect(changed).toHaveBeenCalledWith(null);
  });
  it("DatePicker supports onValueChange in controlled mode", () => {
    const changed = vi.fn();
    render(<DatePicker label="Date" value={new Date(2026, 0, 1)} onValueChange={changed} />);
    const clear = screen.getByRole("button", { name: "Clear date" });
    fireEvent.click(clear);
    expect(changed).toHaveBeenCalledWith(null);
    expect(clear).toBeInTheDocument();
  });
  it("multi-select preserves label order and distinguishes number and string values", () => {
    const items = [
      { value: 0, label: "Numeric" },
      { value: "0", label: "String" },
      { value: 2, label: "Last" },
    ];
    render(<Select aria-label="Numbers" multiple value={[2, 0]} options={items} />);
    expect(screen.getByRole("combobox")).toHaveTextContent("Numeric, Last");
  });
});

describe("onValueChange on every value component", () => {
  it("Calendar calls onChange and onValueChange once each", () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Calendar
        aria-label="Day"
        defaultMonth={new Date(2026, 0, 1)}
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /January 15/ }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0][0].getDate()).toBe(15);
  });

  it("Slider calls onValueChange while stepping", () => {
    const onValueChange = vi.fn();
    render(<Slider aria-label="Volume" defaultValue={10} onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith(11);
  });

  it("passing one function to both props calls it once", () => {
    const both = vi.fn();
    render(<Slider aria-label="Volume" defaultValue={10} onChange={both} onValueChange={both} />);
    fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
    expect(both).toHaveBeenCalledTimes(1);
  });
});

describe("field text and width", () => {
  const fields = (
    <>
      <Input aria-label="Input" defaultValue="a" />
      <Select aria-label="Select" options={options} defaultValue="a" />
      <Select aria-label="Native" native options={options} defaultValue="a" />
    </>
  );

  it("entered values keep the inherited weight in every field", () => {
    const { container } = render(fields);
    expect(container.querySelectorAll(".font-medium")).toHaveLength(0);
  });

  it("Select is a block that fills its row, like Input", () => {
    const { container } = render(fields);
    for (const field of container.children) expect(field).not.toHaveClass("inline-block");
  });
});
