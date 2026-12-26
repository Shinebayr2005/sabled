import { useState } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Chip,
  Radio,
  RadioGroup,
  Select,
  type SelectProps,
} from "../src";
import { axeViolations } from "./axe";

const options = ["One", "Two", "Three"].map((label) => ({ value: label.toLowerCase(), label }));
const list = () => screen.queryByRole("listbox");

describe("open", () => {
  test("defaultOpen starts open without a call; closing reports", async () => {
    const onOpenChange = vi.fn();
    render(<Select label="S" options={options} defaultOpen onOpenChange={onOpenChange} />);
    expect(list()).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    await waitFor(() => expect(list()).toBeNull());
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  test("controlled: only asks, once each", async () => {
    const onOpenChange = vi.fn();
    const props = { label: "S", options, onOpenChange };
    const { rerender } = render(<Select {...props} open={false} />);
    fireEvent.mouseDown(document.body);
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("combobox"));
    expect(onOpenChange.mock.calls).toEqual([[true]]);
    expect(list()).toBeNull();
    rerender(<Select {...props} open />);
    expect(list()).toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: "Two" }));
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(list()).toBeInTheDocument();
    rerender(<Select {...props} open={false} />);
    await waitFor(() => expect(list()).toBeNull());
    // busy or disabled wins over open
    rerender(<Select {...props} open loading />);
    expect(list()).toBeNull();
    rerender(<Select {...props} open disabled />);
    expect(list()).toBeNull();
    expect(onOpenChange).toHaveBeenCalledTimes(2);
  });
});

describe("renderValue", () => {
  const chips: SelectProps["renderValue"] = (selected, remove) =>
    selected.map((o) => (
      <Chip key={o.value} onClose={() => remove(o.value)}>
        {o.label}
      </Chip>
    ));

  test("chips take themselves out and leave the list closed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <Select
        label="S"
        options={options}
        multiple
        defaultValue={["one", "two"]}
        renderValue={chips}
        onValueChange={onValueChange}
      />,
    );
    const field = screen.getByRole("combobox");
    expect(await axeViolations(container)).toEqual([]);
    await user.click(within(field).getAllByRole("button")[0]);
    expect(onValueChange.mock.calls).toEqual([[["two"]]]);
    expect(list()).toBeNull();
    within(field).getByRole("button").focus();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(field).toHaveFocus();
    expect(list()).toBeNull();
    expect(field).toHaveTextContent("Select an option...");
  });

  test("searchable: described by the value, hidden while typing, Backspace removes the last", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Select
        key="one"
        label="S"
        options={options}
        searchable
        defaultValue="one"
        renderValue={([o]) => <b>#{o.label}</b>}
      />,
    );
    const field = () => screen.getByRole("combobox");
    expect(field()).toHaveValue("");
    expect(field()).toHaveAccessibleDescription("#One");
    await user.type(field(), "tw");
    expect(screen.queryByText("#One")).toBeNull();
    expect(screen.getAllByRole("option")).toHaveLength(1);
    rerender(
      <Select
        key="many"
        label="S"
        options={options}
        searchable
        multiple
        defaultValue={["one", "two"]}
        renderValue={chips}
      />,
    );
    await user.click(field());
    await user.keyboard("{Backspace}");
    expect(field()).toHaveAccessibleDescription("One");
    await user.keyboard("t{Backspace}");
    expect(field()).toHaveAccessibleDescription("One");
  });

  test("a disabled field keeps its value", () => {
    const onValueChange = vi.fn();
    render(
      <Select
        label="S"
        options={options}
        disabled
        value="one"
        onValueChange={onValueChange}
        renderValue={chips}
      />,
    );
    fireEvent.click(within(screen.getByRole("combobox")).getByRole("button"));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

test("header and footer: Tab visits them, Escape returns, the listbox holds only options", async () => {
  const user = userEvent.setup();
  const add = vi.fn();
  render(
    <>
      <Select
        label="S"
        options={options}
        dropdownHeader={<span>Pick one</span>}
        dropdownFooter={<Button onClick={add}>Add</Button>}
      />
      <button>After</button>
    </>,
  );
  const field = screen.getByRole("combobox");
  await user.click(field);
  expect(within(list()!).queryByRole("button")).toBeNull();
  expect(field).toHaveAttribute("aria-controls", list()!.id);
  expect(await axeViolations(document.body)).toEqual([]);
  await user.click(screen.getByText("Pick one"));
  expect(field).toHaveFocus();
  await user.tab();
  expect(screen.getByRole("button", { name: "Add" })).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(add).toHaveBeenCalledOnce();
  expect(list()).toBeInTheDocument();
  await user.tab({ shift: true });
  expect(field).toHaveFocus();
  expect(list()).toBeInTheDocument();
  await user.tab();
  await user.keyboard("{Escape}");
  expect(field).toHaveFocus();
  await waitFor(() => expect(list()).toBeNull());
  await user.keyboard("{ArrowDown}");
  await user.tab();
  await user.tab();
  expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  await waitFor(() => expect(list()).toBeNull());
});

describe("onLoadMore", () => {
  const Loader = ({ load }: { load: () => Promise<number> }) => {
    const [n, setN] = useState(3);
    return (
      <Select
        label="S"
        options={Array.from({ length: n }, (_, i) => ({ value: i, label: `Row ${i}` }))}
        onLoadMore={n < 9 ? () => load().then((more) => setN((x) => x + more)) : undefined}
      />
    );
  };
  // jsdom has no layout, so every list counts as short: it fills up at once
  test("fills a short list, stops when it is left out, waits for each promise", async () => {
    const load = vi.fn(() => Promise.resolve(3));
    render(<Loader load={load} />);
    expect(load).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("combobox"));
    expect(list()).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(9));
    expect(load).toHaveBeenCalledTimes(2);
    expect(list()).not.toHaveAttribute("aria-busy");
  });

  test("no new options: does not ask again and again", async () => {
    const load = vi.fn(() => Promise.resolve(0));
    render(<Loader load={load} />);
    fireEvent.click(screen.getByRole("combobox"));
    await act(async () => {});
    fireEvent.scroll(screen.getAllByRole("option")[0].parentElement!);
    await act(async () => {});
    expect(load).toHaveBeenCalledOnce();
  });

  test("a failed load is reported and tried again on the next scroll", async () => {
    const seen = vi.fn();
    process.on("unhandledRejection", seen);
    try {
      const load = vi.fn(() => Promise.reject(new Error("offline")));
      render(<Loader load={load} />);
      fireEvent.click(screen.getByRole("combobox"));
      await waitFor(() => expect(seen).toHaveBeenCalledOnce());
      expect(load).toHaveBeenCalledOnce();
      load.mockImplementation(() => Promise.resolve(6) as never);
      fireEvent.scroll(screen.getAllByRole("option")[0].parentElement!);
      await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(9));
    } finally {
      process.off("unhandledRejection", seen);
    }
  });
});

test("a jump to the end draws only the rows around it", () => {
  const many = Array.from({ length: 10_000 }, (_, i) => ({ value: i, label: `Row ${i}` }));
  render(<Select label="S" options={many} />);
  const field = screen.getByRole("combobox");
  const active = () => document.getElementById(field.getAttribute("aria-activedescendant")!);
  fireEvent.click(field);
  fireEvent.keyDown(field, { key: "End" });
  expect(active()).toHaveTextContent("Row 9999");
  expect(active()).toHaveAttribute("aria-posinset", "10000");
  expect(screen.getAllByRole("option").length).toBeLessThan(200);
  for (let i = 0; i < 120; i++) fireEvent.keyDown(field, { key: "ArrowUp" });
  expect(active()).toHaveTextContent("Row 9879");
  fireEvent.keyDown(field, { key: "Home" });
  expect(active()).toHaveTextContent("Row 0");
  expect(screen.getAllByRole("option").length).toBeLessThan(200);
});

describe("icon", () => {
  test("Checkbox: own marks, from the group too", () => {
    const { container } = render(
      <CheckboxGroup label="G" icon={<i>group</i>} defaultValue={["a"]}>
        <Checkbox value="a" label="A" />
        <Checkbox value="b" label="B" icon={<i>own</i>} indeterminateIcon={<i>some</i>} />
      </CheckboxGroup>,
    );
    expect(container.querySelectorAll(".sb-checkbox-tick")).toHaveLength(0);
    expect([...container.querySelectorAll("i")].map((i) => i.textContent)).toEqual([
      "group",
      "own",
      "some",
    ]);
    expect(screen.getByRole("checkbox", { name: "A" })).toBeChecked();
  });

  test("Radio: in place of the dot, from the group too", () => {
    const { container } = render(
      <RadioGroup label="G" icon={<i>group</i>} options={["a"]}>
        <Radio value="b" icon={<i>own</i>}>
          b
        </Radio>
        <Radio value="c">c</Radio>
      </RadioGroup>,
    );
    expect(container.querySelectorAll(".sb-radio-dot")).toHaveLength(0);
    expect([...container.querySelectorAll("i")].map((i) => i.textContent)).toEqual([
      "group",
      "own",
      "group",
    ]);
    expect(screen.getByRole("radio", { name: "b" })).toBeInTheDocument();
  });
});
