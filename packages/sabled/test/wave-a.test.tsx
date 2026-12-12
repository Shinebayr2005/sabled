// Wave A (1.0): layout and typography components.
import React, { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { axeViolations } from "./axe";
import {
  Affix,
  AppShell,
  AspectRatio,
  Blockquote,
  Center,
  Code,
  CodeBlock,
  Container,
  Divider,
  Flex,
  Grid,
  GridItem,
  Heading,
  Kbd,
  Link,
  List,
  ListItem,
  Mark,
  ScrollArea,
  Space,
  Splitter,
  SplitterPanel,
  Stack,
  Text,
  VisuallyHidden,
} from "../src";

type AnyRef = React.Ref<never>;
export const waveACases: Array<[string, (ref: AnyRef) => React.ReactElement]> = [
  [
    "Stack",
    (ref) => (
      <Stack ref={ref}>
        <span>a</span>
        <span>b</span>
      </Stack>
    ),
  ],
  ["Flex", (ref) => <Flex ref={ref}>x</Flex>],
  [
    "Grid",
    (ref) => (
      <Grid ref={ref} cols={{ base: 1, md: 3 }}>
        <GridItem span={2}>a</GridItem>
      </Grid>
    ),
  ],
  ["GridItem", (ref) => <GridItem ref={ref}>a</GridItem>],
  ["Container", (ref) => <Container ref={ref}>x</Container>],
  ["Center", (ref) => <Center ref={ref}>x</Center>],
  ["Space", (ref) => <Space ref={ref}>x</Space>],
  ["AspectRatio", (ref) => <AspectRatio ref={ref}>x</AspectRatio>],
  [
    "ScrollArea",
    (ref) => (
      <ScrollArea ref={ref} aria-label="Log" maxHeight={100}>
        x
      </ScrollArea>
    ),
  ],
  [
    "Splitter",
    (ref) => (
      <Splitter ref={ref}>
        <SplitterPanel>a</SplitterPanel>
        <SplitterPanel>b</SplitterPanel>
      </Splitter>
    ),
  ],
  ["Affix", (ref) => <Affix ref={ref}>x</Affix>],
  [
    "AppShell",
    (ref) => (
      <AppShell ref={ref} header="H" sidebar={<a href="#a">Home</a>}>
        x
      </AppShell>
    ),
  ],
  ["Text", (ref) => <Text ref={ref}>x</Text>],
  ["Heading", (ref) => <Heading ref={ref}>x</Heading>],
  [
    "Link",
    (ref) => (
      <Link ref={ref} href="#x">
        x
      </Link>
    ),
  ],
  ["Kbd", (ref) => <Kbd ref={ref}>K</Kbd>],
  ["Code", (ref) => <Code ref={ref}>x</Code>],
  ["CodeBlock", (ref) => <CodeBlock ref={ref} code="a" language="ts" />],
  ["Blockquote", (ref) => <Blockquote ref={ref}>x</Blockquote>],
  ["Mark", (ref) => <Mark ref={ref}>x</Mark>],
  [
    "List",
    (ref) => (
      <List ref={ref}>
        <ListItem>a</ListItem>
      </List>
    ),
  ],
  ["ListItem", (ref) => <ListItem ref={ref}>a</ListItem>],
  ["VisuallyHidden", (ref) => <VisuallyHidden ref={ref}>x</VisuallyHidden>],
];

describe("Wave A: forwardRef and axe", () => {
  it.each(waveACases)("%s forwards its ref", (_n, make) => {
    const ref = createRef<HTMLElement>();
    const ui = make(ref as AnyRef);
    render(_n === "ListItem" ? <ul>{ui}</ul> : ui);
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });
  it.each(waveACases)("%s has no axe violations", async (_n, make) => {
    const ui = make(createRef<HTMLElement>() as AnyRef);
    render(_n === "ListItem" ? <ul>{ui}</ul> : ui);
    expect(await axeViolations(document.body)).toEqual([]);
  });
});

describe("layout", () => {
  it("Stack puts the divider between children only", () => {
    const { container } = render(
      <Stack divider={<Divider />}>
        <span>a</span>
        {null}
        <span>b</span>
        <span>c</span>
      </Stack>,
    );
    expect(container.querySelectorAll('[role="separator"]')).toHaveLength(2);
  });

  it("Stack and Flex resolve gap tokens and pixels", () => {
    render(
      <>
        <Stack data-testid="s" gap="lg" />
        <Flex data-testid="f" gap={12} justify="between" />
      </>,
    );
    expect(screen.getByTestId("s").style.gap).toBe("1.5rem");
    expect(screen.getByTestId("f").style.gap).toBe("12px");
    expect(screen.getByTestId("f").style.justifyContent).toBe("space-between");
  });

  it("Grid writes responsive column and span variables", () => {
    render(
      <Grid data-testid="g" cols={{ base: 1, md: 3 }}>
        <GridItem data-testid="i" span={{ base: "full", md: 2 }} offset={{ md: 1 }}>
          a
        </GridItem>
      </Grid>,
    );
    const g = screen.getByTestId("g");
    expect(g.style.getPropertyValue("--sb-cols-base")).toBe("1");
    expect(g.style.getPropertyValue("--sb-cols-md")).toBe("3");
    const i = screen.getByTestId("i");
    expect(i.style.getPropertyValue("--sb-span-base")).toBe("-1");
    expect(i.style.getPropertyValue("--sb-span-md")).toBe("span 2");
    expect(i.style.getPropertyValue("--sb-offset-md")).toBe("2");
  });

  it("GridItem going from full width to a span frees its start column", () => {
    render(<GridItem data-testid="j" span={{ base: "full", md: 4 }} />);
    const j = screen.getByTestId("j");
    expect(j.style.getPropertyValue("--sb-offset-base")).toBe("1");
    expect(j.style.getPropertyValue("--sb-offset-md")).toBe("auto");
  });

  it("Space shows the split between items", () => {
    render(
      <Space split="|">
        <span>a</span>
        <span>b</span>
      </Space>,
    );
    expect(screen.getAllByText("|")).toHaveLength(1);
  });

  it("ScrollArea is a named, focusable region", () => {
    render(<ScrollArea aria-label="Log">x</ScrollArea>);
    const region = screen.getByRole("region", { name: "Log" });
    expect(region).toHaveAttribute("tabindex", "0");
  });

  it("Splitter separators resize with the keyboard and respect limits", () => {
    const onSizesChange = vi.fn();
    render(
      <Splitter onSizesChange={onSizesChange}>
        <SplitterPanel defaultSize={30} min={20}>
          a
        </SplitterPanel>
        <SplitterPanel>b</SplitterPanel>
      </Splitter>,
    );
    const sep = screen.getByRole("separator");
    expect(sep).toHaveAttribute("aria-valuenow", "30");
    fireEvent.keyDown(sep, { key: "ArrowRight" });
    expect(onSizesChange).toHaveBeenLastCalledWith([31, 69]);
    fireEvent.keyDown(sep, { key: "Home" });
    expect(onSizesChange).toHaveBeenLastCalledWith([20, 80]);
    fireEvent.keyDown(sep, { key: "End" });
    expect(onSizesChange).toHaveBeenLastCalledWith([90, 10]);
  });

  it("AppShell renders More only for a fifth mobile destination", () => {
    const items = ["One", "Two", "Three", "Four", "Five"].map((key) => ({
      key,
      label: key,
      href: "#" + key,
    }));
    const { container, rerender } = render(<AppShell mobileNav={{ items: items.slice(0, 4) }} />);
    expect(container.querySelectorAll(".sb-shell-nav a")).toHaveLength(4);
    expect(container.querySelector(".sb-shell-nav button")).toBeNull();
    rerender(<AppShell mobileNav={{ items, moreLabel: "Бусад" }} />);
    expect(container.querySelector(".sb-shell-nav button")).toHaveTextContent("Бусад");
    expect(container.querySelector(".sb-shell-nav a[href='#Five']")).toBeInTheDocument();
  });
  it("AppShell closes the small-screen sidebar on Escape and backdrop click", () => {
    const onChange = vi.fn();
    const { container } = render(
      <AppShell sidebar="nav" sidebarOpen onSidebarOpenChange={onChange}>
        main
      </AppShell>,
    );
    expect(screen.getByRole("complementary", { name: "Sidebar" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("main");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onChange).toHaveBeenCalledWith(false);
    fireEvent.click(container.querySelector(".sb-app-shell-backdrop")!);
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});

describe("typography", () => {
  it("Heading renders its level and can look like another", () => {
    render(
      <Heading level={1} size={3}>
        Title
      </Heading>,
    );
    const h = screen.getByRole("heading", { level: 1 });
    expect(h.className).toContain("text-2xl");
  });

  it("Text copies its content", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<Text copyable>npm i sabled</Text>);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    });
    expect(writeText).toHaveBeenCalledWith("npm i sabled");
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("Text clamps lines", () => {
    render(<Text lineClamp={2}>long</Text>);
    expect(screen.getByText("long").style.webkitLineClamp).toBe("2");
  });

  it("Link: external opens a new tab and says so; disabled does not navigate", () => {
    const onClick = vi.fn();
    render(
      <>
        <Link href="https://x.dev" external>
          Docs
        </Link>
        <Link href="/a" disabled onClick={onClick}>
          Off
        </Link>
      </>,
    );
    const ext = screen.getByRole("link", { name: /Docs.*opens in a new tab/ });
    expect(ext).toHaveAttribute("target", "_blank");
    expect(ext).toHaveAttribute("rel", "noopener noreferrer");
    const off = screen.getByRole("link", { name: "Off" });
    expect(off).not.toHaveAttribute("href");
    expect(off).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(off);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("Kbd names symbol keys for screen readers", () => {
    render(<Kbd keys={["shift", "K"]} />);
    expect(screen.getByText("Shift")).toHaveClass("sr-only");
    expect(screen.getByText("K")).toBeInTheDocument();
  });

  it("CodeBlock numbers and highlights lines and copies the code", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    const { container } = render(
      <CodeBlock code={"a\nb\nc\n"} lineNumbers highlightLines={[2]} language="ts" />,
    );
    expect(container.querySelectorAll("[data-highlighted]")).toHaveLength(1);
    expect(screen.getByText("3")).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
    });
    expect(writeText).toHaveBeenCalledWith("a\nb\nc");
  });

  it("Blockquote shows the attribution", () => {
    render(<Blockquote cite="Ada">Quote</Blockquote>);
    expect(screen.getByText(/Ada/).tagName).toBe("FIGCAPTION");
  });

  it("List puts the shared icon on each item and hides the marker", () => {
    const { container } = render(
      <List icon={<i data-testid="ic" />}>
        <ListItem>a</ListItem>
        <ListItem>b</ListItem>
      </List>,
    );
    expect(screen.getAllByTestId("ic")).toHaveLength(2);
    expect(container.querySelector("ul")!.className).toContain("list-none");
  });

  it("List ordered renders ol with start", () => {
    const { container } = render(
      <List ordered start={3}>
        <ListItem>a</ListItem>
      </List>,
    );
    expect(container.querySelector("ol")).toHaveAttribute("start", "3");
  });

  it("Mark and VisuallyHidden render the right elements", () => {
    render(
      <>
        <Mark>hi</Mark>
        <VisuallyHidden>secret</VisuallyHidden>
      </>,
    );
    expect(screen.getByText("hi").tagName).toBe("MARK");
    expect(screen.getByText("secret")).toHaveClass("sr-only");
  });

  it("AspectRatio sets the ratio", () => {
    render(<AspectRatio data-testid="a" ratio={4 / 3} />);
    expect(screen.getByTestId("a").style.aspectRatio).toMatch(/^1\.333/);
  });

  it("Affix renders sticky content", () => {
    render(<Affix offsetTop={8}>bar</Affix>);
    expect(screen.getByText("bar").style.top).toBe("8px");
  });
});
