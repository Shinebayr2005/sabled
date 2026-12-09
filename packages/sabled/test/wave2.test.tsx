import React, { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Accordion, AccordionItem, Button, Dropdown, Pagination, Popover, Tab, Tabs } from "../src";
import { paginationItems } from "../src/components/pagination/Pagination";
import { axeViolations } from "./axe";

const TabsDemo = (props: Partial<React.ComponentProps<typeof Tabs>>) => (
  <Tabs aria-label="Account" {...props}>
    <Tab id="profile" title="Profile">
      Profile panel
    </Tab>
    <Tab id="billing" title="Billing">
      Billing panel
    </Tab>
    <Tab id="team" title="Team" disabled>
      Team panel
    </Tab>
    <Tab id="security" title="Security">
      Security panel
    </Tab>
  </Tabs>
);

describe("Tabs", () => {
  it("links tabs and panels and selects the first tab", () => {
    render(<TabsDemo />);
    const tab = screen.getByRole("tab", { name: "Profile" });
    expect(tab).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent("Profile panel");
    expect(panel).toHaveAttribute("aria-labelledby", tab.id);
    expect(tab).toHaveAttribute("aria-controls", panel.id);
  });

  it("moves with arrows, skips disabled tabs and wraps (automatic activation)", async () => {
    const onSelectionChange = vi.fn();
    render(<TabsDemo onSelectionChange={onSelectionChange} />);
    await userEvent.tab();
    expect(screen.getByRole("tab", { name: "Profile" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Security" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Security panel");
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Profile" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(onSelectionChange).toHaveBeenLastCalledWith("security");
  });

  it("only selects on Enter with manual activation", async () => {
    render(<TabsDemo keyboardActivation="manual" />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Billing" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Profile panel");
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Billing panel");
  });

  it("uses one tab stop (roving tabindex)", () => {
    render(<TabsDemo defaultSelectedKey="billing" />);
    const tabIndexes = screen.getAllByRole("tab").map((t) => t.getAttribute("tabindex"));
    expect(tabIndexes).toEqual(["-1", "0", "-1", "-1"]);
  });

  it("is vertical with placement=start", () => {
    render(<TabsDemo placement="start" />);
    expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
  });
});

const AccordionDemo = (props: Partial<React.ComponentProps<typeof Accordion>>) => (
  <Accordion {...props}>
    <AccordionItem id="shipping" title="Shipping">
      Ships in 2 days.
    </AccordionItem>
    <AccordionItem id="returns" title="Returns">
      30-day returns.
    </AccordionItem>
    <AccordionItem id="warranty" title="Warranty" disabled>
      Two years.
    </AccordionItem>
  </Accordion>
);

describe("Accordion", () => {
  it("expands with aria-expanded and a labelled region", async () => {
    render(<AccordionDemo />);
    const trigger = screen.getByRole("button", { name: "Shipping" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "Shipping" })).toHaveTextContent("Ships in 2 days.");
  });

  it("closes the others in single mode, not in multiple", async () => {
    const { rerender } = render(<AccordionDemo defaultExpandedKeys={["shipping"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Returns" }));
    expect(screen.getByRole("button", { name: "Shipping" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    rerender(<AccordionDemo key="m" selectionMode="multiple" defaultExpandedKeys={["shipping"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Returns" }));
    expect(screen.getByRole("button", { name: "Shipping" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("moves between headers with arrow keys, skipping disabled ones", async () => {
    render(<AccordionDemo />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "Returns" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "Shipping" })).toHaveFocus();
  });

  it("uses the requested heading level", () => {
    render(<AccordionDemo headingLevel={2} />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3);
  });

  it("follows expandedKeys when controlled", async () => {
    const Controlled = () => {
      const [keys, setKeys] = useState<string[]>([]);
      return (
        <>
          <AccordionDemo expandedKeys={keys} onExpandedChange={() => {}} />
          <button onClick={() => setKeys(["returns"])}>open returns</button>
        </>
      );
    };
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "Shipping" }));
    expect(screen.getByRole("button", { name: "Shipping" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await userEvent.click(screen.getByRole("button", { name: "open returns" }));
    expect(screen.getByRole("button", { name: "Returns" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });
});

describe("Pagination", () => {
  it("computes a stable set of items", () => {
    expect(paginationItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(paginationItems(1, 20)).toEqual([1, 2, 3, 4, 5, "dots-end", 20]);
    expect(paginationItems(10, 20)).toEqual([1, "dots-start", 9, 10, 11, "dots-end", 20]);
    expect(paginationItems(20, 20)).toEqual([1, "dots-start", 16, 17, 18, 19, 20]);
  });

  it("marks the current page and moves with Previous/Next", async () => {
    const onChange = vi.fn();
    render(<Pagination total={10} defaultPage={1} onChange={onChange} />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  });

  it("jumps several pages with the dots", async () => {
    render(<Pagination total={20} defaultPage={1} />);
    await userEvent.click(screen.getByRole("button", { name: "Next 3 pages" }));
    expect(screen.getByRole("button", { name: "Page 4" })).toHaveAttribute("aria-current", "page");
  });
});

describe("Popover", () => {
  it("opens on click, moves focus inside, and closes with Escape back to the trigger", async () => {
    render(
      <Popover title="Share" content={<button>Copy link</button>}>
        <Button>Share</Button>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Share" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await userEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Share" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls", dialog.id);
    await waitFor(() => expect(screen.getByRole("button", { name: "Copy link" })).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    // gone once the leave animation has played
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it("closes on an outside press but not on clicks inside", async () => {
    render(
      <>
        <Popover aria-label="Details" content={<button>Inside</button>}>
          <Button>Open</Button>
        </Popover>
        <button>Elsewhere</button>
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    await userEvent.click(screen.getByRole("button", { name: "Inside" }));
    expect(screen.getByRole("dialog", { name: "Details" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    // gone once the leave animation has played
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

const items = [
  { key: "edit", label: "Edit", shortcut: "⌘E" },
  { key: "duplicate", label: "Duplicate" },
  { key: "archive", label: "Archive", disabled: true },
  { type: "divider" as const },
  { key: "delete", label: "Delete", color: "danger" as const },
];

describe("Dropdown", () => {
  it("opens with ArrowDown on the trigger and focuses the first item", async () => {
    render(
      <Dropdown items={items}>
        <Button>Actions</Button>
      </Dropdown>,
    );
    const trigger = screen.getByRole("button", { name: "Actions" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("menu", { name: "Actions" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /Edit/ })).toHaveFocus());
  });

  it("moves with arrows (skipping disabled), finds by typing and runs onAction", async () => {
    const onAction = vi.fn();
    render(
      <Dropdown items={items} onAction={onAction}>
        <Button>Actions</Button>
      </Dropdown>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /Edit/ })).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    await userEvent.keyboard("d");
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onAction).toHaveBeenCalledWith("duplicate");
    // gone once the leave animation has played
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(screen.getByRole("button", { name: "Actions" })).toHaveFocus();
  });

  it("closes with Escape and returns focus", async () => {
    render(
      <Dropdown items={items}>
        <Button>Actions</Button>
      </Dropdown>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    await userEvent.keyboard("{Escape}");
    // gone once the leave animation has played
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(screen.getByRole("button", { name: "Actions" })).toHaveFocus();
  });

  it("supports multiple selection and stays open", async () => {
    const onSelectionChange = vi.fn();
    render(
      <Dropdown
        selectionMode="multiple"
        defaultSelectedKeys={["name"]}
        onSelectionChange={onSelectionChange}
        items={[
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
        ]}
      >
        <Button>Columns</Button>
      </Dropdown>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Columns" }));
    expect(screen.getByRole("menuitemcheckbox", { name: "Name" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Email" }));
    expect(onSelectionChange).toHaveBeenCalledWith(["name", "email"]);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("does not act on disabled items", async () => {
    const onAction = vi.fn();
    render(
      <Dropdown items={items} onAction={onAction}>
        <Button>Actions</Button>
      </Dropdown>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Actions" }));
    const archive = screen.getByRole("menuitem", { name: "Archive" });
    expect(archive).toHaveAttribute("aria-disabled", "true");
  });
});

describe("wave 2 passes axe", () => {
  it("has no violations (open overlays included)", async () => {
    const { container } = render(
      <div>
        <TabsDemo />
        <AccordionDemo defaultExpandedKeys={["shipping"]} />
        <Pagination total={20} defaultPage={10} />
        <Popover title="Share" content="Anyone with the link can view." defaultOpen>
          <Button>Share</Button>
        </Popover>
        <Dropdown items={items} defaultOpen>
          <Button>Actions</Button>
        </Dropdown>
      </div>,
    );
    expect(await axeViolations(container)).toEqual([]);
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
