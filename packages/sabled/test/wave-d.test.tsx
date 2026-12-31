// Wave D (1.0): feedback, overlay and utility.
import React, { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { axeViolations } from "./axe";
import { waveD, waveDNoRef } from "./wave-d-cases";
import {
  AlertDialog,
  Banner,
  CircularProgress,
  ClickOutside,
  Collapse,
  ErrorBoundary,
  Highlight,
  highlightParts,
  LoadingOverlay,
  Meter,
  NumberFormatter,
  Pill,
  Popconfirm,
  Portal,
  Result,
  RelativeTime,
  formatRelative,
  Spoiler,
  ThemeToggle,
  Toolbar,
  Truncate,
  Button,
  VirtualList,
  InfiniteScroll,
  SortableList,
  DragHandle,
  Sparkline,
  BarList,
  DonutChart,
  StatCard,
} from "../src";

describe("Wave D: forwardRef and axe", () => {
  it.each(Object.entries(waveD))("%s forwards its ref", (_n, make) => {
    const ref = createRef<Element>();
    render(make({ ref }));
    expect(ref.current).toBeInstanceOf(Element);
  });
  it.each(Object.entries({ ...waveD, ...waveDNoRef }))(
    "%s has no axe violations",
    async (_n, make) => {
      render(make({}));
      expect(await axeViolations(document.body)).toEqual([]);
    },
  );
});

describe("Banner", () => {
  it("is a named region with a dismiss button", () => {
    const onClose = vi.fn();
    render(
      <Banner title="Maintenance" onClose={onClose}>
        Tonight
      </Banner>,
    );
    expect(screen.getByRole("region", { name: "Maintenance" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe("Result", () => {
  it("fills in text for status codes", () => {
    render(<Result status="404" />);
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});

describe("Popconfirm", () => {
  it("asks, then confirms and closes", async () => {
    const onConfirm = vi.fn();
    render(
      <Popconfirm title="Delete row?" onConfirm={onConfirm}>
        <Button>Delete</Button>
      </Popconfirm>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("dialog", { name: "Delete row?" })).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "OK" })));
    expect(onConfirm).toHaveBeenCalled();
  });
  it("stays open while a rejected promise is retried", async () => {
    render(
      <Popconfirm title="Save?" onConfirm={() => Promise.reject(new Error("no"))}>
        <Button>Save</Button>
      </Popconfirm>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "OK" })));
    expect(screen.getByRole("dialog", { name: "Save?" })).toBeInTheDocument();
  });
});

describe("AlertDialog", () => {
  it("renders a dialog while open", () => {
    render(<AlertDialog open onOpenChange={() => {}} title="Leave page?" />);
    expect(screen.getByText("Leave page?")).toBeInTheDocument();
  });
});

describe("LoadingOverlay", () => {
  it("announces loading and unmounts when hidden", () => {
    vi.useFakeTimers();
    const { rerender } = render(<LoadingOverlay visible label="Saving" />);
    expect(screen.getByRole("status", { name: "Saving" })).toBeInTheDocument();
    rerender(<LoadingOverlay visible={false} label="Saving" />);
    act(() => vi.advanceTimersByTime(300));
    expect(screen.queryByRole("status")).toBeNull();
    vi.useRealTimers();
  });
});

describe("CircularProgress and Meter", () => {
  it("exposes progressbar values", () => {
    render(<CircularProgress value={25} aria-label="Upload" />);
    const bar = screen.getByRole("progressbar", { name: "Upload" });
    expect(bar).toHaveAttribute("aria-valuenow", "25");
    expect(bar).toHaveAttribute("aria-valuetext", "25%");
  });
  it("leaves the value out when indeterminate", () => {
    render(<CircularProgress indeterminate aria-label="Busy" />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
  });
  it("meter is labelled and coloured by zone", () => {
    render(<Meter label="Disk" value={95} high={80} optimum="low" />);
    const m = screen.getByRole("meter", { name: "Disk" });
    expect(m).toHaveAttribute("aria-valuenow", "95");
    expect(m.firstElementChild).toHaveClass("bg-danger");
  });
});

describe("Collapse", () => {
  it("hides closed content from the tab order", () => {
    const { container, rerender } = render(
      <Collapse open={false}>
        <button>Inside</button>
      </Collapse>,
    );
    expect((container.firstElementChild as HTMLElement).style.visibility).toBe("hidden");
    rerender(
      <Collapse open>
        <button>Inside</button>
      </Collapse>,
    );
    expect((container.firstElementChild as HTMLElement).style.visibility).toBe("");
  });
  it("unmounts closed content when keepMounted is false", () => {
    render(
      <Collapse open={false} keepMounted={false} duration={0}>
        <span>Gone</span>
      </Collapse>,
    );
    expect(screen.queryByText("Gone")).toBeNull();
  });
});

describe("Portal and ClickOutside", () => {
  it("portals into a target", () => {
    const target = document.createElement("div");
    target.id = "dest";
    document.body.append(target);
    render(
      <Portal target="#dest">
        <span>Moved</span>
      </Portal>,
    );
    expect(target).toContainElement(screen.getByText("Moved"));
    target.remove();
  });
  it("reports outside presses and Escape", () => {
    const onDismiss = vi.fn();
    render(
      <>
        <ClickOutside onDismiss={onDismiss}>
          <span>Inside</span>
        </ClickOutside>
        <span>Outside</span>
      </>,
    );
    fireEvent.pointerDown(screen.getByText("Inside"));
    expect(onDismiss).not.toHaveBeenCalled();
    fireEvent.pointerDown(screen.getByText("Outside"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onDismiss.mock.calls.map((c) => c[0])).toEqual(["outside", "escape"]);
  });
});

describe("ThemeToggle", () => {
  it("toggles the dark class and remembers it", () => {
    localStorage.clear();
    render(<ThemeToggle viewTransition={false} storageKey="t" />);
    const b = screen.getByRole("button", { name: "Switch to dark mode" });
    fireEvent.click(b);
    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("t")).toBe("dark");
    expect(b).toHaveAccessibleName("Switch to light mode");
    fireEvent.click(b);
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("turns off the cross-fade only for its own switch, not the app's view transitions", async () => {
    const root = document.documentElement;
    let finish!: () => void;
    const finished = new Promise<void>((r) => (finish = r));
    const doc = document as unknown as { startViewTransition?: unknown };
    doc.startViewTransition = (cb: () => void) => {
      cb();
      return { ready: Promise.resolve(), finished };
    };
    root.animate = vi.fn() as unknown as typeof root.animate;
    try {
      render(<ThemeToggle storageKey={false} />);
      fireEvent.click(screen.getByRole("button"));
      expect(root.dataset.sbThemeSwitch).toBe("");
      await act(async () => finish());
      expect(root.dataset.sbThemeSwitch).toBeUndefined();
    } finally {
      delete doc.startViewTransition;
      root.classList.remove("dark");
    }
  });
});

describe("Highlight and Truncate", () => {
  it("marks every match, accent-insensitive", () => {
    expect(highlightParts("Café cafe", "cafe").filter((p) => p.match).length).toBe(2);
    render(<Highlight highlight="on">Monday is on</Highlight>);
    expect(document.querySelectorAll("mark")).toHaveLength(2);
  });
  it("keeps the end of the text in middle mode", () => {
    render(
      <Truncate position="middle" endChars={4}>
        {"abcdefghij.pdf"}
      </Truncate>,
    );
    expect(screen.getByText(".pdf")).toBeInTheDocument();
    expect(screen.getByTitle("abcdefghij.pdf")).toBeInTheDocument();
  });
});

describe("Spoiler", () => {
  it("shows the button only when content overflows", () => {
    const desc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollHeight");
    Object.defineProperty(HTMLElement.prototype, "scrollHeight", {
      configurable: true,
      get: () => 500,
    });
    render(
      <Spoiler maxHeight={100}>
        <p>Long</p>
      </Spoiler>,
    );
    const b = screen.getByRole("button", { name: "Show more" });
    expect(b).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(b);
    expect(screen.getByRole("button", { name: "Show less" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    if (desc) Object.defineProperty(HTMLElement.prototype, "scrollHeight", desc);
  });
});

describe("ErrorBoundary", () => {
  it("shows the fallback and resets", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    let boom = true;
    const Bomb = () => {
      if (boom) throw new Error("kaboom");
      return <span>Recovered</span>;
    };
    const onError = vi.fn();
    render(
      <ErrorBoundary onError={onError}>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("kaboom");
    expect(onError).toHaveBeenCalled();
    boom = false;
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("Recovered")).toBeInTheDocument();
    spy.mockRestore();
  });
});

describe("Toolbar", () => {
  it("is one tab stop with arrow-key movement", () => {
    render(
      <Toolbar aria-label="Format">
        <button>Bold</button>
        <button>Italic</button>
        <button>Link</button>
      </Toolbar>,
    );
    const [b, i, l] = screen.getAllByRole("button");
    expect(b).toHaveAttribute("tabindex", "0");
    expect(i).toHaveAttribute("tabindex", "-1");
    b.focus();
    fireEvent.keyDown(b, { key: "ArrowRight" });
    expect(i).toHaveFocus();
    expect(i).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(i, { key: "End" });
    expect(l).toHaveFocus();
    fireEvent.keyDown(l, { key: "ArrowRight" });
    expect(b).toHaveFocus();
  });
});

describe("Pill, NumberFormatter, RelativeTime", () => {
  it("pill remove button is named", () => {
    const onRemove = vi.fn();
    render(<Pill onRemove={onRemove}>React</Pill>);
    fireEvent.click(screen.getByRole("button", { name: "Remove React" }));
    expect(onRemove).toHaveBeenCalled();
  });
  it("formats numbers", () => {
    render(
      <>
        <NumberFormatter value={1234567} notation="compact" locale="en-US" />
        <NumberFormatter value={0.256} percent decimals={1} locale="en-US" />
        <NumberFormatter value={null} />
      </>,
    );
    expect(screen.getByText("1.2M")).toBeInTheDocument();
    expect(screen.getByText("25.6%")).toBeInTheDocument();
    expect(screen.getByText("-")).toBeInTheDocument();
  });
  it("formats relative times", () => {
    const now = Date.UTC(2026, 0, 10);
    expect(formatRelative(new Date(now - 3 * 60_000), now, { locale: "en" })).toBe("3 minutes ago");
    expect(formatRelative(new Date(now + 86400_000), now, { locale: "en" })).toBe("tomorrow");
    expect(formatRelative(new Date(now - 10_000), now, { locale: "en" })).toBe("now");
    render(<RelativeTime date={new Date(Date.now() - 2 * 3600_000)} locale="en" />);
    expect(screen.getByText("2 hours ago").tagName).toBe("TIME");
  });
});

describe("message stack", () => {
  it("tucks older messages behind the newest and fans out on hover", async () => {
    const { layoutStack, setStack } = await import("../src/components/message/stack");
    const c = document.createElement("div");
    c.style.flexDirection = "column-reverse";
    for (let i = 1; i <= 4; i++) {
      const m = document.createElement("div");
      m.id = `message-${i}`;
      m.style.pointerEvents = "auto";
      c.append(m);
    }
    document.body.append(c);
    setStack(c, true);
    layoutStack(c);
    const byId = (i: number) => c.querySelector<HTMLElement>(`#message-${i}`)!;
    expect(byId(4).style.scale).toBe("");
    expect(byId(3).style.scale).toBe("0.95");
    expect(byId(1).style.visibility).toBe("hidden");
    expect(byId(1).style.pointerEvents).toBe("none");
    expect(c.style.display).toBe("grid");
    expect(byId(3).style.gridArea).toBe("1 / 1");
    byId(4).dispatchEvent(new Event("pointerover", { bubbles: true }));
    expect(c.dataset.expanded).toBe("true");
    expect(byId(3).style.scale).toBe("");
    expect(byId(1).style.pointerEvents).toBe("auto");
    vi.useFakeTimers();
    byId(4).dispatchEvent(new Event("pointerout", { bubbles: true }));
    expect(c.dataset.expanded).toBe("true"); // waits a beat for the gap
    vi.advanceTimersByTime(200);
    vi.useRealTimers();
    expect(c.dataset.expanded).toBe("false");
    expect(byId(2).style.scale).toBe("0.9");
    c.remove();
  });
});

describe("VirtualList", () => {
  it("renders only a window of rows and forwards a handle", () => {
    const ref = React.createRef<import("../src").VirtualListHandle>();
    render(
      <VirtualList ref={ref} count={10000} itemHeight={20} height={200} aria-label="Rows">
        {(i) => <span>Row {i}</span>}
      </VirtualList>,
    );
    const list = screen.getByRole("list", { name: "Rows" });
    const rows = screen.getAllByRole("listitem");
    expect(rows.length).toBeLessThan(40);
    expect(rows[0]).toHaveAttribute("aria-setsize", "10000");
    act(() => ref.current!.scrollToIndex(5000));
    expect(list.scrollTop).toBe(100000);
    fireEvent.scroll(list);
    expect(screen.getByText("Row 5000")).toBeInTheDocument();
  });
});

describe("InfiniteScroll", () => {
  it("loads with the fallback button and shows the end", async () => {
    const onLoadMore = vi.fn(() => Promise.resolve());
    const { rerender } = render(
      <InfiniteScroll hasMore onLoadMore={onLoadMore} endMessage="That's all">
        <p>Row</p>
      </InfiniteScroll>,
    );
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Load more" })));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    rerender(
      <InfiniteScroll hasMore={false} onLoadMore={onLoadMore} endMessage="That's all">
        <p>Row</p>
      </InfiniteScroll>,
    );
    expect(screen.getByText("That's all")).toBeInTheDocument();
  });
  it("shows an error and retries", async () => {
    render(
      <InfiniteScroll hasMore onLoadMore={() => Promise.reject(new Error("x"))}>
        <p>Row</p>
      </InfiniteScroll>,
    );
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Load more" })));
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load more.");
  });
});

describe("SortableList", () => {
  it("reorders with the keyboard and announces it", () => {
    const onReorder = vi.fn();
    render(
      <SortableList items={["Apple", "Banana", "Cherry"]} getKey={(x) => x} onReorder={onReorder}>
        {(x, s) => (
          <div>
            <DragHandle {...s.handleProps} /> {x}
          </div>
        )}
      </SortableList>,
    );
    const h = screen.getByRole("button", { name: "Move Apple" });
    fireEvent.keyDown(h, { key: " " });
    expect(h).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(screen.getByRole("button", { name: "Move Apple" }), { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Move Apple" }), { key: "ArrowDown" });
    expect(screen.getByRole("status")).toHaveTextContent("Apple, position 3 of 3.");
    fireEvent.keyDown(screen.getByRole("button", { name: "Move Apple" }), { key: " " });
    expect(onReorder).toHaveBeenCalledWith(["Banana", "Cherry", "Apple"]);
  });
  it("Escape cancels", () => {
    const onReorder = vi.fn();
    render(
      <SortableList items={["A", "B"]} getKey={(x) => x} onReorder={onReorder}>
        {(x, s) => <span {...s.handleProps}>{x}</span>}
      </SortableList>,
    );
    const h = screen.getByRole("button", { name: "Move A" });
    fireEvent.keyDown(h, { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Move A" }), { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Move A" }), { key: "Escape" });
    expect(onReorder).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Move cancelled");
  });
});

describe("charts", () => {
  it("sparkline summarises the data", () => {
    render(<Sparkline data={[3, 9, 1, 5]} aria-label="Visits" />);
    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Visits. 4 values from 3 to 5, low 1, high 9.",
    );
  });
  it("bar list sorts and links", () => {
    render(
      <BarList
        data={[
          { name: "B", value: 2 },
          { name: "A", value: 9, href: "#a" },
        ]}
      />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("A9");
    expect(screen.getByRole("link")).toHaveTextContent("A");
  });
  it("donut has a data table and a total", () => {
    render(
      <DonutChart
        aria-label="Budget"
        data={[
          { name: "Rent", value: 60 },
          { name: "Food", value: 40 },
        ]}
      />,
    );
    const table = screen.getByRole("table", { name: "Budget" });
    expect(table).toHaveTextContent("Rent6060%");
    expect(screen.getByText("100")).toBeInTheDocument();
  });
  it("stat card says which way the delta goes", () => {
    render(<StatCard label="Errors" value="12" delta={-4} invertDelta />);
    expect(screen.getByText("Down")).toHaveClass("sr-only");
    expect(screen.getByText("Down").parentElement).toHaveClass("bg-success/15");
  });
});

describe("Wave D input and onboarding", () => {
  const file = (name: string, type: string, size = 10) =>
    new File([new Uint8Array(size)], name, { type });

  it("sortFiles splits by type, size and count", async () => {
    const { sortFiles } = await import("../src");
    const r = sortFiles(
      [
        file("a.png", "image/png"),
        file("b.pdf", "application/pdf"),
        file("c.jpg", "image/jpeg", 5000),
        file("d.gif", "image/gif"),
      ],
      { accept: "image/*", maxSize: 1000, maxFiles: 1 },
    );
    expect(r.ok.map((f) => f.name)).toEqual(["a.png"]);
    expect(r.bad.map((b) => b.reason)).toEqual(["type", "size", "count"]);
  });

  it("Dropzone takes dropped files and announces the result", async () => {
    const { Dropzone } = await import("../src");
    const onDrop = vi.fn();
    const onReject = vi.fn();
    render(<Dropzone onDrop={onDrop} onReject={onReject} accept=".png" />);
    const zone = screen.getByRole("button");
    fireEvent.drop(zone, {
      dataTransfer: {
        files: [file("a.png", "image/png"), file("b.txt", "text/plain")],
        types: ["Files"],
      },
    });
    expect(onDrop).toHaveBeenCalledWith([expect.objectContaining({ name: "a.png" })]);
    expect(onReject.mock.calls[0][0][0].reason).toBe("type");
    expect(screen.getByRole("status")).toHaveTextContent("1 file added, 1 rejected.");
  });

  it("FileButton opens the picker from its child and resets the value", async () => {
    const { FileButton } = await import("../src");
    const onChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    render(
      <FileButton ref={ref} onChange={onChange} accept="image/*">
        <Button>Pick</Button>
      </FileButton>,
    );
    const click = vi.spyOn(ref.current!, "click");
    fireEvent.click(screen.getByRole("button", { name: "Pick" }));
    expect(click).toHaveBeenCalled();
    fireEvent.change(ref.current!, { target: { files: [file("x.png", "image/png")] } });
    expect(onChange).toHaveBeenCalledWith([expect.objectContaining({ name: "x.png" })]);
  });

  it("Stepper validates before moving and finishes", async () => {
    const { Stepper } = await import("../src");
    const onFinish = vi.fn();
    let ok = false;
    render(
      <Stepper
        validate={() => ok}
        onFinish={onFinish}
        completed={<p>All set</p>}
        steps={[
          { title: "One", content: <p>First panel</p> },
          { title: "Two", content: <p>Second panel</p> },
        ]}
      />,
    );
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Next" })));
    expect(screen.getByText("First panel")).toBeInTheDocument();
    ok = true;
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Next" })));
    expect(screen.getByText("Second panel")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("group")).toHaveFocus());
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Finish" })));
    expect(onFinish).toHaveBeenCalled();
    expect(screen.getByText("All set")).toBeInTheDocument();
  });

  it("Sheet is a modal dialog that closes with Escape", async () => {
    const { Sheet } = await import("../src");
    const onOpenChange = vi.fn();
    render(
      <Sheet open onOpenChange={onOpenChange} title="Filters" description="Narrow it down">
        <button>Apply</button>
      </Sheet>,
    );
    const d = screen.getByRole("dialog", { name: "Filters" });
    expect(d).toHaveAttribute("aria-modal", "true");
    expect(d).toHaveAccessibleDescription("Narrow it down");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("Tour shows a step card and moves through steps", async () => {
    const { Tour } = await import("../src");
    const onFinish = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <Tour
        open
        onOpenChange={onOpenChange}
        onFinish={onFinish}
        steps={[{ title: "Welcome" }, { title: "Search", description: "Find anything" }]}
      />,
    );
    expect(screen.getByRole("dialog", { name: "Welcome" })).toBeInTheDocument();
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("dialog", { name: "Search" })).toHaveAccessibleDescription(
      "Find anything",
    );
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onFinish).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("SignaturePad offers typing and keeps undo/clear disabled while empty", async () => {
    const { SignaturePad } = await import("../src");
    const onChange = vi.fn();
    render(<SignaturePad onChange={onChange} />);
    expect(screen.getByRole("img", { name: "Signature, empty" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Type instead" }));
    fireEvent.change(screen.getByLabelText("Type your full name"), {
      target: { value: "Ana Bold" },
    });
    expect(screen.getByRole("img", { name: "Signature, signed" })).toBeInTheDocument();
    expect(onChange).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("Empty presets draw a picture", async () => {
    const { Empty } = await import("../src");
    const { container } = render(<Empty preset="search" title="No results" />);
    expect(container.querySelector("svg[aria-hidden]")).toBeInTheDocument();
  });
});
