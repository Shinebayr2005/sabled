import React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ContextMenu, Dropdown, Menubar, type DropdownItem } from "../src";

const items: DropdownItem[] = [
  { key: "cut", label: "Cut", shortcut: "Ctrl X", icon: <span>✂</span> },
  { key: "copy", label: "Copy", description: "To the clipboard" },
  { type: "divider" },
  {
    type: "section",
    key: "more",
    title: "More",
    items: [
      { key: "paste", label: <b>Paste</b>, textValue: "Paste" },
      { key: "locked", label: "Locked", disabled: true },
      { type: "divider" },
      { key: "delete", label: "Delete", color: "danger", icon: <span>🗑</span> },
    ],
  },
];

function openMenu(onAction = vi.fn(), onOpenChange = vi.fn()) {
  render(
    <ContextMenu items={items} onAction={onAction} onOpenChange={onOpenChange}>
      <button type="button">Target</button>
    </ContextMenu>,
  );
  fireEvent.contextMenu(screen.getByText("Target"));
  return { menu: screen.getByRole("menu"), onAction, onOpenChange };
}
const item = (name: string) => screen.getByRole("menuitem", { name: new RegExp(name) });

describe("MenuList (through ContextMenu)", () => {
  it("renders sections, dividers, descriptions, shortcuts and danger items", () => {
    const { menu } = openMenu();
    expect(screen.getByRole("group", { name: "More" })).toBeInTheDocument();
    expect(screen.getAllByRole("separator")).toHaveLength(2);
    expect(screen.getByText("To the clipboard")).toBeInTheDocument();
    expect(screen.getByText("Ctrl X").tagName).toBe("KBD");
    expect(item("Locked")).toHaveAttribute("aria-disabled", "true");
    expect(item("Delete").className).toContain("text-danger-600");
    expect(menu).toBeInTheDocument();
  });

  it("wraps with the arrows, jumps with Home and End and skips disabled items", () => {
    const { menu } = openMenu();
    expect(item("Cut")).toHaveFocus();
    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(item("Delete")).toHaveFocus();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(item("Cut")).toHaveFocus();
    fireEvent.keyDown(menu, { key: "End" });
    expect(item("Delete")).toHaveFocus();
    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(item("Paste")).toHaveFocus(); // "Locked" is skipped
    fireEvent.keyDown(menu, { key: "Home" });
    expect(item("Cut")).toHaveFocus();
  });

  it("starts from the end when nothing is focused and ArrowUp is pressed", () => {
    const { menu } = openMenu();
    menu.focus();
    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(item("Delete")).toHaveFocus();
  });

  it("finds items by typing, using textValue for rich labels", () => {
    const now = vi.spyOn(Date, "now");
    const { menu } = openMenu();
    now.mockReturnValue(1000);
    fireEvent.keyDown(menu, { key: "p" });
    expect(item("Paste")).toHaveFocus();
    now.mockReturnValue(1100);
    fireEvent.keyDown(menu, { key: "c", ctrlKey: true }); // shortcuts are not type-ahead
    expect(item("Paste")).toHaveFocus();
    now.mockReturnValue(2000);
    fireEvent.keyDown(menu, { key: "c" });
    expect(item("Cut")).toHaveFocus();
    now.mockReturnValue(2100);
    fireEvent.keyDown(menu, { key: "o" }); // "co" continues the word
    expect(item("Copy")).toHaveFocus();
    now.mockReturnValue(2200);
    fireEvent.keyDown(menu, { key: "z" }); // no match keeps focus
    expect(item("Copy")).toHaveFocus();
  });

  it("runs an item with Space or a click, ignores disabled ones and closes on Tab", () => {
    const { menu, onAction, onOpenChange } = openMenu();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    fireEvent.keyDown(menu, { key: " " });
    expect(onAction).toHaveBeenLastCalledWith("copy");
    fireEvent.contextMenu(screen.getByText("Target"));
    fireEvent.click(item("Locked"));
    expect(onAction).toHaveBeenCalledTimes(1);
    fireEvent.mouseMove(item("Locked"));
    expect(item("Locked")).not.toHaveFocus();
    fireEvent.mouseMove(item("Delete"));
    expect(item("Delete")).toHaveFocus();
    fireEvent.click(item("Delete"));
    expect(onAction).toHaveBeenLastCalledWith("delete");
    fireEvent.contextMenu(screen.getByText("Target"));
    fireEvent.keyDown(screen.getAllByRole("menu").slice(-1)[0], { key: "Tab" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("Enter with nothing focused does nothing", () => {
    const { menu, onAction } = openMenu();
    menu.focus();
    fireEvent.keyDown(menu, { key: "Enter" });
    expect(onAction).not.toHaveBeenCalled();
  });
});

describe("Menubar", () => {
  const menus = [
    {
      key: "file",
      label: "File",
      items: [
        { key: "new", label: "New" },
        { key: "open", label: "Open" },
      ],
    },
    { key: "edit", label: "Edit", items: [{ key: "undo", label: "Undo" }], disabled: true },
    { key: "view", label: "View", items: [{ key: "zoom", label: "Zoom" }] },
  ];
  const top = (name: string) => screen.getByRole("menuitem", { name });

  it("Home and End jump across the bar, skipping disabled menus with the arrows", () => {
    render(<Menubar menus={menus} aria-label="App" />);
    expect(screen.getByRole("menubar", { name: "App" })).toBeInTheDocument();
    top("File").focus();
    fireEvent.keyDown(top("File"), { key: "End" });
    expect(top("View")).toHaveFocus();
    fireEvent.keyDown(top("View"), { key: "Home" });
    expect(top("File")).toHaveFocus();
    fireEvent.keyDown(top("File"), { key: "ArrowRight" });
    expect(top("View")).toHaveFocus();
    fireEvent.keyDown(top("View"), { key: "x" });
    expect(top("View")).toHaveFocus();
  });

  it("ArrowUp opens on the last item, a click toggles and hovering switches open menus", () => {
    const action = vi.fn();
    render(<Menubar menus={menus} onAction={action} />);
    fireEvent.keyDown(top("File"), { key: "ArrowUp" });
    expect(top("Open")).toHaveFocus();
    fireEvent.click(top("File"));
    expect(top("File")).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(top("File"));
    expect(top("File")).toHaveAttribute("aria-expanded", "true");
    // touch pointers and disabled menus don't switch
    fireEvent.pointerEnter(top("View"), { pointerType: "touch" });
    expect(top("View")).toHaveAttribute("aria-expanded", "false");
    fireEvent.pointerEnter(top("Edit"), { pointerType: "mouse" });
    expect(top("Edit")).toHaveAttribute("aria-expanded", "false");
    fireEvent.pointerEnter(top("View"), { pointerType: "mouse" });
    expect(top("View")).toHaveAttribute("aria-expanded", "true");
    act(() => top("Zoom").click());
    expect(action).toHaveBeenCalledWith("view", "zoom");
  });

  it("a disabled menu does not open by click or keys", () => {
    render(<Menubar menus={menus} />);
    fireEvent.click(top("Edit"));
    fireEvent.keyDown(top("Edit"), { key: "Enter" });
    fireEvent.keyDown(top("Edit"), { key: "ArrowUp" });
    expect(top("Edit")).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("Dropdown", () => {
  const menu: DropdownItem[] = [
    { key: "a", label: "Alpha", description: "First", icon: <span>A</span>, shortcut: "⌘A" },
    { key: "b", label: <i>Beta</i>, textValue: "Beta" },
    { type: "divider" },
    {
      type: "section",
      key: "s",
      title: "Danger zone",
      items: [
        { key: "off", label: "Off", disabled: true },
        { type: "divider" },
        { key: "bye", label: "Bye", color: "danger", description: "Gone" },
      ],
    },
  ];
  const trigger = () => screen.getByRole("button", { name: "Open" });
  const opt = (name: string) => screen.getByText(name).closest<HTMLElement>("[role^=menuitem]")!;

  it("opens from ArrowUp on the last item, moves around and jumps by typing", () => {
    const now = vi.spyOn(Date, "now");
    render(
      <Dropdown items={menu}>
        <button type="button">Open</button>
      </Dropdown>,
    );
    fireEvent.keyDown(trigger(), { key: "ArrowUp" });
    expect(opt("Bye")).toHaveFocus();
    fireEvent.keyDown(trigger(), { key: "ArrowDown" }); // open already: focus first
    expect(opt("Alpha")).toHaveFocus();
    fireEvent.keyDown(trigger(), { key: "ArrowUp" });
    expect(opt("Bye")).toHaveFocus();
    const box = screen.getByRole("menu");
    expect(box).toHaveAttribute("aria-labelledby", trigger().id);
    fireEvent.keyDown(box, { key: "Home" });
    expect(opt("Alpha")).toHaveFocus();
    fireEvent.keyDown(box, { key: "End" });
    fireEvent.keyDown(box, { key: "ArrowDown" });
    expect(opt("Alpha")).toHaveFocus();
    fireEvent.keyDown(box, { key: "ArrowUp" });
    expect(opt("Bye")).toHaveFocus();
    now.mockReturnValue(1000);
    fireEvent.keyDown(box, { key: "b" });
    expect(opt("Beta")).toHaveFocus();
    now.mockReturnValue(1100);
    fireEvent.keyDown(box, { key: "b" }); // "bb" matches nothing: focus stays
    expect(opt("Beta")).toHaveFocus();
    now.mockReturnValue(2000);
    fireEvent.keyDown(box, { key: "b" }); // a fresh "b" moves on to the next match
    expect(opt("Bye")).toHaveFocus();
    fireEvent.keyDown(box, { key: "a", metaKey: true });
    expect(opt("Bye")).toHaveFocus();
    fireEvent.mouseMove(opt("Off"));
    expect(opt("Off")).not.toHaveFocus();
    fireEvent.mouseMove(opt("Alpha"));
    expect(opt("Alpha")).toHaveFocus();
    fireEvent.keyDown(box, { key: "Tab" });
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).toHaveFocus();
  });

  it("multiple selection toggles keys and stays open when closeOnSelect is off", () => {
    const change = vi.fn();
    render(
      <Dropdown
        items={menu}
        selectionMode="multiple"
        defaultSelectedKeys={["b"]}
        onSelectionChange={change}
        closeOnSelect={false}
        aria-label="Pick"
      >
        <button type="button">Open</button>
      </Dropdown>,
    );
    fireEvent.click(trigger());
    expect(screen.getByRole("menu", { name: "Pick" })).toBeInTheDocument();
    expect(opt("Beta")).toHaveFocus(); // the first selected item
    expect(opt("Beta")).toHaveAttribute("aria-checked", "true");
    fireEvent.click(opt("Alpha"));
    expect(change).toHaveBeenLastCalledWith(["b", "a"]);
    fireEvent.click(opt("Beta"));
    expect(change).toHaveBeenLastCalledWith(["a"]);
    fireEvent.click(opt("Off"));
    expect(change).toHaveBeenCalledTimes(2);
    const box = screen.getByRole("menu");
    box.focus();
    fireEvent.keyDown(box, { key: "Enter" }); // nothing focused
    expect(change).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("single selection uses radios; a disabled dropdown never opens", () => {
    const action = vi.fn();
    const { unmount } = render(
      <Dropdown items={menu} selectionMode="single" onAction={action}>
        <button type="button" id="mine">
          Open
        </button>
      </Dropdown>,
    );
    fireEvent.click(trigger());
    expect(screen.getAllByRole("menuitemradio").length).toBeGreaterThan(0);
    fireEvent.keyDown(screen.getByRole("menu"), { key: " " });
    expect(action).toHaveBeenCalledWith("a");
    unmount();
    render(
      <Dropdown items={menu} disabled>
        <button type="button">Open</button>
      </Dropdown>,
    );
    fireEvent.click(trigger());
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("an empty menu takes focus itself", () => {
    render(
      <Dropdown items={[{ key: "x", label: "X", disabled: true }]} defaultOpen>
        <button type="button">Open</button>
      </Dropdown>,
    );
    expect(screen.getByRole("menu")).toHaveFocus();
  });
});
