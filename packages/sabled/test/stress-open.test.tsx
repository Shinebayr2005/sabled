/** Every overlay opened and closed 50 times faster than its animation, in StrictMode. */
import { StrictMode } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as S from "../src";

const noop = () => {};
type Open = { open: boolean; onOpenChange: (open: boolean) => void };
const options = ["One", "Two", "Three"].map((o) => ({ value: o, label: o }));
const tree = [{ key: "a", label: "A" }];

const OVERLAYS: Record<string, (p: Open) => React.ReactElement> = {
  Modal: (p) => (
    <S.Modal open={p.open} title="M" onClose={noop}>
      x
    </S.Modal>
  ),
  Drawer: (p) => (
    <S.Drawer open={p.open} title="D" onClose={noop}>
      x
    </S.Drawer>
  ),
  DrawerForm: (p) => (
    <S.DrawerForm {...p} title="D" onSave={noop}>
      <S.Input label="A" name="a" />
    </S.DrawerForm>
  ),
  Lightbox: (p) => <S.Lightbox {...p} images={[{ src: "/a.png" }]} />,
  CommandPalette: (p) => <S.CommandPalette {...p} commands={[{ key: "a", label: "A" }]} />,
  Popover: (p) => (
    <S.Popover {...p} content="x">
      <button>p</button>
    </S.Popover>
  ),
  Tooltip: (p) => (
    <S.Tooltip {...p} content="x">
      <button>p</button>
    </S.Tooltip>
  ),
  Dropdown: (p) => (
    <S.Dropdown {...p} items={[{ key: "a", label: "A" }]}>
      <button>p</button>
    </S.Dropdown>
  ),
  DatePicker: (p) => <S.DatePicker {...p} label="d" />,
  DateRangePicker: (p) => <S.DateRangePicker {...p} label="d" />,
  DateTimePicker: (p) => <S.DateTimePicker {...p} label="d" />,
  TimePicker: (p) => <S.TimePicker {...p} label="d" />,
  HoverCard: (p) => (
    <S.HoverCard {...p} content="x">
      <a href="#a">p</a>
    </S.HoverCard>
  ),
  Popconfirm: (p) => (
    <S.Popconfirm {...p} title="Sure?">
      <button>p</button>
    </S.Popconfirm>
  ),
  AlertDialog: (p) => <S.AlertDialog {...p} title="Sure?" />,
  Tour: (p) => <S.Tour {...p} steps={[{ title: "Hi" }]} />,
  MonthPicker: (p) => <S.MonthPicker {...p} label="d" />,
  Transition: (p) => (
    <S.Transition show={p.open}>
      <div>x</div>
    </S.Transition>
  ),
};

/** The ones without an `open` prop: their trigger is pressed instead. */
const TRIGGERS: Record<string, React.ReactElement> = {
  Select: <S.Select label="s" options={options} />,
  "Select, searchable": <S.Select label="s" options={options} searchable />,
  Combobox: <S.Combobox label="s" options={options} />,
  TreeSelect: <S.TreeSelect label="s" data={tree} />,
  Cascader: <S.Cascader label="s" options={options} />,
  Menubar: <S.Menubar menus={[{ key: "f", label: "File", items: [{ key: "n", label: "New" }] }]} />,
  Accordion: (
    <S.Accordion>
      <S.AccordionItem id="a" title="A">
        x
      </S.AccordionItem>
    </S.Accordion>
  ),
};

let error: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  error = vi.spyOn(console, "error").mockImplementation(noop);
});
afterEach(() => {
  expect(error.mock.calls).toEqual([]);
  error.mockRestore();
});

/** Nothing of an overlay may outlive it. */
const nothingLeft = () =>
  waitFor(
    () => {
      expect(document.querySelectorAll("[role=dialog], .sb-float, [data-state]").length).toBe(0);
      expect(document.body.style.overflow).toBe("");
      expect(document.body.style.paddingRight).toBe("");
      expect(document.querySelectorAll("[inert], [aria-hidden=true]:has(button)").length).toBe(0);
    },
    { timeout: 3000 },
  );
const pause = (ms: number) => act(() => new Promise((r) => setTimeout(r, ms)));

describe.each(Object.entries(OVERLAYS))("%s", (_, make) => {
  it("opens and closes 50 times and leaves nothing", async () => {
    const onOpenChange = vi.fn();
    const ui = (open: boolean) => <StrictMode>{make({ open, onOpenChange })}</StrictMode>;
    const view = render(ui(false));
    for (let i = 0; i < 50; i++) {
      view.rerender(ui(true));
      if (i % 10 === 0) await pause(5); // some of the way into the animation
      view.rerender(ui(false));
      if (i % 7 === 0) await pause(5);
    }
    await nothingLeft();
    view.rerender(ui(true)); // still works, and unmounting while open cleans up too
    await pause(5);
    view.unmount();
    await nothingLeft();
    expect(document.body.textContent).toBe("");
  });
});

describe.each(Object.entries(TRIGGERS))("%s", (_, ui) => {
  it("its trigger pressed 50 times ends closed", async () => {
    const view = render(<StrictMode>{ui}</StrictMode>);
    const trigger = view.container.querySelector<HTMLElement>("[aria-expanded]")!;
    for (let i = 0; i < 50; i++) {
      fireEvent.mouseDown(trigger);
      fireEvent.click(trigger);
      if (i % 10 === 0) await pause(5);
    }
    if (trigger.getAttribute("aria-expanded") === "true")
      fireEvent.keyDown(trigger, { key: "Escape" });
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    view.unmount();
    await nothingLeft();
    expect(document.body.textContent).toBe("");
  });
});

it("50 confirm() and message() calls leave nothing", async () => {
  const answers = Array.from({ length: 50 }, (_, i) => S.confirm({ title: `Q${i}` }));
  await waitFor(() => expect(screen.getAllByRole("dialog", { hidden: true })).toHaveLength(50));
  for (let i = 0; i < 50; i++) {
    S.message.success(`M${i}`);
    await act(async () => void fireEvent.keyDown(document, { key: "Escape" }));
  }
  await expect(Promise.all(answers)).resolves.toEqual(Array(50).fill(false));
  expect(document.querySelectorAll("[role=dialog]").length).toBe(0);
  expect(document.body.style.overflow).toBe("");
});
