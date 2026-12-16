import React from "react";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ColorPicker } from "../src";

const slider = (name: string) => screen.getByRole("slider", { name });
const now = (name: string) => Number(slider(name).getAttribute("aria-valuenow"));

describe("ColorPicker", () => {
  it("every slider moves with arrows, Shift, Home and End and commits on key up", () => {
    const change = vi.fn();
    const commit = vi.fn();
    render(
      <ColorPicker defaultValue="#808080" alpha onValueChange={change} onValueCommit={commit} />,
    );
    const area = "Saturation and brightness";
    const s0 = now(area);
    fireEvent.keyDown(slider(area), { key: "ArrowRight" });
    expect(now(area)).toBe(s0 + 1);
    fireEvent.keyDown(slider(area), { key: "ArrowLeft", shiftKey: true });
    expect(now(area)).toBe(Math.max(0, s0 - 9));
    fireEvent.keyDown(slider(area), { key: "ArrowUp" });
    fireEvent.keyDown(slider(area), { key: "ArrowDown" });
    fireEvent.keyDown(slider(area), { key: "a" });
    fireEvent.keyUp(slider(area), { key: "ArrowDown" });
    expect(commit).toHaveBeenCalled();

    const hue = slider("Hue");
    fireEvent.keyDown(hue, { key: "End" });
    expect(now("Hue")).toBe(360);
    fireEvent.keyDown(hue, { key: "ArrowUp" }); // clamps
    expect(now("Hue")).toBe(360);
    fireEvent.keyDown(hue, { key: "ArrowDown", shiftKey: true });
    expect(now("Hue")).toBe(345);
    fireEvent.keyDown(hue, { key: "ArrowLeft" });
    fireEvent.keyDown(hue, { key: "ArrowRight" });
    fireEvent.keyDown(hue, { key: "Home" });
    expect(now("Hue")).toBe(0);
    fireEvent.keyDown(hue, { key: "x" });

    const op = slider("Opacity");
    fireEvent.keyDown(op, { key: "Home" });
    expect(now("Opacity")).toBe(0);
    fireEvent.keyDown(op, { key: "ArrowUp", shiftKey: true });
    expect(now("Opacity")).toBe(10);
    fireEvent.keyDown(op, { key: "ArrowDown" });
    fireEvent.keyDown(op, { key: "ArrowRight" });
    fireEvent.keyDown(op, { key: "ArrowLeft" });
    fireEvent.keyDown(op, { key: "End" });
    expect(now("Opacity")).toBe(100);
    fireEvent.keyDown(op, { key: "q" });
    fireEvent.keyUp(op, { key: "End" });
    expect(change).toHaveBeenCalled();
  });

  it("drags on the area with the pointer, ignoring other buttons", () => {
    const proto = Element.prototype as unknown as Record<string, unknown>;
    const had = { has: proto.hasPointerCapture, set: proto.setPointerCapture };
    let captured = false;
    proto.setPointerCapture = () => (captured = true);
    proto.hasPointerCapture = () => captured;
    onTestFinished(() => {
      proto.hasPointerCapture = had.has;
      proto.setPointerCapture = had.set;
    });
    const commit = vi.fn();
    render(<ColorPicker defaultValue="#ff0000" onValueCommit={commit} />);
    const area = slider("Saturation and brightness");
    area.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }) as DOMRect;
    fireEvent.pointerDown(area, { button: 2, clientX: 10, clientY: 10 });
    expect(captured).toBe(false);
    fireEvent.pointerMove(area, { clientX: 10, clientY: 10 }); // no capture yet: ignored
    fireEvent.pointerUp(area);
    expect(commit).not.toHaveBeenCalled();
    fireEvent.pointerDown(area, { button: 0, clientX: 25, clientY: 50 });
    expect(area).toHaveFocus();
    fireEvent.pointerMove(area, { clientX: 150, clientY: -20 }); // clamped
    expect(now("Saturation and brightness")).toBe(100);
    fireEvent.pointerUp(area);
    expect(commit).toHaveBeenCalled();
  });

  it("the hex field accepts typed colours, ignores partial ones and tidies on blur", () => {
    const change = vi.fn();
    render(<ColorPicker defaultValue="#112233" onValueChange={change} />);
    const input = screen.getByRole("textbox", { name: "Hex colour" });
    fireEvent.change(input, { target: { value: "abc" } });
    expect(change).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "ff8800" } });
    expect(change).toHaveBeenLastCalledWith("#ff8800");
    fireEvent.change(input, { target: { value: "#ff880080" } }); // alpha off: drops opacity
    fireEvent.change(input, { target: { value: "#FF8800" } }); // same colour: no change
    fireEvent.change(input, { target: { value: "zz" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("#ff8800");
  });

  it("swatches pick and mark the current colour; outside value changes keep the hue of greys", () => {
    const commit = vi.fn();
    const { rerender } = render(
      <ColorPicker value="#ff0000" swatches={["#FF0000", "#00ff00"]} onValueCommit={commit} />,
    );
    expect(screen.getByRole("button", { name: "#FF0000" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "#00ff00" }));
    expect(commit).toHaveBeenCalledWith("#00ff00");
    const hue = now("Hue");
    rerender(<ColorPicker value="#808080" swatches={["#FF0000"]} onValueCommit={commit} />);
    expect(now("Hue")).toBe(hue);
    rerender(<ColorPicker value="#0000ff" swatches={[]} showInput={false} />);
    expect(now("Hue")).toBe(240);
    expect(screen.queryByRole("group", { name: "Swatches" })).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("is inert when disabled", () => {
    const change = vi.fn();
    render(<ColorPicker disabled alpha swatches={["#000000"]} onValueChange={change} />);
    expect(slider("Hue")).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(slider("Hue"), { key: "ArrowRight" });
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "#000000" })).toBeDisabled();
  });

  it("uses the system eyedropper when there is one, and survives a cancel", async () => {
    let result: Promise<{ sRGBHex: string }> = Promise.resolve({ sRGBHex: "#00ff00" });
    (window as unknown as Record<string, unknown>).EyeDropper = class {
      open() {
        return result;
      }
    };
    onTestFinished(() => {
      delete (window as unknown as Record<string, unknown>).EyeDropper;
    });
    const commit = vi.fn();
    const { rerender } = render(<ColorPicker defaultValue="#ff0000" onValueCommit={commit} />);
    const button = screen.getByRole("button", { name: "Pick a colour from the screen" });
    await act(async () => fireEvent.click(button));
    expect(now("Hue")).toBe(120);
    expect(commit).toHaveBeenCalled();
    result = Promise.reject(new Error("cancelled"));
    result.catch(() => {});
    await act(async () => fireEvent.click(button));
    expect(now("Hue")).toBe(120);
    rerender(<ColorPicker eyeDropper={false} />);
    expect(screen.queryByRole("button", { name: "Pick a colour from the screen" })).toBeNull();
  });
});
