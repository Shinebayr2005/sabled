import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Avatar,
  AvatarGroup,
  Button,
  ButtonGroup,
  Calendar,
  Checkbox,
  CheckboxGroup,
  DatePicker,
  Form,
  Input,
  NumberInput,
  Radio,
  RadioGroup,
  Select,
  Steps,
  Table,
  Tree,
} from "../src";
import type { FormValues, TableColumn, TreeNode } from "../src";
import { axeViolations } from "./axe";

/* ---------------- ButtonGroup ---------------- */

describe("ButtonGroup", () => {
  it("is a named group that hands its look to the buttons", async () => {
    render(
      <ButtonGroup aria-label="Alignment" variant="outlined" color="primary" size="sm">
        <Button>Left</Button>
        <Button>Center</Button>
        <Button color="danger">Right</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Alignment" });
    const [left, , right] = within(group).getAllByRole("button");
    expect(left.className).toBe(screen.getByRole("button", { name: "Center" }).className);
    expect(left.className).toMatch(/primary/);
    expect(right.className).toMatch(/danger/);
    expect(await axeViolations()).toEqual([]);
  });

  it("disables every button", () => {
    render(
      <ButtonGroup disabled>
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>,
    );
    for (const b of screen.getAllByRole("button")) expect(b).toBeDisabled();
  });
});

/* ---------------- AvatarGroup ---------------- */

describe("AvatarGroup", () => {
  it("shows up to max and counts the rest", async () => {
    render(
      <AvatarGroup max={2} aria-label="Team">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Alan Turing" />
        <Avatar name="Katherine Johnson" />
      </AvatarGroup>,
    );
    const group = screen.getByRole("group", { name: "Team" });
    expect(within(group).getByRole("img", { name: "Ada Lovelace" })).toBeInTheDocument();
    expect(within(group).queryByRole("img", { name: "Alan Turing" })).not.toBeInTheDocument();
    expect(within(group).getByRole("img", { name: "2 more" })).toHaveTextContent("+2");
    expect(await axeViolations()).toEqual([]);
  });

  it("uses total when only some people are passed", () => {
    render(
      <AvatarGroup total={40}>
        <Avatar name="Ada Lovelace" />
      </AvatarGroup>,
    );
    expect(screen.getByRole("img", { name: "39 more" })).toBeInTheDocument();
  });
});

/* ---------------- CheckboxGroup ---------------- */

describe("CheckboxGroup", () => {
  it("collects checked values and passes axe", async () => {
    const onChange = vi.fn();
    render(
      <CheckboxGroup label="Toppings" defaultValue={["cheese"]} onChange={onChange}>
        <Checkbox value="cheese" label="Cheese" />
        <Checkbox value="olives" label="Olives" />
        <Checkbox value="basil" label="Basil" />
      </CheckboxGroup>,
    );
    expect(screen.getByRole("group", { name: "Toppings" })).toBeInTheDocument();
    expect(screen.getByLabelText("Cheese")).toBeChecked();
    await userEvent.click(screen.getByLabelText("Basil"));
    expect(onChange).toHaveBeenLastCalledWith(["cheese", "basil"]);
    await userEvent.click(screen.getByLabelText("Cheese"));
    expect(onChange).toHaveBeenLastCalledWith(["basil"]);
    expect(await axeViolations()).toEqual([]);
  });

  it("shares name, disabled and invalid with its checkboxes", () => {
    render(
      <CheckboxGroup label="Days" name="days" disabled invalid errorMessage="Pick one">
        <Checkbox value="mon" label="Mon" />
      </CheckboxGroup>,
    );
    const box = screen.getByLabelText("Mon");
    expect(box).toHaveAttribute("name", "days");
    expect(box).toBeDisabled();
    expect(box).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("group")).toHaveAccessibleDescription("Pick one");
  });
});

/* ---------------- Steps ---------------- */

const stepItems = [
  { title: "Cart" },
  { title: "Shipping", description: "Address and delivery" },
  { title: "Payment" },
  { title: "Done" },
];

describe("Steps", () => {
  it("marks the current step and states each step's status", async () => {
    render(<Steps items={stepItems} current={1} />);
    const nav = screen.getByRole("navigation", { name: "Progress" });
    const items = within(nav).getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent("Cart, completed");
    expect(items[1]).toHaveTextContent("Shipping, current");
    expect(items[2]).toHaveTextContent("Payment, not started");
    expect(nav.querySelector('[aria-current="step"]')).toHaveTextContent("Shipping");
    expect(await axeViolations()).toEqual([]);
  });

  it("shows an error on the current step", () => {
    render(<Steps items={stepItems} current={2} status="error" />);
    expect(screen.getAllByRole("listitem")[2]).toHaveTextContent("Payment, error");
  });

  it("is navigable with onChange, skipping disabled steps", async () => {
    const onChange = vi.fn();
    render(
      <Steps
        items={[...stepItems.slice(0, 3), { title: "Done", disabled: true }]}
        defaultCurrent={2}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Cart/ }));
    expect(onChange).toHaveBeenCalledWith(0);
    expect(screen.getByRole("button", { name: /Done/ })).toBeDisabled();
  });
});

/* ---------------- Tree ---------------- */

const files: TreeNode[] = [
  {
    key: "src",
    label: "src",
    children: [
      { key: "app", label: "App.tsx" },
      {
        key: "components",
        label: "components",
        children: [
          { key: "button", label: "Button.tsx" },
          { key: "card", label: "Card.tsx" },
        ],
      },
    ],
  },
  { key: "readme", label: "README.md" },
];

describe("Tree", () => {
  it("renders levels and positions and passes axe", async () => {
    render(<Tree aria-label="Files" data={files} defaultExpandedKeys={["src"]} />);
    const tree = screen.getByRole("tree", { name: "Files" });
    const src = within(tree).getByRole("treeitem", { name: "src" });
    expect(src).toHaveAttribute("aria-expanded", "true");
    expect(src).toHaveAttribute("aria-level", "1");
    const app = within(tree).getByRole("treeitem", { name: "App.tsx" });
    expect(app).toHaveAttribute("aria-level", "2");
    expect(app).toHaveAttribute("aria-posinset", "1");
    expect(app).toHaveAttribute("aria-setsize", "2");
    expect(within(tree).queryByRole("treeitem", { name: "Button.tsx" })).not.toBeInTheDocument();
    expect(await axeViolations()).toEqual([]);
  });

  it("follows the tree keyboard pattern", async () => {
    const onSelectionChange = vi.fn();
    render(<Tree aria-label="Files" data={files} onSelectionChange={onSelectionChange} />);
    await userEvent.tab();
    expect(screen.getByRole("treeitem", { name: "src" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}"); // expand
    expect(screen.getByRole("treeitem", { name: "src" })).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{ArrowRight}"); // first child
    expect(screen.getByRole("treeitem", { name: "App.tsx" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("treeitem", { name: "Button.tsx" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}"); // to parent
    expect(screen.getByRole("treeitem", { name: "components" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("treeitem", { name: "README.md" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onSelectionChange).toHaveBeenLastCalledWith(["readme"]);
    await userEvent.keyboard("{Home}c");
    expect(screen.getByRole("treeitem", { name: "components" })).toHaveFocus();
  });

  it("cascades checks to children and shows mixed parents", async () => {
    const onCheckedChange = vi.fn();
    render(
      <Tree
        aria-label="Files"
        data={files}
        checkable
        selectionMode="none"
        defaultExpandedKeys={["src", "components"]}
        onCheckedChange={onCheckedChange}
      />,
    );
    await userEvent.click(screen.getByRole("treeitem", { name: "components" }));
    expect(onCheckedChange).toHaveBeenLastCalledWith(["button", "card", "components"]);
    expect(screen.getByRole("treeitem", { name: "src" })).toHaveAttribute("aria-checked", "mixed");
    expect(screen.getByRole("treeitem", { name: "Card.tsx" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    screen.getByRole("treeitem", { name: "App.tsx" }).focus();
    await userEvent.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith([
      "app",
      "button",
      "card",
      "components",
      "src",
    ]);
  });

  it("supports multiple selection", async () => {
    const onSelectionChange = vi.fn();
    render(
      <Tree
        aria-label="Files"
        data={files}
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      />,
    );
    expect(screen.getByRole("tree")).toHaveAttribute("aria-multiselectable", "true");
    await userEvent.click(screen.getByRole("treeitem", { name: "src" }));
    await userEvent.click(screen.getByRole("treeitem", { name: "README.md" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["src", "readme"]);
  });
});

/* ---------------- Table ---------------- */

interface Person {
  id: string;
  name: string;
  role: string;
  age: number;
}
const people: Person[] = [
  { id: "1", name: "Grace", role: "Admiral", age: 85 },
  { id: "2", name: "Ada", role: "Analyst", age: 36 },
  { id: "3", name: "Alan", role: "Cryptanalyst", age: 41 },
];
const columns: TableColumn<Person>[] = [
  { key: "name", title: "Name", sortable: true },
  { key: "role", title: "Role" },
  { key: "age", title: "Age", sortable: true, align: "end" },
];
const names = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((r) => within(r).getAllByRole("cell").slice(-3)[0].textContent);

describe("Table", () => {
  it("passes the row index to render and re-renders only the row whose selection changed", () => {
    const seen: Array<[string, number]> = [];
    const watched: TableColumn<Person>[] = [
      {
        key: "name",
        title: "Name",
        render: (row, index) => {
          seen.push([row.name, index]);
          return row.name;
        },
      },
    ];
    render(<Table aria-label="People" columns={watched} data={people} selectionMode="multiple" />);
    expect(seen).toEqual([
      ["Grace", 0],
      ["Ada", 1],
      ["Alan", 2],
    ]);
    seen.length = 0;
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Ada" }));
    expect(seen).toEqual([["Ada", 1]]);
    expect(screen.getByRole("checkbox", { name: "Select Ada" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBePartiallyChecked();
  });

  it("renders a named table and passes axe", async () => {
    render(<Table aria-label="People" columns={columns} data={people} />);
    expect(screen.getByRole("table", { name: "People" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")).toHaveLength(3);
    expect(screen.getAllByRole("row")).toHaveLength(4);
    expect(await axeViolations()).toEqual([]);
  });

  it("sorts by a column and reports aria-sort", async () => {
    const onSortChange = vi.fn();
    render(
      <Table aria-label="People" columns={columns} data={people} onSortChange={onSortChange} />,
    );
    const nameHeader = screen.getByRole("columnheader", { name: /Name/ });
    expect(nameHeader).not.toHaveAttribute("aria-sort");
    await userEvent.click(within(nameHeader).getByRole("button"));
    expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
    expect(names()).toEqual(["Ada", "Alan", "Grace"]);
    await userEvent.click(within(nameHeader).getByRole("button"));
    expect(names()).toEqual(["Grace", "Alan", "Ada"]);
    expect(onSortChange).toHaveBeenLastCalledWith({ column: "name", direction: "descending" });
    await userEvent.click(screen.getByRole("button", { name: /Age/ }));
    expect(names()).toEqual(["Ada", "Alan", "Grace"]);
  });

  it("leaves sorting to you with manualSort", async () => {
    render(<Table aria-label="People" columns={columns} data={people} manualSort />);
    await userEvent.click(screen.getByRole("button", { name: /Name/ }));
    expect(names()).toEqual(["Grace", "Ada", "Alan"]);
  });

  it("selects rows, all at once, and skips disabled rows", async () => {
    const onSelectionChange = vi.fn();
    render(
      <Table
        aria-label="People"
        columns={columns}
        data={people}
        selectionMode="multiple"
        disabledKeys={["3"]}
        onSelectionChange={onSelectionChange}
      />,
    );
    const all = screen.getByRole("checkbox", { name: "Select all rows" });
    await userEvent.click(screen.getByRole("checkbox", { name: "Select Ada" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["2"]);
    expect((all as HTMLInputElement).indeterminate).toBe(true);
    await userEvent.click(all);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["2", "1"]);
    expect(screen.getByRole("checkbox", { name: "Select Alan" })).toBeDisabled();
    // clicking the row toggles it too
    await userEvent.click(screen.getByRole("cell", { name: "Admiral" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["2"]);
  });

  it("shows empty and loading states", () => {
    const { rerender } = render(
      <Table aria-label="People" columns={columns} data={[]} emptyContent="No people yet" />,
    );
    expect(screen.getByText("No people yet")).toBeInTheDocument();
    rerender(<Table aria-label="People" columns={columns} data={[]} loading />);
    expect(screen.getByText("Loading…")).toBeInTheDocument();
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
  });

  it("calls onRowAction on click and Enter", async () => {
    const onRowAction = vi.fn();
    render(<Table aria-label="People" columns={columns} data={people} onRowAction={onRowAction} />);
    await userEvent.click(screen.getByRole("cell", { name: "Analyst" }));
    expect(onRowAction).toHaveBeenLastCalledWith("2", people[1]);
    screen.getAllByRole("row")[3].focus();
    await userEvent.keyboard("{Enter}");
    expect(onRowAction).toHaveBeenLastCalledWith("3", people[2]);
  });
});

/* ---------------- Calendar & DatePicker ---------------- */

describe("Calendar", () => {
  it("jumps to another year and month from the title", () => {
    const onChange = vi.fn();
    render(<Calendar defaultMonth={new Date(2026, 11, 10)} onChange={onChange} locale="en-US" />);
    fireEvent.click(screen.getByRole("button", { name: /December 2026, choose month and year/ }));
    fireEvent.click(screen.getByRole("button", { name: "2026, choose year" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous years" }));
    fireEvent.click(screen.getByRole("button", { name: "2010" }));
    fireEvent.click(screen.getByRole("button", { name: "Mar" }));
    expect(screen.getByRole("grid", { name: "March 2010" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /March 4, 2010/ }));
    expect(onChange).toHaveBeenCalledWith(new Date(2010, 2, 4));
  });

  it("moves with the keyboard and picks a date", async () => {
    const onChange = vi.fn();
    render(
      <Calendar
        defaultValue={new Date(2026, 2, 10)}
        onChange={onChange}
        locale="en-US"
        firstDayOfWeek={0}
      />,
    );
    expect(screen.getByRole("grid", { name: "March 2026" })).toBeInTheDocument();
    const selected = screen.getByRole("button", { name: "Tuesday, March 10, 2026" });
    expect(selected).toHaveAttribute("tabindex", "0");
    expect(selected.closest("td")).toHaveAttribute("aria-selected", "true");
    selected.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("button", { name: "Wednesday, March 18, 2026" })).toHaveFocus();
    await userEvent.keyboard("{PageDown}");
    expect(screen.getByRole("button", { name: "Saturday, April 18, 2026" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("button", { name: "Sunday, April 12, 2026" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 3, 12));
    expect(await axeViolations()).toEqual([]);
  });

  it("won't pick dates outside the limits or unavailable ones", async () => {
    const onChange = vi.fn();
    render(
      <Calendar
        defaultMonth={new Date(2026, 2, 1)}
        minValue={new Date(2026, 2, 5)}
        isDateUnavailable={(d) => d.getDay() === 0}
        onChange={onChange}
        locale="en-US"
      />,
    );
    const early = screen.getByRole("button", { name: "Wednesday, March 4, 2026" });
    expect(early).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(early);
    await userEvent.click(screen.getByRole("button", { name: "Sunday, March 8, 2026" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
  });
});

describe("DatePicker", () => {
  it("opens a calendar, picks a date and returns focus", async () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        label="Check-in"
        locale="en-US"
        defaultMonth={new Date(2026, 4, 1)}
        onChange={onChange}
        name="checkin"
      />,
    );
    const trigger = screen.getByRole("button", { name: /Check-in/ });
    expect(trigger).toHaveAccessibleName("Check-in Select a date");
    await userEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Choose check-in" });
    await waitFor(() =>
      expect(within(dialog).getByRole("button", { name: "Friday, May 1, 2026" })).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 4, 2));
    // gone once the leave animation has played
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAccessibleName("Check-in May 2, 2026");
    expect(document.querySelector('input[name="checkin"]')).toHaveValue("2026-05-02");
    await userEvent.click(screen.getByRole("button", { name: "Clear date" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("closes on Escape and passes axe while open", async () => {
    render(<DatePicker label="Due" locale="en-US" />);
    const trigger = screen.getByRole("button", { name: /Due/ });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(await axeViolations()).toEqual([]);
    await userEvent.keyboard("{Escape}");
    // gone once the leave animation has played
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });
});

/* ---------------- Form ---------------- */

const SignUp = ({
  onSubmit,
  validationErrors,
  validate,
}: {
  onSubmit: (v: FormValues) => void | Promise<unknown>;
  validationErrors?: Record<string, string>;
  validate?: (v: FormValues) => Record<string, string> | void;
}) => (
  <Form onSubmit={onSubmit} validationErrors={validationErrors} validate={validate}>
    <Input label="Email" name="email" type="email" required />
    <NumberInput label="Age" name="age" />
    <Select
      label="Plan"
      name="plan"
      required
      options={[
        { value: "free", label: "Free" },
        { value: "pro", label: "Pro" },
      ]}
    />
    <CheckboxGroup label="Topics" name="topics">
      <Checkbox value="news" label="News" />
      <Checkbox value="tips" label="Tips" />
    </CheckboxGroup>
    <RadioGroup label="Contact" name="contact" required>
      <Radio value="mail">Mail</Radio>
      <Radio value="phone">Phone</Radio>
    </RadioGroup>
    <Button type="submit">Create account</Button>
  </Form>
);

describe("Form", () => {
  it("shows the browser's checks as field messages and focuses the first", async () => {
    const onSubmit = vi.fn();
    render(<SignUp onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(onSubmit).not.toHaveBeenCalled();
    const email = screen.getByLabelText(/Email/);
    expect(email).toHaveAttribute("aria-invalid", "true");
    await waitFor(() => expect(email).toHaveFocus());
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-invalid", "true");
    // typing clears that field's error
    await userEvent.type(email, "ada");
    expect(email).not.toHaveAttribute("aria-invalid", "true");
  });

  it("submits plain values once valid", async () => {
    const onSubmit = vi.fn();
    render(<SignUp onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText(/Email/), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Age"), "36");
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "Pro" }));
    await userEvent.click(screen.getByLabelText("News"));
    await userEvent.click(screen.getByLabelText("Tips"));
    await userEvent.click(screen.getByLabelText("Phone"));
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(onSubmit).toHaveBeenCalledWith(
      {
        email: "ada@example.com",
        age: "36",
        plan: "pro",
        topics: ["news", "tips"],
        contact: "phone",
      },
      expect.anything(),
    );
  });

  it("runs your validate and shows server errors until edited", async () => {
    const onSubmit = vi.fn();
    const Demo = () => {
      const [errors, setErrors] = useState<Record<string, string>>();
      return (
        <>
          <SignUp
            onSubmit={onSubmit}
            validationErrors={errors}
            validate={(v) =>
              String(v.email).endsWith("@example.org")
                ? { email: "Use your work email" }
                : undefined
            }
          />
          <button onClick={() => setErrors({ email: "Already taken" })}>Server says</button>
        </>
      );
    };
    render(<Demo />);
    const email = screen.getByLabelText(/Email/);
    await userEvent.type(email, "ada@example.org");
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "Free" }));
    await userEvent.click(screen.getByLabelText("Mail"));
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(screen.getByText("Use your work email")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Server says" }));
    expect(screen.getByText("Already taken")).toBeInTheDocument();
    expect(email).toHaveAccessibleDescription("Already taken");
    await userEvent.type(email, "x");
    expect(screen.queryByText("Already taken")).not.toBeInTheDocument();
  });

  it("shows an error on a lone required checkbox", async () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <Checkbox name="terms" value="yes" label="I accept the terms" required />
        <Button type="submit">Go</Button>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    const box = screen.getByLabelText("I accept the terms");
    expect(box).toHaveAttribute("aria-invalid", "true");
    expect(box).toHaveAccessibleDescription(/.+/);
    await userEvent.click(box);
    expect(box).not.toHaveAttribute("aria-invalid", "true");
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onSubmit).toHaveBeenCalledWith({ terms: "yes" }, expect.anything());
  });

  it("shows the submit button as loading during an async submit", async () => {
    let finish!: () => void;
    const onSubmit = () => new Promise<void>((r) => (finish = r));
    render(
      <Form onSubmit={onSubmit}>
        <Input label="Name" name="name" />
        <Button type="submit">Save</Button>
      </Form>,
    );
    const save = screen.getByRole("button", { name: "Save" });
    fireEvent.submit(save.closest("form")!);
    await waitFor(() => expect(save).toBeDisabled());
    expect(save.closest("form")).toHaveAttribute("aria-busy", "true");
    await act(async () => finish());
    expect(save).not.toBeDisabled();
  });
});

describe("Tree expandAction", () => {
  const data = [{ key: "src", label: "src", children: [{ key: "a", label: "a.ts" }] }];
  it("opens a branch on a row press by default, and selects it", async () => {
    const onSelectionChange = vi.fn();
    render(<Tree aria-label="Files" data={data} onSelectionChange={onSelectionChange} />);
    const row = screen.getByRole("treeitem", { name: "src" });
    await userEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    expect(onSelectionChange).toHaveBeenLastCalledWith(["src"]);
    await userEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "false");
  });
  it("doubleClick opens on a double click only; false leaves it to the arrow", async () => {
    const { unmount } = render(<Tree aria-label="Files" data={data} expandAction="doubleClick" />);
    const row = screen.getByRole("treeitem", { name: "src" });
    await userEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "false");
    await userEvent.dblClick(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    unmount();
    render(<Tree aria-label="Files" data={data} expandAction={false} />);
    const row2 = screen.getByRole("treeitem", { name: "src" });
    await userEvent.click(row2);
    expect(row2).toHaveAttribute("aria-expanded", "false");
  });
});

it("sorts numeric strings stably and exposes only the sorted column", async () => {
  const data = [
    { id: "a", name: "Item 2" },
    { id: "b", name: "Item 2" },
    { id: "c", name: "Item 10" },
  ];
  const rowKey = vi.fn((row: (typeof data)[number]) => row.id);
  const { container } = render(
    <Table
      columns={[
        { key: "id", title: "ID", sortable: true },
        { key: "name", title: "Name", sortable: true },
      ]}
      data={data}
      rowKey={rowKey}
      selectionMode="multiple"
    />,
  );
  expect(rowKey).toHaveBeenCalledTimes(3);
  const ids = () =>
    Array.from(container.querySelectorAll("tbody tr"), (row) => row.children[1].textContent);
  const sort = screen.getByRole("button", { name: "Name" });
  await userEvent.click(sort);
  expect(ids()).toEqual(["a", "b", "c"]);
  await userEvent.click(sort);
  expect(ids()).toEqual(["c", "a", "b"]);
  expect(container.querySelectorAll("[aria-sort]")).toHaveLength(1);
  await userEvent.click(screen.getByRole("button", { name: "ID" }));
  expect(sort.closest("th")).not.toHaveAttribute("aria-sort");
  expect(ids()).toEqual(["a", "b", "c"]);
});
