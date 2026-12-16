import React, { createRef } from "react";
import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  Affix,
  AngleSlider,
  Masonry,
  ScrollArea,
  SignaturePad,
  Watermark,
  type SignaturePadHandle,
} from "../src";

// jsdom has no 2D canvas: record what gets drawn instead.
function fakeCanvas() {
  const calls: string[] = [];
  const ctx = new Proxy(
    { measureText: (t: string) => ({ width: t.length * 7 }) } as Record<string, unknown>,
    {
      get: (target, prop: string) =>
        prop in target
          ? target[prop]
          : (...args: unknown[]) => {
              calls.push(prop + (args.length ? ":" + args.length : ""));
            },
      set: (target, prop: string, value) => {
        target[prop] = value;
        return true;
      },
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as never);
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/png;base64,x");
  return { calls, ctx };
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("SignaturePad", () => {
  it("draws strokes, reports the image and undoes or clears them", () => {
    const { calls } = fakeCanvas();
    const change = vi.fn();
    const ref = createRef<SignaturePadHandle>();
    render(<SignaturePad ref={ref} onChange={change} background="#fff" penColor="#123" />);
    const canvas = screen.getByRole("img", { name: "Signature, empty" });
    canvas.getBoundingClientRect = () => ({ left: 10, top: 10 }) as DOMRect;
    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
    fireEvent.pointerDown(canvas, { button: 2, clientX: 20, clientY: 20 });
    expect(change).not.toHaveBeenCalled();
    // a dot, then a line through three points
    fireEvent.pointerDown(canvas, { button: 0, clientX: 20, clientY: 20 });
    fireEvent.pointerUp(canvas);
    expect(calls).toContain("arc:5");
    fireEvent.pointerDown(canvas, { button: 0, clientX: 20, clientY: 20 });
    // jsdom's PointerEvent returns no coalesced events; a plain event takes the fallback path
    const move = (x: number, y: number) =>
      act(() => {
        canvas.dispatchEvent(new MouseEvent("pointermove", { clientX: x, clientY: y }));
      });
    move(30, 25);
    move(40, 30);
    fireEvent.pointerCancel(canvas);
    expect(calls).toContain("quadraticCurveTo:4");
    expect(calls).toContain("fillRect:4");
    expect(change).toHaveBeenLastCalledWith("data:image/png;base64,x");
    expect(screen.getByRole("img", { name: "Signature, signed" })).toBeInTheDocument();
    expect(ref.current!.isEmpty()).toBe(false);
    expect(ref.current!.toDataURL("image/jpeg", 0.5)).toBe("data:image/png;base64,x");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(ref.current!.isEmpty()).toBe(false);
    act(() => ref.current!.undo());
    expect(ref.current!.isEmpty()).toBe(true);
    expect(change).toHaveBeenLastCalledWith(null);
    fireEvent.pointerDown(canvas, { button: 0, clientX: 15, clientY: 15 });
    fireEvent.pointerUp(canvas);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(change).toHaveBeenLastCalledWith(null);
  });

  it("switches to a typed signature and back", () => {
    const { calls } = fakeCanvas();
    const change = vi.fn();
    const ref = createRef<SignaturePadHandle>();
    render(<SignaturePad ref={ref} onChange={change} />);
    fireEvent.click(screen.getByRole("button", { name: "Type instead" }));
    const input = screen.getByLabelText("Type your full name");
    fireEvent.change(input, { target: { value: "Ana Bold" } });
    expect(calls).toContain("fillText:4");
    expect(change).toHaveBeenLastCalledWith("data:image/png;base64,x");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(input).toHaveValue("");
    expect(ref.current!.isEmpty()).toBe(true);
    fireEvent.change(input, { target: { value: "Ana" } });
    act(() => ref.current!.undo());
    expect(ref.current!.isEmpty()).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Draw instead" }));
    expect(screen.queryByLabelText("Type your full name")).toBeNull();
  });

  it("ignores the pen when disabled and can hide its controls", () => {
    fakeCanvas();
    const change = vi.fn();
    const { rerender } = render(<SignaturePad disabled onChange={change} />);
    fireEvent.pointerDown(screen.getByRole("img"), { button: 0, clientX: 1, clientY: 1 });
    expect(change).not.toHaveBeenCalled();
    rerender(<SignaturePad showControls={false} allowTyping={false} label="Sign" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("img", { name: "Sign, empty" })).toBeInTheDocument();
  });
});

describe("Watermark", () => {
  it("tiles text lines as a background image", () => {
    const { calls } = fakeCanvas();
    const { container } = render(
      <Watermark content={["Draft", "Internal"]} gap={[20, 10]} opacity={0.3}>
        <p>Body</p>
      </Watermark>,
    );
    const layer = container.querySelector<HTMLElement>("[aria-hidden]")!;
    expect(calls.filter((c) => c === "fillText:3")).toHaveLength(2);
    expect(layer.style.backgroundImage).toContain("data:image/png");
    expect(screen.getByText("Body")).toBeInTheDocument();
  });

  it("draws an image once it loads and skips drawing without a 2D context", () => {
    const { calls } = fakeCanvas();
    class FakeImage {
      onload: (() => void) | null = null;
      crossOrigin = "";
      set src(_: string) {
        queueMicrotask(() => act(() => this.onload?.()));
      }
    }
    vi.stubGlobal("Image", FakeImage);
    render(<Watermark image="/logo.png" size={[40, 20]} />);
    return Promise.resolve().then(() => {
      expect(calls).toContain("drawImage:5");
      vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
      render(<Watermark content="None" />);
    });
  });
});

describe("ScrollArea", () => {
  function sized(el: HTMLElement, v: Partial<Record<string, number>>) {
    for (const [k, n] of Object.entries(v))
      Object.defineProperty(el, k, { configurable: true, value: n });
  }

  it("marks scrollable edges and reports leaving each edge", () => {
    const reach = vi.fn();
    const scroll = vi.fn();
    render(
      <ScrollArea
        aria-label="Log"
        maxHeight={100}
        orientation="both"
        fade
        onReachEdge={reach}
        onScroll={scroll}
      >
        <div>Rows</div>
      </ScrollArea>,
    );
    const region = screen.getByRole("region", { name: "Log" });
    expect(region.style.maxHeight).toBe("100px");
    expect(region).toHaveAttribute("data-fade", "true");
    sized(region, { scrollHeight: 300, clientHeight: 100, scrollWidth: 300, clientWidth: 100 });
    sized(region, { scrollTop: 0, scrollLeft: 0 });
    fireEvent.scroll(region);
    expect(region.dataset.top).toBe("false");
    expect(region.dataset.bottom).toBe("true");
    sized(region, { scrollTop: 200, scrollLeft: -200 });
    fireEvent.scroll(region);
    expect(reach).toHaveBeenCalledWith("bottom");
    expect(reach).toHaveBeenCalledWith("end");
    expect(region.dataset.start).toBe("true");
    sized(region, { scrollTop: 0, scrollLeft: 0 });
    fireEvent.scroll(region);
    expect(reach).toHaveBeenCalledWith("top");
    expect(reach).toHaveBeenCalledWith("start");
    expect(scroll).toHaveBeenCalledTimes(3);
  });

  it("has no region role without a label and takes a string max height", () => {
    const { container } = render(<ScrollArea maxHeight="50vh">x</ScrollArea>);
    const el = container.firstElementChild as HTMLElement;
    expect(el).not.toHaveAttribute("role");
    expect(el.style.maxHeight).toBe("50vh");
    fireEvent.scroll(el);
  });
});

describe("Affix", () => {
  function fakeIO() {
    const instances: { cb: IntersectionObserverCallback; options?: IntersectionObserverInit }[] =
      [];
    class IO {
      constructor(cb: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        instances.push({ cb, options });
      }
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", IO);
    const fire = (entry: Partial<IntersectionObserverEntry>) =>
      act(() =>
        instances[instances.length - 1].cb([entry as IntersectionObserverEntry], {} as never),
      );
    return { instances, fire };
  }

  it("sticks once its marker scrolls above the top offset", () => {
    const { instances, fire } = fakeIO();
    const change = vi.fn();
    render(
      <Affix offsetTop={12} onChange={change}>
        Bar
      </Affix>,
    );
    const bar = screen.getByText("Bar");
    expect(bar.style.top).toBe("12px");
    expect(instances[0].options?.rootMargin).toBe("-12px 0px 0px 0px");
    const root = { top: 0, bottom: 800 } as DOMRect;
    fire({
      isIntersecting: false,
      boundingClientRect: { bottom: -5 } as DOMRect,
      rootBounds: root,
    });
    expect(bar).toHaveAttribute("data-stuck", "true");
    expect(change).toHaveBeenLastCalledWith(true);
    fire({ isIntersecting: true, boundingClientRect: { bottom: 40 } as DOMRect, rootBounds: root });
    expect(bar).not.toHaveAttribute("data-stuck");
    expect(change).toHaveBeenLastCalledWith(false);
    fire({
      isIntersecting: false,
      boundingClientRect: { bottom: 40 } as DOMRect,
      rootBounds: null,
    });
    expect(change).toHaveBeenCalledTimes(2);
  });

  it("sticks to the bottom with offsetBottom", () => {
    const { instances, fire } = fakeIO();
    render(<Affix offsetBottom={8}>Foot</Affix>);
    const foot = screen.getByText("Foot");
    expect(foot.style.bottom).toBe("8px");
    expect(instances[0].options?.rootMargin).toBe("0px 0px -8px 0px");
    fire({
      isIntersecting: false,
      boundingClientRect: { top: 900 } as DOMRect,
      rootBounds: { top: 0, bottom: 800 } as DOMRect,
    });
    expect(foot).toHaveAttribute("data-stuck", "true");
  });
});

describe("Masonry", () => {
  it("places each card in the shortest column once measured", () => {
    let report: () => void = () => {};
    class RO {
      constructor(cb: () => void) {
        report = cb;
      }
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", RO);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return Number(this.querySelector("[data-h]")?.getAttribute("data-h") ?? 0);
    });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
    const { container } = render(
      <Masonry columns={{ 0: 1, 500: 2 }} gap={10}>
        <div data-h="100">A</div>
        <div data-h="40">B</div>
        <div data-h="40">C</div>
      </Masonry>,
    );
    act(() => report());
    const box = container.firstElementChild as HTMLElement;
    const items = Array.from(box.children) as HTMLElement[];
    expect(box.style.height).toBe("100px");
    // B goes right of A, C under B (the shorter column)
    expect(items[1].style.top).toBe("0px");
    expect(items[2].style.top).toBe("50px");
    expect(items[2].style.left).toBe(items[1].style.left);
  });

  it("uses a fixed column count and stays unmeasured without ResizeObserver", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const { container } = render(
      <Masonry columns={0}>
        <div>A</div>
      </Masonry>,
    );
    expect((container.firstElementChild as HTMLElement).style.height).toBe("");
  });
});

describe("AngleSlider", () => {
  it("follows the pointer around the dial and commits on release", () => {
    // jsdom has no pointer capture
    Object.assign(Element.prototype, { hasPointerCapture: () => true });
    onTestFinished(() => {
      delete (Element.prototype as Partial<Element>).hasPointerCapture;
    });
    const change = vi.fn();
    const commit = vi.fn();
    render(<AngleSlider onValueChange={change} onValueCommit={commit} step={15} />);
    const dial = screen.getByRole("slider", { name: "Angle" });
    dial.getBoundingClientRect = () => ({ left: 0, top: 0, width: 80, height: 80 }) as DOMRect;
    fireEvent.pointerDown(dial, { button: 1, clientX: 80, clientY: 40 });
    expect(change).not.toHaveBeenCalled();
    fireEvent.pointerDown(dial, { button: 0, clientX: 80, clientY: 40 });
    expect(change).toHaveBeenLastCalledWith(90);
    fireEvent.pointerMove(dial, { clientX: 40, clientY: 80 });
    expect(change).toHaveBeenLastCalledWith(180);
    fireEvent.pointerUp(dial);
    expect(commit).toHaveBeenCalledWith(180);
    expect(dial).toHaveAttribute("aria-valuetext", "180 degrees");
  });

  it("does not react to the pointer when disabled", () => {
    const change = vi.fn();
    render(<AngleSlider disabled onValueChange={change} />);
    const dial = screen.getByRole("slider");
    expect(dial).toHaveAttribute("tabindex", "-1");
    fireEvent.pointerDown(dial, { button: 0, clientX: 1, clientY: 1 });
    expect(change).not.toHaveBeenCalled();
  });
});
