import React from "react";
import { expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CheckboxGroup, RadioGroup, RadioCard, Select } from "../src/index";

for (const shared of [true, false]) {
  it("emits once per distinct value handler, shared=" + shared, () => {
    const onChange = vi.fn(),
      onValueChange = shared ? onChange : vi.fn();
    const handlers = { onChange, onValueChange };
    render(
      <>
        <CheckboxGroup options={["Cheese"]} {...handlers} />
        <RadioGroup label="Plan" {...handlers}>
          <RadioCard value="pro" title="Pro" />
        </RadioGroup>
        <Select
          label="City"
          native
          options={[
            { label: "A", value: "a" },
            { label: "B", value: "b" },
          ]}
          {...handlers}
        />
      </>,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Cheese" }));
    fireEvent.click(screen.getByText("Pro"));
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "b" } });
    for (const fn of [onChange, onValueChange])
      expect(fn.mock.calls).toEqual([[["Cheese"]], ["pro"], ["b"]]);
  });
}
