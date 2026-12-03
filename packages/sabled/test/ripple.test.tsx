import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../src";

const waves = (btn: HTMLElement) => btn.querySelectorAll(".sb-ripple");

describe("Button ripple", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("starts a wave on pointer down, sized to cover the button from the press point", () => {
    render(<Button>Save</Button>);
    const btn = screen.getByRole("button", { name: "Save" });
    const layer = btn.querySelector<HTMLElement>("span[aria-hidden='true']")!;
    vi.spyOn(layer, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 100,
      height: 40,
      right: 100,
      bottom: 40,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    fireEvent.pointerDown(btn, { button: 0, clientX: 10, clientY: 10 });
    const [wave] = waves(btn) as unknown as HTMLElement[];
    expect(wave).toBeTruthy();
    // farthest corner from (10,10) is (100,40): radius = hypot(90, 30)
    const r = Math.hypot(90, 30);
    expect(parseFloat(wave.style.width)).toBeCloseTo(r * 2, 3);
    expect(parseFloat(wave.style.left)).toBeCloseTo(10 - r, 3);
  });

  it("removes each wave when its animation ends", () => {
    render(<Button>Save</Button>);
    const btn = screen.getByRole("button", { name: "Save" });
    fireEvent.pointerDown(btn, { button: 0 });
    const wave = waves(btn)[0];
    fireEvent.animationEnd(wave);
    expect(waves(btn)).toHaveLength(0);
  });

  it("falls back to a timer when no animationend arrives", () => {
    render(<Button>Save</Button>);
    const btn = screen.getByRole("button", { name: "Save" });
    fireEvent.pointerDown(btn, { button: 0 });
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(waves(btn)).toHaveLength(0);
  });

  it("spam-clicking keeps at most 3 waves and fires onClick every time", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    const btn = screen.getByRole("button", { name: "Save" });
    for (let i = 0; i < 30; i++) {
      fireEvent.pointerDown(btn, { button: 0 });
      fireEvent.click(btn, { detail: 1 });
    }
    expect(waves(btn).length).toBeLessThanOrEqual(3);
    expect(onClick).toHaveBeenCalledTimes(30);
  });

  it("does not re-render on press (waves are not React state)", () => {
    const renders = vi.fn();
    const Probe = () => {
      renders();
      return null;
    };
    render(
      <Button>
        <Probe />
        Save
      </Button>,
    );
    const btn = screen.getByRole("button", { name: /Save/ });
    renders.mockClear();
    for (let i = 0; i < 10; i++) fireEvent.pointerDown(btn, { button: 0 });
    expect(renders).not.toHaveBeenCalled();
  });

  it("waves of different buttons are independent", () => {
    render(
      <>
        <Button>One</Button>
        <Button>Two</Button>
      </>,
    );
    const one = screen.getByRole("button", { name: "One" });
    const two = screen.getByRole("button", { name: "Two" });
    fireEvent.pointerDown(one, { button: 0 });
    fireEvent.pointerDown(two, { button: 0 });
    fireEvent.pointerDown(two, { button: 0 });
    expect(waves(one)).toHaveLength(1);
    expect(waves(two)).toHaveLength(2);
  });

  it("no ripple for right-click, disabled, loading or disableAnimation", () => {
    render(
      <>
        <Button>Right</Button>
        <Button disabled>Disabled</Button>
        <Button loading>Loading</Button>
        <Button disableAnimation>Still</Button>
      </>,
    );
    const right = screen.getByRole("button", { name: "Right" });
    fireEvent.pointerDown(right, { button: 2 });
    expect(waves(right)).toHaveLength(0);
    for (const name of ["Disabled", "Loading", "Still"]) {
      const b = screen.getByRole("button", { name: new RegExp(name) });
      fireEvent.pointerDown(b, { button: 0 });
      expect(waves(b)).toHaveLength(0);
    }
  });

  it("keyboard activation ripples from the centre and still clicks", async () => {
    vi.useRealTimers();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    const btn = screen.getByRole("button", { name: "Save" });
    btn.focus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(waves(btn)).toHaveLength(1);
  });

  it("still calls a user onPointerDown", () => {
    const onPointerDown = vi.fn();
    render(<Button onPointerDown={onPointerDown}>Save</Button>);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Save" }), { button: 0 });
    expect(onPointerDown).toHaveBeenCalledTimes(1);
  });
});
