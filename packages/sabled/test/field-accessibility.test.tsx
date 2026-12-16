import NativeSelect from "../src/components/native-select/NativeSelect";
import { render, screen, fireEvent } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import {
  Checkbox,
  Combobox,
  Form,
  Input,
  Mentions,
  NumberInput,
  PinInput,
  Radio,
  Select,
  Switch,
  TagsInput,
  Textarea,
} from "../src";

const hint = { "aria-describedby": "policy", description: "Use work details" };
for (const [name, control] of Object.entries({
  Input: <Input {...hint} />,
  Textarea: <Textarea {...hint} />,
  NumberInput: <NumberInput {...hint} />,
  NativeSelect: <NativeSelect {...hint} options={["One"]} />,
  Select: <Select {...hint} options={[]} />,
  NativeMode: <Select native {...hint} options={[]} />,
  Checkbox: <Checkbox {...hint} />,
  Radio: <Radio value="a" {...hint} />,
  Switch: <Switch {...hint} />,
  Combobox: <Combobox {...hint} options={[]} />,
  TagsInput: <TagsInput {...hint} />,
  Mentions: <Mentions {...hint} />,
  PinInput: <PinInput {...hint} />,
})) {
  it(name + " preserves both application and field descriptions", () => {
    const { container } = render(
      <>
        <p id="policy">Required by policy</p>
        {control}
      </>,
    );
    const field = container.querySelector('[aria-describedby~="policy"]');
    expect(field).toHaveAccessibleDescription("Required by policy Use work details");
  });
}

it("links the active error once, then restores the hint when edited", () => {
  render(
    <Form validationErrors={{ id: "Invalid ID" }}>
      <p id="policy">Policy</p>
      <Input
        label="Order"
        name="id"
        id="order"
        description="Enter ID"
        aria-describedby="policy  order-helper policy"
      />
    </Form>,
  );
  const input = screen.getByRole("textbox");
  expect(input).toHaveAttribute("aria-describedby", "policy order-helper");
  expect(input).toHaveAccessibleDescription("Policy Invalid ID");
  fireEvent.change(input, { target: { value: "A" } });
  expect(input).toHaveAccessibleDescription("Policy Enter ID");
});
it("does not reference absent helper nodes when invalid", () => {
  const { container } = render(
    <>
      <TagsInput invalid />
      <Mentions invalid />
      <Combobox invalid options={[]} />
      <Select options={[]} errorMessage="Only when invalid" />
    </>,
  );
  for (const el of container.querySelectorAll("[aria-describedby]")) {
    for (const id of el.getAttribute("aria-describedby")!.split(" "))
      expect(document.getElementById(id)).not.toBeNull();
  }
  expect(container.querySelectorAll("[aria-describedby]")).toHaveLength(0);
});
it("associates PIN server errors with the input group", () => {
  render(
    <Form validationErrors={{ pin: "Expired code" }}>
      <PinInput name="pin" label="Code" />
    </Form>,
  );
  expect(screen.getByRole("group")).toHaveAccessibleDescription("Expired code");
});
it("composes native focus callbacks with field state", () => {
  const onFocus = vi.fn(),
    onBlur = vi.fn();
  render(<NativeSelect onFocus={onFocus} onBlur={onBlur} options={["a"]} />);
  const el = screen.getByRole("combobox");
  const original = el.parentElement!.className;
  fireEvent.focus(el);
  expect(onFocus).toHaveBeenCalledTimes(1);
  expect(el.parentElement!.className).not.toBe(original);
  fireEvent.blur(el);
  expect(onBlur).toHaveBeenCalledTimes(1);
  expect(el.parentElement!.className).toBe(original);
});

it("keeps the switch name separate from its description", () => {
  render(<Switch description="Get notifications">Updates</Switch>);
  expect(screen.getByRole("switch", { name: "Updates" })).toHaveAccessibleDescription(
    "Get notifications",
  );
});

it("steps from the unfocused numeric value even when formatted as a percentage", () => {
  render(
    <NumberInput
      label="Discount"
      defaultValue={0.25}
      step={0.01}
      formatOptions={{ style: "percent" }}
    />,
  );
  const increase = screen.getByRole("button", { name: "Increase" });
  fireEvent.pointerDown(increase);
  fireEvent.pointerUp(increase);
  expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "0.26");
});
