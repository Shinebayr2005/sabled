import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox, Input, Radio, RadioGroup, Select, Textarea } from "../src";

describe("uncontrolled (defaultValue) and controlled (value) modes", () => {
  it("Input: defaultValue is editable; value follows the parent", async () => {
    const { rerender } = render(<Input aria-label="u" defaultValue="hi" />);
    const field = screen.getByLabelText("u");
    await userEvent.type(field, "!");
    expect(field).toHaveValue("hi!");

    rerender(<Input aria-label="u" value="fixed" onChange={() => {}} />);
    await userEvent.type(field, "x");
    expect(field).toHaveValue("fixed");
  });

  it("Input: onValueChange gets the text", async () => {
    const onValueChange = vi.fn();
    render(<Input aria-label="v" onValueChange={onValueChange} />);
    await userEvent.type(screen.getByLabelText("v"), "ab");
    expect(onValueChange).toHaveBeenLastCalledWith("ab");
  });

  it("Input: clearing sends a real ChangeEvent, refocuses and calls onClear", async () => {
    const onChange = vi.fn((e: React.ChangeEvent<HTMLInputElement>) => [
      e.target.name,
      e.target.value,
    ]);
    const onClear = vi.fn();
    render(
      <Input
        aria-label="c"
        name="email"
        defaultValue="x@y.z"
        clearable
        onChange={onChange}
        onClear={onClear}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /clear/i }));
    const field = screen.getByLabelText("c");
    expect(field).toHaveValue("");
    expect(field).toHaveFocus();
    expect(onChange).toHaveLastReturnedWith(["email", ""]);
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("Input: clearing a controlled field asks the parent", async () => {
    function Controlled() {
      const [v, setV] = useState("abc");
      return <Input aria-label="cc" value={v} clearable onValueChange={setV} />;
    }
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: /clear/i }));
    expect(screen.getByLabelText("cc")).toHaveValue("");
  });

  it("Textarea: defaultValue + onValueChange", async () => {
    const onValueChange = vi.fn();
    render(<Textarea aria-label="t" defaultValue="a" onValueChange={onValueChange} />);
    await userEvent.type(screen.getByLabelText("t"), "b");
    expect(screen.getByLabelText("t")).toHaveValue("ab");
    expect(onValueChange).toHaveBeenLastCalledWith("ab");
  });

  it("Checkbox: defaultChecked, controlled checked, onValueChange(boolean)", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Checkbox label="d" defaultChecked onValueChange={onValueChange} />,
    );
    const box = screen.getByRole("checkbox");
    expect(box).toBeChecked();
    await userEvent.click(box);
    expect(box).not.toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith(false);

    rerender(<Checkbox label="d" checked onChange={() => {}} />);
    await userEvent.click(box);
    expect(box).toBeChecked();
  });

  it("Select keeps zero, disables clearing and never submits the surrounding form on clear", async () => {
    const submit = vi.fn();
    const field = (disabled: boolean) => (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Select
          aria-label="Level"
          defaultValue={0}
          options={[{ label: "Zero", value: 0 }]}
          clearable
          disabled={disabled}
        />
      </form>
    );
    const { rerender } = render(field(true));
    expect(screen.getByText("Zero")).toBeVisible();
    expect(screen.queryByLabelText("Clear selection")).toBeNull();
    rerender(field(false));
    await userEvent.click(screen.getByLabelText("Clear selection"));
    expect(submit).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox")).toHaveFocus();
    expect(screen.queryByText("Zero")).toBeNull();
  });
  it("Select supports keyboard clearing when closed", async () => {
    const change = vi.fn();
    render(
      <Select
        aria-label="Level"
        options={[{ label: "Zero", value: 0 }]}
        value={0}
        clearable
        onChange={change}
      />,
    );
    screen.getByRole("combobox").focus();
    await userEvent.keyboard("{Delete}");
    expect(change).toHaveBeenCalledWith("");
  });
  it("Select skips disabled rows, wraps and clears the highlight after Escape", async () => {
    const options = ["a", "b", "c", "d", "e"].map((label, i) => ({
      label,
      value: i,
      disabled: i % 2 === 0,
    }));
    const change = vi.fn();
    render(<Select aria-label="Letters" options={options} onChange={change} />);
    const combo = screen.getByRole("combobox");
    await userEvent.click(combo);
    const active = () => document.getElementById(combo.getAttribute("aria-activedescendant") ?? "");
    await userEvent.keyboard("{ArrowDown}");
    expect(active()).toHaveTextContent("b");
    await userEvent.keyboard("{ArrowUp}");
    expect(active()).toHaveTextContent("d");
    await userEvent.keyboard("{ArrowDown}");
    expect(active()).toHaveTextContent("b");
    await userEvent.keyboard("{End}");
    expect(active()).toHaveTextContent("d");
    await userEvent.keyboard("{Home}");
    expect(active()).toHaveTextContent("b");
    await userEvent.keyboard("{Escape}{ArrowDown}");
    expect(active()).toBeNull();
    await userEvent.keyboard("{ArrowUp}{Enter}");
    expect(change).toHaveBeenCalledWith(3);
  });
  it("Select never points at missing or disabled options", async () => {
    const options = [{ value: 1, label: "Only", disabled: true }];
    const change = vi.fn();
    render(<Select aria-label="Letters" options={options} searchable onChange={change} />);
    const combo = screen.getByRole("combobox");
    await userEvent.click(combo);
    await userEvent.keyboard("{ArrowUp}{ArrowDown}");
    expect(combo).not.toHaveAttribute("aria-activedescendant");
    await userEvent.type(combo, "absent", { skipClick: true });
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(combo).not.toHaveAttribute("aria-activedescendant");
    expect(change).not.toHaveBeenCalled();
  });

  it("Select: defaultValue and controlled value", async () => {
    const options = [
      { value: "a", label: "Apple" },
      { value: "b", label: "Banana" },
    ];
    const { rerender } = render(<Select aria-label="s" options={options} defaultValue="a" />);
    expect(screen.getByRole("combobox")).toHaveTextContent("Apple");
    rerender(<Select aria-label="s" options={options} value="b" onChange={() => {}} />);
    expect(screen.getByRole("combobox")).toHaveTextContent("Banana");
  });

  it("RadioGroup: defaultValue and controlled value", async () => {
    const { rerender } = render(
      <RadioGroup name="g" label="G" defaultValue="b">
        <Radio value="a">A</Radio>
        <Radio value="b">B</Radio>
      </RadioGroup>,
    );
    expect(screen.getByRole("radio", { name: "B" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "A" }));
    expect(screen.getByRole("radio", { name: "A" })).toBeChecked();

    rerender(
      <RadioGroup name="g" label="G" value="b" onChange={() => {}}>
        <Radio value="a">A</Radio>
        <Radio value="b">B</Radio>
      </RadioGroup>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "A" }));
    expect(screen.getByRole("radio", { name: "B" })).toBeChecked();
  });
});
