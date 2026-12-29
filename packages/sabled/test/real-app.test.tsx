// Bugs found while building examples/dashboard with the packed library.
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Avatar,
  AvatarGroup,
  BarList,
  Button,
  Combobox,
  DataTable,
  Cascader,
  CheckboxGroup,
  ColorInput,
  DateTimePicker,
  MonthPicker,
  RadioGroup,
  TimePicker,
  TreeSelect,
  YearPicker,
  DatePicker,
  DateRangePicker,
  DonutChart,
  FilterBar,
  Form,
  Input,
  Menu,
  Table,
  Textarea,
  type DataFilters,
  type DataPage,
} from "../src";
import { merge } from "../src/utils/cx";

describe("real-app findings", () => {
  it("a width class from the caller replaces w-full instead of fighting it", () => {
    expect(merge("w-full", "w-72")).toBe("w-72");
    expect(merge("w-full", "max-w-xs sm:w-80")).toBe("w-full max-w-xs sm:w-80");
    expect(merge("w-full")).toBe("w-full");
    const { container } = render(
      <>
        <DateRangePicker aria-label="Period" className="w-72" />
        <Input aria-label="Name" className="w-60" />
        <Textarea aria-label="Bio" className="w-96" />
      </>,
    );
    for (const el of container.querySelectorAll(".w-72, .w-60, .w-96"))
      expect(el.classList.contains("w-full")).toBe(false);
  });

  it("AvatarGroup takes its size from small avatars and overlaps them lightly", () => {
    render(
      <AvatarGroup max={2} aria-label="Team">
        <Avatar name="Ada Lovelace" size="sm" />
        <Avatar name="Alan Turing" size="sm" />
        <Avatar name="Grace Hopper" size="sm" />
      </AvatarGroup>,
    );
    const more = screen.getByRole("img", { name: "1 more" });
    expect(more.className).toContain("h-8");
    expect(more.className).toContain("-ms-1.5");
  });

  it("Menu items without href are buttons a keyboard can reach", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    render(
      <Menu
        onSelectedKeyChange={(k) => picked.push(k)}
        items={[
          { key: "a", label: "Overview" },
          { key: "b", label: "Users" },
        ]}
      />,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Overview" })).toHaveFocus();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(picked).toEqual(["b"]);
  });
});

// Bugs and gaps found while building examples/orders on sabled 0.9.50 from npm.
describe("orders app findings", () => {
  const rows = [
    { id: "a", name: "Ada" },
    { id: "b", name: "Bold" },
  ];
  const columns = [{ key: "name", title: "Name" }];

  it("charts take the theme's colour names, like every other component", () => {
    const { container } = render(
      <>
        <DonutChart
          aria-label="States"
          data={[
            { name: "Done", value: 3, color: "success" },
            { name: "Off", value: 1, color: "#123456" },
          ]}
        />
        <BarList aria-label="Bars" data={[{ name: "Late", value: 2, color: "danger" }]} />
      </>,
    );
    expect(container.innerHTML).toContain("var(--color-success)");
    expect(container.innerHTML).toContain("var(--color-danger)");
    expect(container.innerHTML).toMatch(/#123456|rgb\(18, 52, 86\)/);
  });

  it("an error goes away when the app fills the field in", async () => {
    const user = userEvent.setup();
    function App() {
      const [phone, setPhone] = React.useState("");
      return (
        <Form>
          <Input name="phone" label="Phone" required value={phone} onValueChange={setPhone} />
          <Button onClick={() => setPhone("99112233")}>Fill</Button>
          <Button type="submit">Save</Button>
        </Form>
      );
    }
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByLabelText(/Phone/)).toBeInvalid();
    await user.click(screen.getByRole("button", { name: "Fill" }));
    await waitFor(() => expect(screen.getByLabelText(/Phone/)).toBeValid());
  });

  it("the same date built anew on a render keeps the error", () => {
    const App = ({ day }: { day: number }) => (
      <Form validationErrors={errors}>
        <DatePicker name="on" label="On" value={new Date(2026, 0, day)} />
      </Form>
    );
    const errors = { on: "Closed that day" };
    const { rerender } = render(<App day={5} />);
    rerender(<App day={5} />);
    expect(screen.getByText("Closed that day")).toBeInTheDocument();
    rerender(<App day={6} />);
    expect(screen.queryByText("Closed that day")).toBeNull();
  });

  it("Form shows the errors its onSubmit returns, and ignores other answers", async () => {
    const user = userEvent.setup();
    const answers: unknown[] = [
      { errors: { password: "Wrong password" } },
      { password: "secret", errors: ["no"] },
      undefined,
    ];
    render(
      <Form onSubmit={async () => answers.shift()}>
        <Input name="password" label="Password" defaultValue="x" />
        <Button type="submit">Sign in</Button>
      </Form>,
    );
    const send = () => user.click(screen.getByRole("button", { name: /Sign in/ }));
    await send();
    expect(await screen.findByText("Wrong password")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText("Password")).toHaveFocus());
    await send();
    await waitFor(() => expect(screen.queryByText("Wrong password")).toBeNull());
    expect(screen.queryByText("secret")).toBeNull();
    await send();
    expect(screen.getByLabelText("Password")).toBeValid();
  });

  it("a form that points at an empty Combobox leaves its list closed", async () => {
    const user = userEvent.setup();
    render(
      <Form>
        <Combobox name="who" label="Who" required options={["Ada", "Bold"]} />
        <Button type="submit">Save</Button>
      </Form>,
    );
    await user.click(screen.getByRole("button", { name: "Save" }));
    const field = screen.getByRole("combobox");
    await waitFor(() => expect(field).toHaveFocus());
    expect(field).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{ArrowDown}");
    expect(field).toHaveAttribute("aria-expanded", "true");
  });

  it("a row can open on a click while its checkbox selects it", async () => {
    const user = userEvent.setup();
    const onRowAction = vi.fn();
    const onSelectionChange = vi.fn();
    render(
      <Table
        aria-label="People"
        data={rows}
        columns={columns}
        selectionMode="multiple"
        selectOnRowClick={false}
        onRowAction={onRowAction}
        onSelectionChange={onSelectionChange}
      />,
    );
    await user.click(screen.getByText("Ada"));
    expect(onRowAction).toHaveBeenCalledWith("a", rows[0]);
    expect(onSelectionChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("checkbox", { name: /Bold/ }));
    expect(onSelectionChange).toHaveBeenCalledWith(["b"]);
    expect(onRowAction).toHaveBeenCalledTimes(1);
  });

  it("DataTable keeps its rows while the next ones load", async () => {
    const user = userEvent.setup();
    const waiting: ((page: DataPage<(typeof rows)[number]>) => void)[] = [];
    const loadPage = () =>
      new Promise<DataPage<(typeof rows)[number]>>((done) => waiting.push(done));
    render(
      <DataTable
        aria-label="People"
        loadPage={loadPage}
        columns={[{ key: "name", title: "Name", sortable: true }]}
      />,
    );
    await act(async () => waiting[0]({ rows, total: 2 }));
    await user.click(screen.getByRole("button", { name: /Name/ }));
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    await act(async () => waiting[1]({ rows: [rows[1]], total: 1 }));
    expect(screen.queryByText("Ada")).toBeNull();
    expect(screen.getByRole("table")).not.toHaveAttribute("aria-busy");
  });

  it("a filter's choice can be taken back in the field itself", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn<(next: DataFilters) => void>();
    render(
      <FilterBar
        fields={[
          { key: "state", label: "State", type: "select", options: [{ value: "x", label: "X" }] },
        ]}
        value={{ state: "x", min: 5 }}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onChange).toHaveBeenLastCalledWith({ min: 5 });
  });

  it("fields and groups without a visible label take an aria-label", () => {
    const options = [{ value: "a", label: "A" }];
    render(
      <>
        <DatePicker aria-label="Day" defaultValue={new Date(2026, 0, 5)} format="YYYY.MM.DD" />
        <DatePicker aria-label="Typed day" editable />
        <DateRangePicker aria-label="Period" />
        <DateTimePicker aria-label="Meeting" />
        <TimePicker aria-label="Time" />
        <MonthPicker aria-label="Month" />
        <YearPicker aria-label="Year" />
        <Cascader aria-label="Place" options={options} />
        <TreeSelect aria-label="Folder" data={[{ key: "a", label: "A" }]} />
        <ColorInput aria-label="Colour" />
        <CheckboxGroup aria-label="Days" options={["Mon"]} />
        <RadioGroup aria-label="Plan" options={["Free"]} />
      </>,
    );
    expect(screen.getByRole("button", { name: "Day 2026.01.05" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Typed day" })).toBeInTheDocument();
    for (const name of ["Period", "Meeting", "Time", "Month", "Year", "Place", "Folder", "Colour"])
      expect(screen.getByRole("combobox", { name })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Days" })).toBeInTheDocument();
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeInTheDocument();
  });
});
