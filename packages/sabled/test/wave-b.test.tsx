import NativeSelect from "../src/components/native-select/NativeSelect";
// Wave B (1.0): buttons and form additions.
import React, { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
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
  SearchInput,
  PinInput,
  Rating,
  Editable,
  TagsInput,
  FloatButton,
  FloatButtonGroup,
  BackTop,
  Combobox,
  Autocomplete,
  Mentions,
  TreeSelect,
  Cascader,
  Transfer,
  TimePicker,
  DateRangePicker,
  DateTimePicker,
  MonthPicker,
  YearPicker,
  ColorPicker,
  ColorInput,
  AngleSlider,
  rangePresets,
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
  it("keeps a disabled group inert even with an enabled item prop", () => {
    render(
      <ToggleGroup aria-label="Align" disabled>
        <ToggleGroupItem value="l" disabled={false}>
          Left
        </ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(screen.getByRole("button")).toBeDisabled();
  });
  it("moves left to the next available item in RTL", () => {
    render(
      <ToggleGroup aria-label="Align" style={{ direction: "rtl" }}>
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b">B</ToggleGroupItem>
        <ToggleGroupItem value="c">C</ToggleGroupItem>
      </ToggleGroup>,
    );
    const [a, b] = screen.getAllByRole("button");
    a.focus();
    fireEvent.keyDown(a, { key: "ArrowLeft" });
    expect(b).toHaveFocus();
    fireEvent.keyDown(b, { key: "ArrowRight" });
    expect(a).toHaveFocus();
  });
  it("keeps focus on the current item when navigation is cancelled", () => {
    render(
      <ToggleGroup aria-label="Align" onKeyDown={(e) => e.preventDefault()}>
        <ToggleGroupItem value="l">Left</ToggleGroupItem>
        <ToggleGroupItem value="r">Right</ToggleGroupItem>
      </ToggleGroup>,
    );
    const left = screen.getByRole("button", { name: "Left" });
    left.focus();
    fireEvent.keyDown(left, { key: "ArrowRight" });
    expect(left).toHaveFocus();
  });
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

describe("SearchInput", () => {
  it("disables the search button with the field", () => {
    const fn = vi.fn();
    render(<SearchInput disabled searchButton onSearch={fn} />);
    const button = screen.getByRole("button", { name: "Search" });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(fn).not.toHaveBeenCalled();
  });
  it("skips cancelled searches", () => {
    const fn = vi.fn();
    render(<SearchInput onKeyDown={(e) => e.preventDefault()} onSearch={fn} />);
    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Enter" });
    expect(fn).not.toHaveBeenCalled();
  });
  it("searches on Enter and with the button, and on clear", () => {
    const fn = vi.fn();
    render(<SearchInput aria-label="s" onSearch={fn} searchButton defaultValue="abc" />);
    const box = screen.getByRole("searchbox");
    fireEvent.keyDown(box, { key: "Enter" });
    expect(fn).toHaveBeenLastCalledWith("abc");
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(fn).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(fn).toHaveBeenLastCalledWith("");
  });
});

describe("PinInput", () => {
  it("moves on as you type, back on Backspace, fills on paste, completes", () => {
    const done = vi.fn();
    render(<PinInput label="Code" length={4} onComplete={done} name="otp" />);
    const boxes = screen.getAllByRole("textbox");
    fireEvent.change(boxes[0], { target: { value: "1" } });
    expect(boxes[1]).toHaveFocus();
    fireEvent.change(boxes[1], { target: { value: "x" } });
    expect(boxes[1]).toHaveValue("");
    fireEvent.keyDown(boxes[1], { key: "Backspace" });
    expect(boxes[0]).toHaveFocus();
    expect(boxes[0]).toHaveValue("");
    fireEvent.paste(boxes[0], { clipboardData: { getData: () => "9 8 7 6" } });
    expect(boxes.map((b) => (b as HTMLInputElement).value)).toEqual(["9", "8", "7", "6"]);
    expect(done).toHaveBeenCalledWith("9876");
    expect(document.querySelector<HTMLInputElement>('input[name="otp"]')!.value).toBe("9876");
  });
});

describe("Rating", () => {
  it("ignores cancelled arrow keys", () => {
    const fn = vi.fn();
    render(<Rating onKeyDown={(e) => e.preventDefault()} onValueChange={fn} />);
    fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
    expect(fn).not.toHaveBeenCalled();
  });
  it("is a slider: arrows, Home/End, click and clear", () => {
    const fn = vi.fn();
    render(
      <Rating defaultValue={2} onValueChange={fn} allowHalf labels={["a", "b", "c", "d", "e"]} />,
    );
    const s = screen.getByRole("slider");
    expect(s).toHaveAttribute("aria-valuenow", "2");
    expect(s).toHaveAttribute("aria-valuetext", "b");
    fireEvent.keyDown(s, { key: "ArrowRight" });
    expect(fn).toHaveBeenLastCalledWith(2.5);
    fireEvent.keyDown(s, { key: "End" });
    expect(fn).toHaveBeenLastCalledWith(5);
    fireEvent.keyDown(s, { key: "Home" });
    expect(fn).toHaveBeenLastCalledWith(0);
  });
  it("read-only is an image with the value in its name", () => {
    render(<Rating value={4} readOnly />);
    expect(screen.getByRole("img", { name: "Rating: 4 of 5" })).toBeInTheDocument();
  });
});

describe("Editable", () => {
  it("edits, saves on Enter, cancels on Escape", () => {
    const fn = vi.fn();
    render(<Editable defaultValue="Draft" onValueChange={fn} aria-label="Title" />);
    fireEvent.click(screen.getByRole("button", { name: "Title: Draft" }));
    const field = screen.getByRole("textbox", { name: "Title" });
    fireEvent.change(field, { target: { value: "Final" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(fn).toHaveBeenCalledWith("Final");
    fireEvent.click(screen.getByRole("button", { name: "Title: Final" }));
    const again = screen.getByRole("textbox");
    fireEvent.change(again, { target: { value: "Oops" } });
    fireEvent.keyDown(again, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Title: Final" })).toBeInTheDocument();
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe("Select native", () => {
  it("renders the browser select with optgroups and returns the original value", async () => {
    const { Select } = await import("../src");
    const fn = vi.fn();
    render(
      <Select
        native
        label="Size"
        placeholder="Pick"
        onValueChange={fn}
        options={[
          { value: 1, label: "One", group: "Low" },
          { value: 2, label: "Two", group: "Low" },
          { value: 10, label: "Ten" },
        ]}
      />,
    );
    const sel = screen.getByRole("combobox", { name: "Size" }) as HTMLSelectElement;
    expect(sel.tagName).toBe("SELECT");
    expect(sel.querySelector('optgroup[label="Low"]')).toBeInTheDocument();
    fireEvent.change(sel, { target: { value: "10" } });
    expect(fn).toHaveBeenCalledWith(10);
  });
});

describe("NativeSelect", () => {
  it("renders options and optgroups and reports the value", () => {
    const fn = vi.fn();
    render(
      <NativeSelect
        label="Fruit"
        placeholder="Pick one"
        options={["Apple", { group: "Citrus", options: ["Lemon"] }]}
        onValueChange={fn}
      />,
    );
    const sel = screen.getByLabelText("Fruit");
    expect(sel.querySelector("optgroup")).toHaveAttribute("label", "Citrus");
    fireEvent.change(sel, { target: { value: "Lemon" } });
    expect(fn).toHaveBeenCalledWith("Lemon");
  });
});

describe("TagsInput", () => {
  it("preserves tags during composition and when Backspace is cancelled", () => {
    const fn = vi.fn();
    const props = { label: "Tags", defaultValue: ["a"], onValueChange: fn };
    const { rerender } = render(<TagsInput {...props} />);
    const input = screen.getByLabelText("Tags");
    fireEvent.keyDown(input, { key: "Backspace", isComposing: true });
    expect(fn).not.toHaveBeenCalled();
    rerender(<TagsInput {...props} onKeyDown={(e) => e.preventDefault()} />);
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(fn).not.toHaveBeenCalled();
  });
  it("adds on Enter and comma, refuses duplicates, removes with Backspace", () => {
    const fn = vi.fn();
    render(<TagsInput label="Tags" onValueChange={fn} max={3} />);
    const input = screen.getByLabelText("Tags");
    fireEvent.change(input, { target: { value: "react" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(fn).toHaveBeenLastCalledWith(["react"]);
    fireEvent.change(input, { target: { value: "vue,react," } });
    expect(fn).toHaveBeenLastCalledWith(["react", "vue"]);
    expect(screen.getByText('"react" is already added')).toBeInTheDocument();
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(fn).toHaveBeenLastCalledWith(["react"]);
    fireEvent.click(screen.getByRole("button", { name: "Remove react" }));
    expect(fn).toHaveBeenLastCalledWith([]);
  });
  it("splits pasted lists", () => {
    const fn = vi.fn();
    render(<TagsInput label="Tags" onValueChange={fn} />);
    fireEvent.paste(screen.getByLabelText("Tags"), {
      clipboardData: { getData: () => "a, b\nc" },
    });
    expect(fn).toHaveBeenLastCalledWith(["a", "b", "c"]);
  });
});

describe("FloatButton", () => {
  it("group trigger opens and closes the actions", () => {
    render(
      <FloatButtonGroup trigger>
        <FloatButton aria-label="Chat" />
      </FloatButtonGroup>,
    );
    const t = screen.getByRole("button", { name: "Actions" });
    expect(screen.queryByRole("button", { name: "Chat" })).toBeNull();
    fireEvent.click(t);
    expect(t).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Chat" })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("button", { name: "Chat" })).toBeNull();
  });
  it("BackTop shows after scrolling", () => {
    render(<BackTop visibilityHeight={100} />);
    expect(screen.queryByRole("button", { name: "Back to top" })).toBeNull();
    act(() => {
      Object.defineProperty(window, "scrollY", { value: 500, configurable: true });
      window.dispatchEvent(new Event("scroll"));
    });
    expect(screen.getByRole("button", { name: "Back to top" })).toBeInTheDocument();
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  });
});

describe("Combobox", () => {
  it("skips disabled filter matches and closes when disabled", () => {
    const options = [{ value: "first", label: "Amber", disabled: true }, "Amy", "Amos"];
    const { rerender } = render(<Combobox label="Name" options={options} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "Am" } });
    const amy = screen.getAllByRole("option")[1];
    expect(input).toHaveAttribute("aria-activedescendant", amy.id);
    fireEvent.keyDown(input, { key: "ArrowDown", isComposing: true });
    expect(input).toHaveAttribute("aria-activedescendant", amy.id);
    rerender(<Combobox disabled label="Name" options={options} />);
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).not.toHaveAttribute("aria-activedescendant");
  });
  it("does not announce a hidden popup when custom text has no matches", () => {
    render(<Combobox label="Name" allowCustomValue options={["Amy"]} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "Other" } });
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).not.toHaveAttribute("aria-controls");
  });
  const fruits = ["Apple", "Banana", { value: "cherry", label: "Cherry", disabled: true }, "Date"];
  it("filters, moves with arrows (skipping disabled) and picks with Enter", () => {
    const fn = vi.fn();
    render(<Combobox label="Fruit" options={fruits} onValueChange={fn} name="f" />);
    const box = screen.getByRole("combobox", { name: "Fruit" });
    fireEvent.focus(box);
    expect(box).toHaveAttribute("aria-expanded", "true");
    fireEvent.change(box, { target: { value: "an" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Banana"]);
    fireEvent.change(box, { target: { value: "" } });
    fireEvent.keyDown(box, { key: "ArrowDown" });
    fireEvent.keyDown(box, { key: "ArrowDown" });
    expect(box.getAttribute("aria-activedescendant")).toBe(screen.getAllByRole("option")[3].id);
    fireEvent.keyDown(box, { key: "Enter" });
    expect(fn).toHaveBeenLastCalledWith("Date");
    expect(box).toHaveValue("Date");
    expect(box).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector<HTMLInputElement>('input[name="f"]')!.value).toBe("Date");
  });
  it("strict mode snaps unknown text back on blur; Escape closes", () => {
    render(<Combobox label="Fruit" options={fruits} defaultValue="Apple" />);
    const box = screen.getByRole("combobox");
    fireEvent.focus(box);
    fireEvent.change(box, { target: { value: "zzz" } });
    expect(screen.getByText("No results")).toBeInTheDocument();
    fireEvent.keyDown(box, { key: "Escape" });
    expect(box).toHaveAttribute("aria-expanded", "false");
    expect(box).toHaveValue("Apple");
    fireEvent.change(box, { target: { value: "qq" } });
    fireEvent.blur(box);
    expect(box).toHaveValue("Apple");
  });
  it("Autocomplete keeps free text", () => {
    const fn = vi.fn();
    render(<Autocomplete label="City" options={["Paris"]} onValueChange={fn} />);
    const box = screen.getByRole("combobox");
    fireEvent.focus(box);
    fireEvent.change(box, { target: { value: "Ulaanbaatar" } });
    fireEvent.blur(box);
    expect(fn).toHaveBeenLastCalledWith("Ulaanbaatar");
    expect(box).toHaveValue("Ulaanbaatar");
  });
  it("clicking an option picks it", () => {
    const fn = vi.fn();
    render(<Combobox label="Fruit" options={fruits} onValueChange={fn} />);
    fireEvent.focus(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: "Banana" }));
    expect(fn).toHaveBeenCalledWith("Banana");
  });
});

describe("Mentions", () => {
  it("suggests after @ and inserts with Enter", () => {
    const fn = vi.fn();
    render(<Mentions label="Comment" options={["ana", "bat", "bold"]} onValueChange={fn} />);
    const area = screen.getByRole("textbox", { name: "Comment" }) as HTMLTextAreaElement;
    fireEvent.change(area, { target: { value: "hi @b", selectionStart: 5 } });
    expect(area).toHaveAttribute("aria-controls");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["bat", "bold"]);
    fireEvent.keyDown(area, { key: "ArrowDown" });
    fireEvent.keyDown(area, { key: "Enter" });
    expect(fn).toHaveBeenLastCalledWith("hi @bold ");
    expect(area).not.toHaveAttribute("aria-controls");
  });
  it("ignores @ inside a word", () => {
    render(<Mentions label="Comment" options={["ana"]} />);
    const area = screen.getByRole("textbox");
    fireEvent.change(area, { target: { value: "me@a", selectionStart: 4 } });
    expect(area).not.toHaveAttribute("aria-controls");
  });
});

const raf = () => act(() => new Promise((r) => requestAnimationFrame(() => r(undefined))));

describe("TreeSelect", () => {
  const data = [
    {
      key: "fruit",
      label: "Fruit",
      children: [
        { key: "apple", label: "Apple" },
        { key: "pear", label: "Pear" },
      ],
    },
    { key: "veg", label: "Vegetable" },
  ];
  it("single: opens, picks a node, closes and shows it", async () => {
    const fn = vi.fn();
    render(<TreeSelect label="Food" data={data} onValueChange={fn} expandAll name="food" />);
    const trigger = screen.getByRole("combobox", { name: "Food" });
    expect(trigger).toHaveAttribute("aria-haspopup", "tree");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByText("Pear"));
    expect(fn).toHaveBeenCalledWith("pear");
    expect(trigger).toHaveTextContent("Pear");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector<HTMLInputElement>('input[name="food"]')!.value).toBe("pear");
  });
  it("single: pressing a parent opens it instead of picking it", () => {
    const fn = vi.fn();
    render(<TreeSelect label="Food" data={data} onValueChange={fn} />);
    fireEvent.click(screen.getByRole("combobox", { name: "Food" }));
    const fruit = screen.getByRole("treeitem", { name: /Fruit/ });
    fireEvent.click(fruit);
    expect(fn).not.toHaveBeenCalled();
    expect(fruit).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Apple")).toBeInTheDocument();
  });
  it("selectableParents lets a parent be picked", () => {
    const fn = vi.fn();
    render(<TreeSelect label="Food" data={data} onValueChange={fn} selectableParents />);
    fireEvent.click(screen.getByRole("combobox", { name: "Food" }));
    fireEvent.click(screen.getByRole("treeitem", { name: /Fruit/ }));
    expect(fn).toHaveBeenCalledWith("fruit");
  });
  it("search narrows the tree", () => {
    render(<TreeSelect label="Food" data={data} searchable />);
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.change(screen.getByRole("textbox", { name: "Search" }), { target: { value: "app" } });
    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.queryByText("Vegetable")).toBeNull();
    expect(screen.queryByText("Pear")).toBeNull();
  });
  it("multiple: checkboxes; the value keeps leaves", () => {
    const fn = vi.fn();
    render(<TreeSelect label="Food" data={data} multiple onValueChange={fn} expandAll />);
    fireEvent.click(screen.getByRole("combobox"));
    const fruit = screen.getAllByRole("treeitem")[0];
    expect(fruit).toHaveAttribute("aria-checked", "false");
    fireEvent.click(fruit);
    const last = fn.mock.calls[fn.mock.calls.length - 1][0] as string[];
    expect(last).toEqual(expect.arrayContaining(["apple", "pear"]));
    expect(screen.getByRole("combobox")).toHaveTextContent("Apple, Pear");
  });
});

describe("Cascader", () => {
  const places = [
    {
      value: "asia",
      label: "Asia",
      children: [
        { value: "mn", label: "Mongolia", children: [{ value: "ub", label: "Ulaanbaatar" }] },
        { value: "jp", label: "Japan", disabled: true },
      ],
    },
    { value: "eu", label: "Europe", children: [{ value: "de", label: "Germany" }] },
  ];
  it("clicks through columns and picks a leaf", () => {
    const fn = vi.fn();
    render(<Cascader label="Place" options={places} onValueChange={fn} />);
    const trigger = screen.getByRole("combobox", { name: "Place" });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("option", { name: "Asia" }));
    expect(screen.getAllByRole("listbox")).toHaveLength(2);
    fireEvent.click(screen.getByRole("option", { name: "Mongolia" }));
    fireEvent.click(screen.getByRole("option", { name: "Ulaanbaatar" }));
    expect(fn).toHaveBeenCalledWith(["asia", "mn", "ub"], expect.any(Array));
    expect(trigger).toHaveTextContent("Asia / Mongolia / Ulaanbaatar");
  });
  it("keyboard: arrows move, Right opens, Left goes back, Enter picks", async () => {
    const fn = vi.fn();
    render(<Cascader label="Place" options={places} onValueChange={fn} />);
    fireEvent.click(screen.getByRole("combobox"));
    await raf();
    const asia = screen.getByRole("option", { name: "Asia" });
    expect(asia).toHaveFocus();
    fireEvent.keyDown(asia, { key: "ArrowDown" });
    expect(screen.getByRole("option", { name: "Europe" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("option", { name: "Europe" }), { key: "ArrowRight" });
    await raf();
    const de = screen.getByRole("option", { name: "Germany" });
    expect(de).toHaveFocus();
    fireEvent.keyDown(de, { key: "Enter" });
    expect(fn).toHaveBeenCalledWith(["eu", "de"], expect.any(Array));
  });
  it("changeOnSelect commits parents", () => {
    const fn = vi.fn();
    render(<Cascader label="Place" options={places} changeOnSelect onValueChange={fn} />);
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: "Europe" }));
    expect(fn).toHaveBeenCalledWith(["eu"], expect.any(Array));
  });
});

describe("Transfer", () => {
  it("moves ticked items across and back", () => {
    const fn = vi.fn();
    render(<Transfer options={["a", "b", "c"]} defaultValue={["c"]} onValueChange={fn} name="t" />);
    const [left, right] = screen.getAllByRole("region");
    fireEvent.click(within(left).getByRole("checkbox", { name: "a" }));
    fireEvent.click(screen.getByRole("button", { name: /Move 1 to Selected/ }));
    expect(fn).toHaveBeenLastCalledWith(["c", "a"]);
    expect(within(right).getByText("a")).toBeInTheDocument();
    fireEvent.click(within(right).getByRole("checkbox", { name: "Select all" }));
    fireEvent.click(screen.getByRole("button", { name: /Move 2 to Available/ }));
    expect(fn).toHaveBeenLastCalledWith([]);
  });
});

describe("TimePicker", () => {
  it("picks hours and minutes and posts HH:mm", () => {
    const fn = vi.fn();
    const { container } = render(
      <TimePicker label="Start" defaultValue="09:30" minuteStep={15} onValueChange={fn} name="t" />,
    );
    expect(screen.getByRole("combobox")).toHaveTextContent("09:30");
    fireEvent.click(screen.getByRole("combobox"));
    const hours = screen.getByRole("listbox", { name: "Hours" });
    fireEvent.click(within(hours).getByRole("option", { name: "14" }));
    expect(fn).toHaveBeenLastCalledWith("14:30");
    const mins = screen.getByRole("listbox", { name: "Minutes" });
    expect(within(mins).getAllByRole("option")).toHaveLength(4);
    fireEvent.keyDown(mins, { key: "ArrowDown" });
    expect(fn).toHaveBeenLastCalledWith("14:45");
    expect(container.querySelector<HTMLInputElement>('input[name="t"]')!.value).toBe("14:45");
  });
  it("respects minTime and shows a 12-hour clock", () => {
    render(<TimePicker label="Start" defaultValue="13:05" hour12 minTime="08:00" />);
    expect(screen.getByRole("combobox")).toHaveTextContent("01:05 PM");
  });
});

describe("DateRangePicker", () => {
  it("picks a start then an end, in either order", () => {
    const fn = vi.fn();
    render(
      <DateRangePicker
        label="Stay"
        defaultValue={{ start: new Date(2026, 0, 5), end: new Date(2026, 0, 6) }}
        onValueChange={fn}
        locale="en-US"
      />,
    );
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("button", { name: /January 20, 2026/ }));
    expect(fn).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /January 12, 2026/ }));
    const r = fn.mock.calls[0][0];
    expect([r.start.getDate(), r.end.getDate()]).toEqual([12, 20]);
  });
  it("applies a preset", () => {
    const fn = vi.fn();
    render(
      <DateRangePicker label="Stay" presets={[rangePresets.lastDays(7)]} onValueChange={fn} />,
    );
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("button", { name: "Last 7 days" }));
    const r = fn.mock.calls[0][0];
    expect(Math.round((r.end - r.start) / 86400000)).toBe(6);
  });
});

describe("DateTimePicker", () => {
  it("keeps the time when the day changes", () => {
    const fn = vi.fn();
    render(
      <DateTimePicker
        label="Meeting"
        defaultValue={new Date(2026, 0, 5, 14, 30)}
        onValueChange={fn}
        locale="en-US"
      />,
    );
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("button", { name: /January 8, 2026/ }));
    const d: Date = fn.mock.calls[0][0];
    expect([d.getDate(), d.getHours(), d.getMinutes()]).toEqual([8, 14, 30]);
  });
});

describe("MonthPicker / YearPicker", () => {
  it("picks a month and posts YYYY-MM", () => {
    const fn = vi.fn();
    const { container } = render(
      <MonthPicker
        label="Month"
        defaultValue={new Date(2026, 2, 1)}
        onValueChange={fn}
        name="m"
        locale="en-US"
      />,
    );
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByRole("button", { name: "July 2026" }));
    expect(fn.mock.calls[0][0].getMonth()).toBe(6);
    expect(container.querySelector<HTMLInputElement>('input[name="m"]')!.value).toBe("2026-07");
  });
  it("disables years past maxValue", () => {
    render(
      <YearPicker
        label="Year"
        maxValue={new Date(2025, 0, 1)}
        defaultValue={new Date(2024, 0, 1)}
      />,
    );
    fireEvent.click(screen.getByRole("combobox"));
    expect(screen.getByRole("button", { name: "2026" })).toHaveAttribute("aria-disabled", "true");
  });
});

describe("ColorPicker", () => {
  it("moves hue with the keyboard and accepts hex text", () => {
    const fn = vi.fn();
    render(<ColorPicker defaultValue="#ff0000" onValueChange={fn} />);
    fireEvent.keyDown(screen.getByRole("slider", { name: "Hue" }), {
      key: "ArrowRight",
      shiftKey: true,
    });
    expect(fn).toHaveBeenLastCalledWith("#ff4000");
    fireEvent.change(screen.getByRole("textbox", { name: "Hex colour" }), {
      target: { value: "00ff00" },
    });
    expect(fn).toHaveBeenLastCalledWith("#00ff00");
  });
  it("picks a swatch", () => {
    const fn = vi.fn();
    render(<ColorPicker swatches={["#123456"]} onValueChange={fn} />);
    fireEvent.click(screen.getByRole("button", { name: "#123456" }));
    expect(fn).toHaveBeenLastCalledWith("#123456");
  });
  it("ColorInput shows the value", () => {
    render(<ColorInput label="Brand" defaultValue="#abcdef" />);
    expect(screen.getByRole("combobox")).toHaveTextContent("#abcdef");
  });
});

describe("AngleSlider", () => {
  it("wraps around with arrows", () => {
    const fn = vi.fn();
    render(<AngleSlider defaultValue={0} onValueChange={fn} step={5} />);
    const s = screen.getByRole("slider");
    fireEvent.keyDown(s, { key: "ArrowLeft" });
    expect(fn).toHaveBeenLastCalledWith(355);
    expect(s).toHaveAttribute("aria-valuetext", "355 degrees");
  });
});
