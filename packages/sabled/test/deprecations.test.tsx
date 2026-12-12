import { render, screen } from "@testing-library/react";
import { describe, expect, it, expectTypeOf } from "vitest";
import {
  Button,
  Input,
  Select,
  Switch,
  Table,
  type ButtonProps,
  type InputProps,
  type TableProps,
} from "../src";

describe("0.7.2 API", () => {
  it("rejects retired props and variants in TypeScript", () => {
    expectTypeOf<
      Extract<keyof ButtonProps, "isDisabled" | "isLoading" | "isIconOnly">
    >().toEqualTypeOf<never>();
    expectTypeOf<Extract<InputProps["variant"], "flat" | "bordered">>().toEqualTypeOf<never>();
    expectTypeOf<
      Extract<keyof TableProps<unknown>, "isLoading" | "isStriped" | "isCompact">
    >().toEqualTypeOf<never>();
  });
  it("reflects modern state props in accessible HTML", () => {
    render(
      <>
        <Button loading>Save</Button>
        <Input label="Name" invalid required />
        <Switch defaultChecked aria-label="Active" />
        <Select native label="City" options={[{ label: "Ulaanbaatar", value: "ub" }]} />
        <Table aria-label="Orders" data={[]} columns={[]} loading />
      </>,
    );
    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("switch")).toBeChecked();
    expect(screen.getByRole("combobox")).toHaveAccessibleName("City");
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
  });
});
