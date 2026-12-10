// sabled/hooks
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import {
  matchHotkey,
  paginationRange,
  useClickOutside,
  useDebouncedCallback,
  useDebouncedValue,
  useDisclosure,
  useHotkeys,
  useLocalStorage,
  useMediaQuery,
  usePagination,
  useThrottledCallback,
} from "../src/hooks";
import * as root from "../src";

describe("sabled/hooks", () => {
  it("is also exported from the root entry", () => {
    expect(root.useDisclosure).toBe(useDisclosure);
    expect(root.useClipboard).toBeTypeOf("function");
  });

  it("useDisclosure opens, closes and toggles with callbacks", () => {
    const onOpen = vi.fn();
    const onClose = vi.fn();
    const { result } = renderHook(() => useDisclosure(false, { onOpen, onClose }));
    act(() => result.current[1].open());
    expect(result.current[0]).toBe(true);
    act(() => result.current[1].open());
    expect(onOpen).toHaveBeenCalledTimes(1);
    act(() => result.current[1].toggle());
    expect(result.current[0]).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("paginationRange keeps seven slots with ellipses", () => {
    expect(paginationRange(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(paginationRange(1, 20)).toEqual([1, 2, 3, 4, 5, "end-ellipsis", 20]);
    expect(paginationRange(10, 20)).toEqual([1, "start-ellipsis", 9, 10, 11, "end-ellipsis", 20]);
    expect(paginationRange(20, 20)).toEqual([1, "start-ellipsis", 16, 17, 18, 19, 20]);
    for (let p = 1; p <= 30; p++) expect(paginationRange(p, 30)).toHaveLength(7);
  });

  it("usePagination clamps pages", () => {
    const { result } = renderHook(() => usePagination({ total: 3 }));
    act(() => result.current.previous());
    expect(result.current.active).toBe(1);
    act(() => result.current.last());
    act(() => result.current.next());
    expect(result.current.active).toBe(3);
    expect(result.current.isLast).toBe(true);
  });

  it("debounce and throttle", () => {
    vi.useFakeTimers();
    try {
      const { result, rerender } = renderHook(({ v }) => useDebouncedValue(v, 200), {
        initialProps: { v: "a" },
      });
      rerender({ v: "ab" });
      expect(result.current).toBe("a");
      act(() => vi.advanceTimersByTime(200));
      expect(result.current).toBe("ab");

      const fn = vi.fn();
      const d = renderHook(() => useDebouncedCallback(fn, 100));
      act(() => {
        d.result.current[0](1);
        d.result.current[0](2);
      });
      act(() => vi.advanceTimersByTime(100));
      expect(fn).toHaveBeenCalledOnce();
      expect(fn).toHaveBeenCalledWith(2);
      act(() => {
        d.result.current[0](3);
        d.result.current[1].flush();
      });
      expect(fn).toHaveBeenLastCalledWith(3);

      const t = vi.fn();
      const th = renderHook(() => useThrottledCallback(t, 100));
      act(() => {
        th.result.current(1);
        th.result.current(2);
        th.result.current(3);
      });
      expect(t).toHaveBeenCalledTimes(1);
      act(() => vi.advanceTimersByTime(100));
      expect(t).toHaveBeenCalledTimes(2);
      expect(t).toHaveBeenLastCalledWith(3);
    } finally {
      vi.useRealTimers();
    }
  });

  it("useLocalStorage shares state between hooks with one key", () => {
    localStorage.clear();
    const a = renderHook(() => useLocalStorage("n", 0));
    const b = renderHook(() => useLocalStorage("n", 0));
    act(() => a.result.current[1]((n) => n + 2));
    expect(b.result.current[0]).toBe(2);
    expect(localStorage.getItem("n")).toBe("2");
    act(() => b.result.current[2]());
    expect(a.result.current[0]).toBe(0);
  });

  it("useMediaQuery reads matchMedia and falls back when missing", () => {
    const { result } = renderHook(() => useMediaQuery("(min-width: 1px)", true));
    expect(typeof result.current).toBe("boolean");
  });

  it("matchHotkey and useHotkeys", () => {
    const ev = (init: KeyboardEventInit) => new KeyboardEvent("keydown", init);
    expect(matchHotkey(ev({ key: "k", ctrlKey: true, code: "KeyK" }), "ctrl+k")).toBe(true);
    expect(matchHotkey(ev({ key: "k", code: "KeyK" }), "ctrl+k")).toBe(false);
    expect(matchHotkey(ev({ key: "?", shiftKey: true }), "?")).toBe(true);
    expect(matchHotkey(ev({ key: "Escape" }), "escape")).toBe(true);

    const fn = vi.fn();
    const Demo = () => {
      useHotkeys([["/", fn]]);
      return <input aria-label="field" />;
    };
    render(<Demo />);
    fireEvent.keyDown(document.body, { key: "/" });
    expect(fn).toHaveBeenCalledOnce();
    fireEvent.keyDown(screen.getByLabelText("field"), { key: "/" });
    expect(fn).toHaveBeenCalledOnce();
  });

  it("useClickOutside ignores presses inside", () => {
    const fn = vi.fn();
    const Demo = () => {
      const ref = useClickOutside<HTMLDivElement>(fn);
      return (
        <>
          <div ref={ref}>inside</div>
          <p>outside</p>
        </>
      );
    };
    render(<Demo />);
    fireEvent.pointerDown(screen.getByText("inside"));
    expect(fn).not.toHaveBeenCalled();
    fireEvent.pointerDown(screen.getByText("outside"));
    expect(fn).toHaveBeenCalledOnce();
  });
});
