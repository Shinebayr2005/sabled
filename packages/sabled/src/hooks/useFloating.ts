import { RefObject, useEffect, useLayoutEffect, useState } from "react";

export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type FloatingSide = "top" | "bottom" | "left" | "right";
export type FloatingPlacement = FloatingSide | `${FloatingSide}-start` | `${FloatingSide}-end`;

const PAD = 8; // keep this far from the viewport edge
const opposite: Record<FloatingSide, FloatingSide> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

/** Where a `size` box goes next to `rect`, flipped and slid to stay on screen. */
export function computePosition(
  rect: DOMRect,
  size: { w: number; h: number },
  placement: FloatingPlacement,
  offset: number,
) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const [prefSide, align] = placement.split("-") as [FloatingSide, "start" | "end" | undefined];

  const room = {
    top: rect.top - offset - PAD,
    bottom: vh - rect.bottom - offset - PAD,
    left: rect.left - offset - PAD,
    right: vw - rect.right - offset - PAD,
  };
  const needs = prefSide === "top" || prefSide === "bottom" ? size.h : size.w;
  const side =
    needs > 0 && room[prefSide] < needs && room[opposite[prefSide]] > room[prefSide]
      ? opposite[prefSide]
      : prefSide;

  let top: number;
  let left: number;
  if (side === "top" || side === "bottom") {
    top = side === "bottom" ? rect.bottom + offset : rect.top - offset - size.h;
    left =
      align === "start"
        ? rect.left
        : align === "end"
          ? rect.right - size.w
          : rect.left + rect.width / 2 - size.w / 2;
    left = Math.min(Math.max(left, PAD), Math.max(PAD, vw - size.w - PAD));
  } else {
    left = side === "right" ? rect.right + offset : rect.left - offset - size.w;
    top =
      align === "start"
        ? rect.top
        : align === "end"
          ? rect.bottom - size.h
          : rect.top + rect.height / 2 - size.h / 2;
    top = Math.min(Math.max(top, PAD), Math.max(PAD, vh - size.h - PAD));
  }
  return { top, left, side };
}

/** Write a computed position onto the panel (outside React, so scrolling never re-renders). */
function apply(el: HTMLElement, p: { top: number; left: number; side: FloatingSide }) {
  el.style.top = `${p.top}px`;
  el.style.left = `${p.left}px`;
  el.style.visibility = "";
  el.setAttribute("data-side", p.side);
}

/**
 * Position a portalled floating element next to `anchor`: on the preferred
 * side, flipped to the other side when it doesn't fit, and slid along the
 * edge to stay inside the viewport.
 *
 * The position is written straight to the element's style inside the scroll
 * and resize listeners, not through React state: a state update lands a
 * frame (or more) after the scroll, so the panel trailed behind its trigger.
 */
export function useFloating(
  anchor: RefObject<HTMLElement | null>,
  floating: RefObject<HTMLElement | null>,
  open: boolean,
  placement: FloatingPlacement = "bottom",
  offset = 8,
) {
  const [side, setSide] = useState<FloatingSide>(placement.split("-")[0] as FloatingSide);

  useIsomorphicLayoutEffect(() => {
    const el = floating.current;
    const a = anchor.current;
    if (!open || !el || !a) return;
    const place = () => {
      const p = computePosition(
        a.getBoundingClientRect(),
        { w: el.offsetWidth, h: el.offsetHeight },
        placement,
        offset,
      );
      apply(el, p);
      setSide(p.side);
    };
    place(); // before paint, so it never flashes at 0,0

    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(place);
      ro.observe(el);
      ro.observe(a);
    }
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      ro?.disconnect();
    };
  }, [open, placement, offset, anchor, floating]);

  return {
    // React sets these once; `place` moves the element from then on
    style: { position: "fixed", top: 0, left: 0 } as React.CSSProperties,
    side,
  };
}
