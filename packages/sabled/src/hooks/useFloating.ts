import { RefObject, useEffect, useLayoutEffect, useState } from "react";
import { useAnchorRect } from "./useAnchorRect";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type FloatingSide = "top" | "bottom" | "left" | "right";
export type FloatingPlacement = FloatingSide | `${FloatingSide}-start` | `${FloatingSide}-end`;

const PAD = 8; // keep this far from the viewport edge
const opposite: Record<FloatingSide, FloatingSide> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

/**
 * Position a portalled floating element next to `anchor`: on the preferred
 * side, flipped to the other side when it doesn't fit, and slid along the
 * edge to stay inside the viewport.
 */
export function useFloating(
  anchor: RefObject<HTMLElement | null>,
  floating: RefObject<HTMLElement | null>,
  open: boolean,
  placement: FloatingPlacement = "bottom",
  offset = 8,
) {
  const rect = useAnchorRect(anchor, open);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  // measure the floating element (and again whenever its content resizes)
  useIsomorphicLayoutEffect(() => {
    const el = floating.current;
    if (!open || !el) {
      setSize(null);
      return;
    }
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, floating]);

  if (!rect || !size || typeof window === "undefined") {
    return {
      // opacity, not visibility: the element must stay focusable while it is measured
      style: {
        position: "fixed",
        top: 0,
        left: 0,
        opacity: 0,
        pointerEvents: "none",
      } as React.CSSProperties,
      side: placement.split("-")[0] as FloatingSide,
    };
  }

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
    room[prefSide] < needs && room[opposite[prefSide]] > room[prefSide]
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

  return {
    style: { position: "fixed", top, left } as React.CSSProperties,
    side,
  };
}
