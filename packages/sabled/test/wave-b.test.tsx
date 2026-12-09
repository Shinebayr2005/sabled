// Wave B (1.0): buttons and form additions.
import React, { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { axeViolations } from "./axe";
import { waveB } from "./wave-b-cases";
import {
  CheckboxCard,
  CheckboxGroup,
  ChipGroup,
  CopyButton,
  Fieldset,
  Input,
  RadioCard,
  RadioGroup,
  SegmentedControl,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "../src";

const entries = Object.entries(waveB);

describe("Wave B: forwardRef and axe", () => {
  it.each(entries)("%s forwards its ref", (_n, make) => {
    const ref = createRef<HTMLElement>();
    render(make({ ref }));
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });
  it.each(entries)("%s has no axe violations", async (_n, make) => {
    render(make({}));
    expect(await axeViolations(document.body)).toEqual([]);
  });
});

describe("Toggle", () => {
  it("flips aria-pressed and reports it", () => {
    const fn = vi.fn();
    render(
      <Toggle aria-label="Bold" onPressedChange={fn}>
        B
      </Toggle>,
    );
    const b = screen.getByRole("button", { name: "Bold" });
    expect(b).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(b);
    expect(b).toHaveAttribute("aria-pressed", "true");
    expect(fn).toHaveBeenCalledWith(true);
  });
});

describe("ToggleGroup", () => {
  it("single: one pressed, clicking again unpresses unless required", () => {
    const { rerender } = render(
      <ToggleGroup aria-label="a" defaultValue="l">
        <ToggleGroupItem value="l">L</ToggleGroupItem>
        <ToggleGroupItem value="r">R</ToggleGroupItem>
      </ToggleGroup>,
    );
    const [l, r] = screen.getAllByRole("button");
    fireEvent.click(r);
    expect(r).toHaveAttribute("aria-pressed", "true");
    expect(l).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(r);
    expect(r).toHaveAttribute("aria-pressed", "false");
    rerender(
      <ToggleGroup aria-label="b" defaultValue="l" required>
        <ToggleGroupItem value="l">L</ToggleGroupItem>
      </ToggleGroup>,
    );
  });
  it("required keeps the last item pressed", () => {
    render(
      <ToggleGroup aria-label="a" defaultValue="l" required>
        <ToggleGroupItem value="l">L</ToggleGroupItem>
      </ToggleGroup>,
    );
    const b = screen.getByRole("button");
    fireEvent.click(b);
    expect(b).toHaveAttribute("aria-pressed", "true");
  });
  it("multiple collects values; arrows move focus", () => {
    const fn = vi.fn();
    render(
      <ToggleGroup aria-label="a" type="multiple" onValueChange={fn}>
        <ToggleGroupItem value="b">B</ToggleGroupItem>
        <ToggleGroupItem value="i">I</ToggleGroupItem>
      </ToggleGroup>,
    );
    const [b, i] = screen.getAllByRole("button");
    fireEvent.click(b);
    fireEvent.click(i);
    expect(fn).toHaveBeenLastCalledWith(["b", "i"]);
    b.focus();
    fireEvent.keyDown(b, { key: "ArrowRight" });
    expect(i).toHaveFocus();
    fireEvent.keyDown(i, { key: "ArrowRight" });
    expect(b).toHaveFocus();
  });
});

describe("SegmentedControl", () => {
  it("selects by click and arrow keys, with roving tabindex", () => {
    const fn = vi.fn();
    render(
      <SegmentedControl aria-label="v" options={["A", "B", "C"]} onValueChange={fn} name="v" />,
    );
    const radios = screen.getAllByRole("radio");
    expect(radios[0]).toHaveAttribute("aria-checked", "true");
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1]);
    fireEvent.click(radios[2]);
    expect(fn).toHaveBeenLastCalledWith("C");
    radios[2].focus();
    fireEvent.keyDown(radios[2], { key: "ArrowRight" });
    expect(fn).toHaveBeenLastCalledWith("A");
    expect(radios[0]).toHaveFocus();
    expect(document.querySelector<HTMLInputElement>('input[name="v"]')!.value).toBe("A");
  });
  it("skips disabled options", () => {
    const fn = vi.fn();
    render(
      <SegmentedControl
        aria-label="v"
        options={["A", { value: "B", label: "B", disabled: true }, "C"]}
        onValueChange={fn}
      />,
    );
    const a = screen.getAllByRole("radio")[0];
    a.focus();
    fireEvent.keyDown(a, { key: "ArrowRight" });
    expect(fn).toHaveBeenLastCalledWith("C");
  });
});

describe("CopyButton", () => {
  it("copies and shows the copied state", async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText: write } });
    const onCopy = vi.fn();
    render(<CopyButton value={() => "hello"} onCopy={onCopy} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    });
    expect(write).toHaveBeenCalledWith("hello");
    expect(onCopy).toHaveBeenCalledWith("hello");
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });
});

describe("CheckboxCard and RadioCard", () => {
  it("CheckboxCard toggles alone and inside a CheckboxGroup", () => {
    const fn = vi.fn();
    render(
      <>
        <CheckboxCard title="Solo" onCheckedChange={fn} />
        <CheckboxGroup label="G" defaultValue={["a"]}>
          <CheckboxCard title="A" value="a" />
          <CheckboxCard title="B" value="b" />
        </CheckboxGroup>
      </>,
    );
    fireEvent.click(screen.getByText("Solo"));
    expect(fn).toHaveBeenCalledWith(true);
    expect(screen.getByRole("checkbox", { name: /A/ })).toBeChecked();
    fireEvent.click(screen.getByText("B"));
    expect(screen.getByRole("checkbox", { name: /B/ })).toBeChecked();
  });
  it("RadioCard picks one inside RadioGroup", () => {
    const fn = vi.fn();
    render(
      <RadioGroup label="Plan" onValueChange={fn}>
        <RadioCard value="a" title="Basic" />
        <RadioCard value="b" title="Pro" />
      </RadioGroup>,
    );
    fireEvent.click(screen.getByText("Pro"));
    expect(fn).toHaveBeenCalledWith("b");
    expect(screen.getByRole("radio", { name: /Pro/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Basic/ })).not.toBeChecked();
  });
});

describe("ChipGroup", () => {
  it("single and multiple selection", () => {
    const one = vi.fn();
    const many = vi.fn();
    render(
      <>
        <ChipGroup aria-label="one" options={["a", "b"]} onValueChange={one} />
        <ChipGroup aria-label="many" multiple options={["x", "y"]} onValueChange={many} />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "a" }));
    fireEvent.click(screen.getByRole("button", { name: "b" }));
    expect(one).toHaveBeenLastCalledWith("b");
    fireEvent.click(screen.getByRole("button", { name: "x" }));
    fireEvent.click(screen.getByRole("button", { name: "y" }));
    expect(many).toHaveBeenLastCalledWith(["x", "y"]);
  });
});

describe("Fieldset", () => {
  it("names the group and disables its controls", () => {
    render(
      <Fieldset legend="Address" disabled>
        <Input label="City" />
      </Fieldset>,
    );
    expect(screen.getByRole("group", { name: "Address" })).toBeDisabled();
    expect(screen.getByLabelText("City")).toBeDisabled();
  });
});
