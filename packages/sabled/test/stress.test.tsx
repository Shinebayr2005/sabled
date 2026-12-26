/** Regressions the random props of stress-props.test.tsx found, one by one. */
import { StrictMode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import * as S from "../src";

const text = (ui: React.ReactElement) => render(ui).container.textContent;

describe("numbers that aren't numbers", () => {
  it.each([
    ["Rating", <S.Rating value={NaN} />, "0", "0 of 5"],
    ["AngleSlider", <S.AngleSlider value={NaN} />, "0", "0 degrees"],
    ["Slider", <S.Slider aria-label="s" value={NaN} min={10} />, "10", "10"],
    ["Meter", <S.Meter value={NaN} />, "0", "0%"],
    ["Progress", <S.Progress value={NaN} />, "0", undefined],
    ["CircularProgress", <S.CircularProgress value={NaN} />, "0", "0%"],
  ])("%s falls back to its start", (_, ui, now, said) => {
    const { container } = render(ui);
    const el = container.querySelector("[aria-valuenow]")!;
    expect(el).toHaveAttribute("aria-valuenow", now);
    if (said) expect(el).toHaveAttribute("aria-valuetext", said);
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("a step of 0 still lets the sliders move", () => {
    render(
      <>
        <S.Slider aria-label="a" step={0} defaultValue={5} />
        <S.AngleSlider aria-label="b" step={0} defaultValue={5} />
      </>,
    );
    for (const slider of screen.getAllByRole("slider")) {
      fireEvent.keyDown(slider, { key: "ArrowRight" });
      expect(slider).toHaveAttribute("aria-valuenow", "6");
    }
  });

  it("StatCard and Statistic leave out a trend that is NaN", () => {
    expect(text(<S.StatCard label="Sales" value={0} delta={NaN} />)).toBe("Sales0");
    expect(text(<S.Statistic label="Sales" value={NaN} trend={NaN} />)).toBe("Sales-");
  });

  it("Pagination shows one page, Stepper its first step", () => {
    render(<S.Pagination total={NaN} page={NaN} />);
    expect(screen.getByRole("button", { current: "page" })).toHaveTextContent("1");
    render(<S.Stepper steps={[{ title: "One", content: "first" }]} defaultActive={9} />);
    expect(screen.getByText("Step 1 of 1")).toBeInTheDocument();
  });

  it("NumberInput treats NaN as empty and as no limit", () => {
    render(<S.NumberInput label="n" value={NaN} min={NaN} max={NaN} precision={-1} />);
    const input = screen.getByRole("spinbutton");
    expect(input).toHaveValue("");
    expect(input).not.toHaveAttribute("aria-valuemin");
  });
});

describe("values Intl refuses", () => {
  it("shows the number without them", () => {
    expect(text(<S.NumberFormatter value={5} locale="en" currency="" />)).toBe("5");
    expect(text(<S.NumberFormatter value={5} locale="en" currency="US dollar" />)).toBe("5");
    expect(text(<S.NumberFormatter value={5} locale="mn" currency="???" />)).toBe("5");
    expect(text(<S.NumberFormatter value={1.5} locale="en" decimals={-1} />)).toBe("2");
    expect(text(<S.NumberFormatter value={1} locale="en" decimals={NaN} />)).toBe("1");
    expect(text(<S.Statistic value={1} locale="en" precision={500} />)).toBe(`1.${"0".repeat(20)}`);
  });
});

describe("lists that got shorter", () => {
  it("SortableList drops an item that was held", () => {
    const list = (items: string[]) => (
      <S.SortableList items={items} getKey={(x) => x} onReorder={vi.fn()}>
        {(x, s) => <S.DragHandle {...s.handleProps}>{x}</S.DragHandle>}
      </S.SortableList>
    );
    const { rerender } = render(list(["a", "b"]));
    fireEvent.keyDown(screen.getByRole("button", { name: "Move b" }), { key: " " });
    rerender(list([]));
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("Lightbox stays on the last picture", () => {
    const go = vi.fn();
    render(
      <S.Lightbox
        open
        onOpenChange={vi.fn()}
        images={[{ src: "/a.png", alt: "a" }]}
        index={7}
        onIndexChange={go}
      />,
    );
    expect(screen.getByRole("img")).toHaveAttribute("src", "/a.png");
  });

  it("Splitter gives a panel without a size an even share", () => {
    const { rerender } = render(
      <S.Splitter>
        <S.SplitterPanel>a</S.SplitterPanel>
      </S.Splitter>,
    );
    rerender(
      <S.Splitter>
        <S.SplitterPanel>a</S.SplitterPanel>
        <S.SplitterPanel>b</S.SplitterPanel>
      </S.Splitter>,
    );
    expect(screen.getByText("b")).toHaveStyle({ flexGrow: "50" });
    expect(screen.getByRole("separator")).toHaveAttribute("aria-valuenow", "50");
  });
});

describe("other props that broke the page", () => {
  it("a minute step of 0 lists every minute", () => {
    render(<S.TimePicker label="t" minuteStep={0} open />);
    expect(screen.getByRole("listbox", { name: "Minutes" }).children).toHaveLength(60);
  });

  it("SegmentedControl with every option off ignores the arrows", () => {
    const pick = vi.fn();
    const view = render(
      <S.SegmentedControl aria-label="s" options={["a", "b"]} disabled onValueChange={pick} />,
    );
    fireEvent.keyDown(view.getByRole("radiogroup"), { key: "ArrowRight" });
    expect(pick).not.toHaveBeenCalled();
  });

  it("Home and End do nothing when every time is off", () => {
    const pick = vi.fn();
    render(<S.TimePicker label="t" open onValueChange={pick} minTime="23:00" maxTime="01:00" />);
    const hours = screen.getByRole("listbox", { name: "Hours" });
    fireEvent.keyDown(hours, { key: "Home" });
    fireEvent.keyDown(hours, { key: "End" });
    expect(pick).not.toHaveBeenCalled();
  });

  it("QRCode lowers its correction for long text and never throws", () => {
    const { container, rerender } = render(<S.QRCode value={"a".repeat(2900)} level="H" />);
    expect(container.querySelector("path")!.getAttribute("d")).not.toBe("");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    rerender(<S.QRCode value={"a".repeat(3000)} aria-label="too long" />);
    expect(screen.getByRole("img", { name: "too long" })).toBeInTheDocument();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("Table shows a caption of 0 as a caption", () => {
    const { container } = render(<S.Table columns={[]} data={[]} caption={0} />);
    expect(container.querySelector("caption")).toHaveTextContent("0");
  });

  it("an icon button can be full width", () => {
    render(<S.Button iconOnly fullWidth aria-label="add" />);
    expect(screen.getByRole("button")).toHaveClass("w-full", "h-10");
  });

  it("Grid and Flex write one gap, so React has no conflict to warn about", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<S.Grid gap="md" rowGap="xs" />);
    expect(renderToStaticMarkup(<S.Grid gap="md" rowGap="xs" />)).toContain("gap:0.25rem 1rem");
    rerender(<S.Grid gap="md" />);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("leaving the page takes DrawerForm's question along", async () => {
    const { unmount } = render(
      <StrictMode>
        <S.DrawerForm open title="Edit" onOpenChange={vi.fn()} onSave={vi.fn()}>
          <S.Input name="a" label="A" />
        </S.DrawerForm>
      </StrictMode>,
    );
    fireEvent.change(screen.getByLabelText("A"), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(await screen.findByText("Discard changes?")).toBeInTheDocument();
    unmount();
    expect(screen.queryByText("Discard changes?")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  it.each([
    ["Select", S.Select],
    ["Combobox", S.Combobox],
  ] as const)(
    "%s draws a long list in parts and still reaches its end",
    (_, Field) => {
      const options = Array.from({ length: 2_000 }, (__, i) => ({
        value: `${i}`,
        label: `Row ${i}`,
      }));
      render(<Field label="s" options={options} />);
      const field = screen.getByRole("combobox");
      fireEvent.focus(field);
      fireEvent.click(field);
      const rows = () => document.querySelectorAll("[role=option]");
      expect(rows()).toHaveLength(100);
      expect(rows()[4]).toHaveAttribute("aria-setsize", "2000");
      expect(rows()[4]).toHaveAttribute("aria-posinset", "5");
      fireEvent.scroll(rows()[0].parentElement!);
      expect(rows().length).toBeGreaterThan(100);
      for (
        let i = 0;
        i < 3 &&
        !document
          .getElementById(field.getAttribute("aria-activedescendant") ?? "")
          ?.textContent?.includes("1999");
        i++
      )
        fireEvent.keyDown(field, { key: "ArrowUp" });
      expect(
        document.getElementById(field.getAttribute("aria-activedescendant")!),
      ).toHaveTextContent("Row 1999");
    },
    30_000,
  );
});
