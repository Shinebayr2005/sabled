import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Progress, Rating, Slider } from "../src";

/** Every element is a 100 × 100 box at the origin; a value is then a coordinate. */
const box = () =>
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
    left: 0,
    top: 0,
    right: 100,
    bottom: 100,
    width: 100,
    height: 100,
  } as DOMRect);
afterEach(() => vi.restoreAllMocks());

const thumb = () => screen.getByRole("slider");
const rail = () => screen.getAllByRole("slider")[0].parentElement!.parentElement!;
const filler = () => rail().firstElementChild!.firstElementChild as HTMLElement;
const press = (clientX: number, clientY = 0) =>
  fireEvent.pointerDown(rail(), { button: 0, clientX, clientY });
const move = (clientX: number, clientY = 0) => fireEvent.pointerMove(window, { clientX, clientY });
const key = (name: string) => fireEvent.keyDown(thumb(), { key: name });
const now = () => screen.getAllByRole("slider").map((t) => Number(t.getAttribute("aria-valuenow")));

describe("Slider", () => {
  it("goes back to the value a drag started from", () => {
    box();
    const change = vi.fn();
    const end = vi.fn();
    render(<Slider aria-label="V" defaultValue={40} onChange={change} onChangeEnd={end} />);
    press(40);
    move(60);
    move(60);
    move(40);
    expect(now()).toEqual([40]);
    fireEvent.pointerUp(window);
    expect(change.mock.calls).toEqual([[60], [40]]);
    expect(end.mock.calls).toEqual([[40]]);
  });

  it("two thumbs that met part in the direction of the drag, and the focus follows", () => {
    box();
    render(<Slider defaultValue={[50, 50]} />);
    press(50);
    move(70);
    expect(now()).toEqual([50, 70]);
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveFocus();
    move(20);
    expect(now()).toEqual([20, 50]);
    expect(screen.getByRole("slider", { name: "Minimum" })).toHaveFocus();
  });

  it("lets go when it is removed during a drag", () => {
    box();
    const end = vi.fn();
    const { unmount } = render(<Slider aria-label="V" onChangeEnd={end} />);
    press(10);
    unmount();
    move(50);
    fireEvent.pointerUp(window);
    expect(end).not.toHaveBeenCalled();
  });

  it("keeps the fraction of min and of tiny steps", () => {
    const { unmount } = render(<Slider aria-label="V" min={0.5} max={9.5} defaultValue={0.5} />);
    key("ArrowRight");
    expect(now()).toEqual([1.5]);
    expect(thumb()).toHaveAttribute("aria-valuetext", "1.5");
    unmount();
    render(<Slider aria-label="V" max={1e-6} step={1e-7} />);
    key("ArrowRight");
    expect(now()).toEqual([1e-7]);
  });

  it("stands up: the bottom is the smallest value", () => {
    box();
    render(<Slider aria-label="V" orientation="vertical" defaultValue={30} />);
    expect(thumb()).toHaveAttribute("aria-orientation", "vertical");
    expect(thumb().style.bottom).toBe("30%");
    expect(filler().style.height).toBe("30%");
    press(0, 20);
    expect(now()).toEqual([80]);
    key("ArrowUp");
    expect(now()).toEqual([81]);
    key("ArrowDown");
    expect(now()).toEqual([80]);
  });

  it("reverse turns the track and the arrows along it around", () => {
    box();
    const { unmount } = render(<Slider aria-label="V" reverse defaultValue={30} />);
    press(20);
    expect(now()).toEqual([80]);
    key("ArrowLeft");
    expect(now()).toEqual([81]);
    key("ArrowDown");
    expect(now()).toEqual([80]);
    unmount();
    render(<Slider aria-label="V" reverse orientation="vertical" defaultValue={30} />);
    expect(thumb().style.top).toBe("30%");
    press(0, 20);
    expect(now()).toEqual([20]);
    key("ArrowDown");
    expect(now()).toEqual([21]);
    key("ArrowRight");
    expect(now()).toEqual([22]);
  });

  it("fills from startPoint, everything else, or nothing", () => {
    const at = { min: -50, max: 50, "aria-label": "V" };
    const { rerender } = render(<Slider {...at} startPoint={0} value={-20} />);
    expect(filler().style.insetInlineStart).toBe("30%");
    expect(filler().style.width).toBe("20%");
    rerender(<Slider {...at} startPoint={0} value={20} />);
    expect(filler().style.insetInlineStart).toBe("50%");
    rerender(<Slider {...at} value={20} track="inverted" />);
    expect(filler().style.insetInlineStart).toBe("70%");
    expect(filler().style.width).toBe("30%");
    rerender(<Slider {...at} value={[-20, 20]} track="inverted" />);
    expect(rail().querySelectorAll(".bg-primary")).toHaveLength(2);
    rerender(<Slider {...at} value={20} track={false} />);
    expect(filler()).toBe(thumb());
  });

  it("restrictToMarks picks only marks, with the pointer and the keyboard", () => {
    box();
    const marks = [{ value: 80 }, { value: 0 }, { value: 12.5 }, { value: 300 }];
    render(<Slider aria-label="V" restrictToMarks marks={marks} />);
    press(30);
    expect(now()).toEqual([12.5]);
    fireEvent.pointerUp(window);
    key("ArrowRight");
    expect(now()).toEqual([80]);
    key("ArrowRight");
    expect(now()).toEqual([80]);
    key("PageDown");
    expect(now()).toEqual([12.5]);
    key("Home");
    expect(now()).toEqual([0]);
    key("End");
    expect(now()).toEqual([80]);
  });
});

const symbols = () => [...thumb().querySelectorAll<HTMLElement>(":scope > span")];
const widths = () => symbols().map((s) => (s.lastElementChild as HTMLElement).style.width);

describe("Rating", () => {
  it("fills symbols by fractions, with the pointer and the keyboard", () => {
    box();
    const change = vi.fn();
    render(<Rating fractions={4} defaultValue={2.3} onValueChange={change} />);
    key("ArrowRight");
    expect(change).toHaveBeenLastCalledWith(2.5);
    key("ArrowLeft");
    expect(change).toHaveBeenLastCalledWith(2.25);
    fireEvent.click(symbols()[3], { clientX: 60 });
    expect(change).toHaveBeenLastCalledWith(3.75);
    fireEvent.click(symbols()[0], { clientX: 0 }); // the very edge is the first part, not zero
    expect(change).toHaveBeenLastCalledWith(0.25);
  });

  it("reads thirds without a long tail", () => {
    render(<Rating fractions={3} defaultValue={1} />);
    key("ArrowRight");
    expect(thumb()).toHaveAttribute("aria-valuetext", "1.33 of 5");
    key("ArrowRight");
    key("ArrowRight");
    expect(now()).toEqual([2]);
  });

  it("reports the value under the pointer once, and null when it leaves", () => {
    const hover = vi.fn();
    render(<Rating onHoverChange={hover} />);
    fireEvent.mouseEnter(symbols()[2]);
    fireEvent.mouseEnter(symbols()[2]);
    fireEvent.mouseLeave(thumb());
    expect(hover.mock.calls).toEqual([[3], [null]]);
  });

  it("highlights only the picked symbol, each with its own icon", () => {
    render(
      <Rating
        defaultValue={2}
        count={3}
        highlightSelectedOnly
        icon={(v) => <i>{"full" + v}</i>}
        emptyIcon={(v) => <i>{"empty" + v}</i>}
      />,
    );
    expect(widths()).toEqual(["0%", "100%", "0%"]);
    expect(symbols()[1]).toHaveTextContent("empty2full2");
  });
});

const bar = () => screen.getByRole("progressbar");

describe("Progress", () => {
  it("writes the value with formatOptions", () => {
    const { rerender } = render(
      <Progress
        value={750}
        maxValue={1000}
        showValueLabel
        formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />,
    );
    expect(bar()).toHaveTextContent(/750/);
    expect(bar()).toHaveAttribute("aria-valuetext", expect.stringContaining("750"));
    rerender(
      <Progress
        value={1}
        maxValue={8}
        showValueLabel
        formatOptions={{ style: "percent", minimumFractionDigits: 1 }}
      />,
    );
    expect(bar()).toHaveTextContent("12.5%");
    rerender(<Progress value={1} formatOptions={{ style: "percent" }} />);
    expect(bar()).toHaveTextContent("");
  });

  it("shows a buffer behind the value, held within the range", () => {
    const { container, rerender } = render(
      <Progress value={20} valueBuffer={500} classNames={{ buffer: "buf" }} />,
    );
    expect(container.querySelector<HTMLElement>(".buf")!.style.width).toBe("100%");
    expect(bar()).toHaveAttribute("aria-valuenow", "20");
    rerender(
      <Progress type="circular" value={20} valueBuffer={50} classNames={{ buffer: "buf" }} />,
    );
    expect(container.querySelector("circle.buf")).not.toBeNull();
    rerender(<Progress indeterminate valueBuffer={50} classNames={{ buffer: "buf" }} />);
    expect(container.querySelector(".buf")).toBeNull();
  });

  it("runs while indeterminate, and moves stripes only when animated", () => {
    const { container, rerender } = render(<Progress indeterminate />);
    expect(container.querySelector(".sb-progress-run")).not.toBeNull();
    rerender(<Progress indeterminate orientation="vertical" />);
    expect(container.querySelector(".sb-progress-run-y")).not.toBeNull();
    rerender(<Progress value={50} striped />);
    expect(container.querySelector(".sb-progress-stripes")).toBeNull();
    rerender(<Progress value={50} animated />);
    expect(container.querySelector(".sb-progress-stripes")).not.toBeNull();
  });

  it("styles the parts of a ring", () => {
    const { container } = render(
      <Progress
        type="circular"
        value={20}
        steps={5}
        label="Disk"
        showValueLabel
        classNames={{ base: "b", track: "t", indicator: "i", label: "l", value: "v" }}
      />,
    );
    for (const c of ["b", "t", "i", "l", "v"])
      expect(container.querySelector("." + c)).not.toBeNull();
    // a rounded end would reach into the next part
    expect(container.querySelector(".i")).toHaveAttribute("stroke-linecap", "butt");
  });
});
