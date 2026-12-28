import { useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Accordion, AccordionItem, Tab, Tabs, type TabsProps } from "../src";

const Files = ({
  start = ["a", "b", "c"],
  ...props
}: Partial<TabsProps> & { start?: string[] }) => {
  const [files, setFiles] = useState(start);
  return (
    <Tabs
      aria-label="Files"
      onClose={(key) => setFiles((f) => f.filter((x) => x !== key))}
      onAdd={() => setFiles((f) => [...f, `new${f.length}`])}
      {...props}
    >
      {files.map((f) => (
        <Tab key={f} id={f} title={f.toUpperCase()} closable={f !== "fixed"}>
          Panel {f}
        </Tab>
      ))}
    </Tabs>
  );
};
const tab = (name: string) => screen.getByRole("tab", { name });
const names = () => screen.queryAllByRole("tab").map((t) => t.textContent);
const cross = (name: string) => tab(name).parentElement!.querySelector("button[aria-hidden]")!;

describe("Tabs that close and open", () => {
  it("closes with the pointer and selects the next tab, then the one before", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<Files defaultSelectedKey="b" onSelectionChange={onSelectionChange} />);
    await user.click(cross("B"));
    expect(names()).toEqual(["A", "C"]);
    expect(tab("C")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel c");
    await user.click(cross("C"));
    expect(tab("A")).toHaveAttribute("aria-selected", "true");
    expect(onSelectionChange.mock.calls).toEqual([["c"], ["a"]]);
  });

  it("leaves the selection alone when another tab closes", async () => {
    const onSelectionChange = vi.fn();
    render(<Files onSelectionChange={onSelectionChange} />);
    await userEvent.click(cross("B"));
    expect(tab("A")).toHaveAttribute("aria-selected", "true");
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it.each(["{Delete}", "{Backspace}"])(
    "closes with %s and keeps the focus in the list",
    async (key) => {
      const user = userEvent.setup();
      render(<Files />);
      await user.tab();
      await user.keyboard(key);
      expect(tab("B")).toHaveFocus();
      expect(tab("B")).toHaveAttribute("aria-selected", "true");
      await user.keyboard(key + key);
      expect(names()).toEqual([]);
      expect(screen.getByRole("button", { name: "Add tab" })).toHaveFocus();
    },
  );

  it("focuses the neighbor of an unselected tab closed from the keyboard", async () => {
    const user = userEvent.setup();
    render(<Files keyboardActivation="manual" />);
    await user.tab();
    await user.keyboard("{ArrowRight}{Delete}");
    expect(tab("C")).toHaveFocus();
    expect(tab("A")).toHaveAttribute("aria-selected", "true");
  });

  it("closes with the middle button, and the button for screen readers", async () => {
    render(<Files />);
    fireEvent(tab("B"), new MouseEvent("auxclick", { bubbles: true, button: 1 }));
    expect(names()).toEqual(["A", "C"]);
    await userEvent.click(screen.getByRole("button", { name: "Close A" }));
    expect(names()).toEqual(["C"]);
  });

  it("keeps tabs that are not closable or are disabled", async () => {
    const onClose = vi.fn();
    render(
      <Tabs aria-label="t" onClose={onClose}>
        <Tab id="a" title="A" closable={false} />
        <Tab id="b" title="B" disabled />
      </Tabs>,
    );
    expect(document.querySelectorAll('[role="tablist"] button[aria-hidden]')).toHaveLength(0);
    tab("A").focus();
    await userEvent.keyboard("{Delete}");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("does nothing by itself when the app keeps the tab", async () => {
    const onClose = vi.fn();
    render(<Files onClose={onClose} />);
    await userEvent.click(cross("A"));
    expect(onClose).toHaveBeenCalledExactlyOnceWith("a");
    expect(tab("A")).toHaveAttribute("aria-selected", "true");
  });

  it("selects the added tab, also in an emptied list", async () => {
    const user = userEvent.setup();
    render(<Files start={["a"]} />);
    await user.click(screen.getByRole("button", { name: "Add tab" }));
    expect(tab("NEW1")).toHaveAttribute("aria-selected", "true");
    await user.click(cross("NEW1"));
    await user.click(cross("A"));
    await user.click(screen.getByRole("button", { name: "Add tab" }));
    expect(tab("NEW0")).toHaveAttribute("aria-selected", "true");
    expect(tab("NEW0")).toHaveAttribute("tabindex", "0");
  });

  it("asks for a new selection when controlled, but does not take it", async () => {
    const onSelectionChange = vi.fn();
    render(<Files selectedKey="b" onSelectionChange={onSelectionChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Add tab" }));
    expect(onSelectionChange).not.toHaveBeenCalled();
    await userEvent.click(cross("B"));
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith("c");
    expect(tab("A")).toHaveAttribute("tabindex", "0");
  });

  it("renders own icons, labels and content beside the list", () => {
    render(
      <Files
        startContent={<b>Start</b>}
        endContent={<button>End</button>}
        addLabel="New file"
        addIcon="+"
        closeLabel="Shut"
        closeIcon="x"
      />,
    );
    expect(screen.getByRole("button", { name: "New file" })).toHaveTextContent("+");
    expect(screen.getByRole("button", { name: "Shut A" })).toBeInTheDocument();
    expect(cross("B")).toHaveTextContent("x");
    const list = screen.getByRole("tablist");
    expect(list).not.toContainElement(screen.getByText("Start"));
    expect(list).not.toContainElement(screen.getByRole("button", { name: "End" }));
  });
});

describe("Tabs overflow menu", () => {
  afterEach(() => vi.restoreAllMocks());
  const crowd = (scroll: number) => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scroll);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      const at = ["A", "B", "C"].indexOf(this.textContent ?? "");
      return at < 0 ? new DOMRect(0, 0, 200, 40) : new DOMRect(at * 120, 0, 120, 32);
    });
  };

  it("lists the tabs that don't fit and selects the chosen one", async () => {
    crowd(360);
    const user = userEvent.setup();
    render(<Files overflow="menu" onAdd={undefined} />);
    await user.click(screen.getByRole("button", { name: "More tabs" }));
    const menu = screen.getByRole("menu", { name: "More tabs" });
    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((m) => m.textContent),
    ).toEqual(["B", "C"]);
    await user.click(within(menu).getByRole("menuitem", { name: "C" }));
    expect(tab("C")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("button", { name: "More tabs" })).toHaveFocus();
  });

  it("has no menu when everything fits, or when it isn't asked for", () => {
    crowd(200);
    const { unmount } = render(<Files overflow="menu" />);
    expect(screen.queryByRole("button", { name: "More tabs" })).toBeNull();
    unmount();
    crowd(360);
    render(<Files />);
    expect(screen.queryByRole("button", { name: "More tabs" })).toBeNull();
  });
});

describe("Accordion icon and end content", () => {
  it("shows a given icon at the start and tells a function whether it is open", async () => {
    render(
      <Accordion expandIcon={(open) => (open ? "minus" : "plus")} expandIconPlacement="start">
        <AccordionItem id="a" title="Title">
          Body
        </AccordionItem>
      </Accordion>,
    );
    const button = screen.getByRole("button", { name: "Title" });
    expect(button.firstElementChild).toHaveTextContent("plus");
    await userEvent.click(button);
    expect(button.firstElementChild).toHaveTextContent("minus");
  });

  it("turns an icon element, and hides it with hideIndicator", () => {
    const { rerender } = render(
      <Accordion expandIcon={<i data-testid="icon" />} defaultExpandedKeys={["a"]}>
        <AccordionItem id="a" title="Title" />
      </Accordion>,
    );
    expect(screen.getByTestId("icon").parentElement).toHaveClass("rotate-180");
    expect(screen.getByRole("button").lastElementChild).toContainElement(
      screen.getByTestId("icon"),
    );
    rerender(
      <Accordion expandIcon={<i data-testid="icon" />} hideIndicator>
        <AccordionItem id="a" title="Title" />
      </Accordion>,
    );
    expect(screen.queryByTestId("icon")).toBeNull();
  });

  it("keeps end content outside the title's button", async () => {
    const edit = vi.fn();
    render(
      <Accordion>
        <AccordionItem id="a" title="Title" endContent={<button onClick={edit}>Edit</button>} />
      </Accordion>,
    );
    await act(async () => screen.getByRole("button", { name: "Edit" }).click());
    expect(edit).toHaveBeenCalledOnce();
    const title = screen.getByRole("button", { name: "Title" });
    expect(title).toHaveAttribute("aria-expanded", "false");
    expect(within(title).queryByRole("button")).toBeNull();
  });
});
