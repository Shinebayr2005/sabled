import { render, screen } from "@testing-library/react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  Button,
  Card,
  Checkbox,
  Input,
  Modal,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Table,
  Tooltip,
  Tree,
} from "../src";
import { __resetDeprecations } from "../src/utils/deprecate";

// Old prop names keep working until 1.0 and warn once in development.
let warn: ReturnType<typeof vi.spyOn>;
beforeAll(() => {
  globalThis.__allowDeprecations = true;
});
afterAll(() => {
  globalThis.__allowDeprecations = false;
});
beforeEach(() => {
  __resetDeprecations();
  warn?.mockRestore();
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});

const warnings = () => warn.mock.calls.map((c: unknown[]) => String(c[0]));

describe("deprecated prop names", () => {
  it("isDisabled and isLoading still work on Button and warn once", () => {
    const { rerender } = render(<Button isDisabled>Save</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
    rerender(<Button isDisabled>Save again</Button>);
    expect(warnings()).toEqual([
      "[sabled] Button: `isDisabled` is deprecated, use `disabled`. It will be removed in 1.0.",
    ]);
    render(<Button isLoading>Load</Button>);
    expect(screen.getByText("Load").closest("button")).toHaveAttribute("aria-busy", "true");
  });

  it("the new names do not warn", () => {
    render(
      <>
        <Button disabled loading>
          A
        </Button>
        <Input label="Name" disabled required readOnly invalid clearable />
        <Checkbox label="C" disabled invalid description="d" />
        <Switch checked onChange={() => {}}>
          S
        </Switch>
      </>,
    );
    expect(warnings()).toEqual([]);
  });

  it("Input: isInvalid, isRequired and isClearable map to the new props", () => {
    render(<Input label="Email" isInvalid isRequired errorMessage="Bad" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("textbox")).toBeRequired();
    expect(warnings()).toHaveLength(2);
  });

  it("Select: error, helperText and errorText map to invalid, description and errorMessage", () => {
    render(
      <Select
        options={[{ value: "a", label: "A" }]}
        placeholder="Pick"
        error
        errorText="Pick one"
        helperText="Help"
      />,
    );
    expect(screen.getByText("Pick one")).toBeInTheDocument();
    const text = warnings().join("\n");
    expect(text).toContain("`error` is deprecated, use `invalid`");
    expect(text).toContain("`errorText` is deprecated, use `errorMessage`");
    expect(text).toContain("`helperText` is deprecated, use `description`");
  });

  it("Checkbox: error and isInvalid still mark it invalid", () => {
    render(<Checkbox label="Terms" error />);
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-invalid", "true");
  });

  it("Switch: isSelected and defaultSelected map to checked and defaultChecked", () => {
    render(<Switch defaultSelected>Wi-Fi</Switch>);
    expect(screen.getByRole("switch")).toBeChecked();
    expect(warnings()[0]).toContain("use `defaultChecked`");
  });

  it("Modal: isOpen still opens it", () => {
    render(
      <Modal isOpen onClose={() => {}} title="Hello">
        Body
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("Tooltip: isOpen still controls it", () => {
    render(
      <Tooltip content="Hint" isOpen>
        <button>Target</button>
      </Tooltip>,
    );
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });

  it("Card, Progress and Table accept their old flags", () => {
    const { container } = render(
      <>
        <Card isLoading>Secret</Card>
        <Progress isIndeterminate aria-label="Loading" />
        <Table aria-label="T" columns={[{ key: "a", title: "A" }]} data={[]} isStriped />
      </>,
    );
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
    expect(warnings().length).toBe(3);
  });

  it("items keep accepting isDisabled", () => {
    render(
      <Tree
        aria-label="Files"
        data={[
          { key: "a", label: "A", isDisabled: true },
          { key: "b", label: "B" },
        ]}
      />,
    );
    expect(screen.getByText("A").closest("[role=treeitem]")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(warnings()[0]).toContain("Tree: `isDisabled` is deprecated");
  });

  it("legacy sizes map to sm/md/lg", () => {
    const opts = [{ value: "a", label: "A" }];
    const { rerender } = render(<Select options={opts} placeholder="P" size="sm" />);
    const sm = screen.getByRole("combobox").className;
    rerender(<Select options={opts} placeholder="P" size="small" />);
    expect(screen.getByRole("combobox").className).toBe(sm);
    expect(warnings()[0]).toContain('size="small" is deprecated, use size="sm"');
  });

  it("variant bordered still works and maps to outlined", () => {
    render(
      <>
        <Button variant="bordered">Old</Button>
        <Button variant="outlined">New</Button>
      </>,
    );
    expect(screen.getByText("Old").closest("button")!.className).toBe(
      screen.getByText("New").closest("button")!.className,
    );
    expect(warnings()).toEqual([
      '[sabled] Button: variant="bordered" is deprecated, use variant="outlined". It will be removed in 1.0.',
    ]);
  });

  it("fields map flat to filled", () => {
    const { container } = render(
      <>
        <Input aria-label="old" variant="flat" />
        <Input aria-label="new" variant="filled" />
      </>,
    );
    const [a, b] = container.querySelectorAll("input");
    expect(a.className).toBe(b.className);
    expect(warnings()[0]).toContain('Input: variant="flat" is deprecated, use variant="filled"');
  });

  it("Select maps standard and ghost to underlined and borderless", () => {
    const opts = [{ value: "a", label: "A" }];
    render(
      <>
        <Select options={opts} placeholder="old" variant="standard" />
        <Select options={opts} placeholder="new" variant="underlined" />
      </>,
    );
    const [a, b] = screen.getAllByRole("combobox");
    expect(a.className).toBe(b.className);
    render(<Select options={opts} placeholder="g" variant="ghost" />);
    expect(warnings().join(" | ")).toContain(
      'variant="ghost" is deprecated, use variant="borderless"',
    );
  });

  it("Radio maps soft and outline-filled to light and solid", () => {
    render(
      <RadioGroup aria-label="Plan" variant="soft">
        <Radio value="a" variant="outline-filled">
          A
        </Radio>
      </RadioGroup>,
    );
    const text = warnings().join(" | ");
    expect(text).toContain('RadioGroup: variant="soft" is deprecated, use variant="light"');
    expect(text).toContain('Radio: variant="outline-filled" is deprecated, use variant="solid"');
  });

  it("the new variant names do not warn", () => {
    render(
      <>
        <Input aria-label="i" variant="outlined" />
        <Select options={[]} placeholder="s" variant="borderless" />
        <RadioGroup aria-label="r" variant="outlined">
          <Radio value="a">A</Radio>
        </RadioGroup>
      </>,
    );
    expect(warnings()).toEqual([]);
  });
});
