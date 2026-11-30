import { RefObject, useEffect, useLayoutEffect, useState } from "react";

// useLayoutEffect warns during server rendering; it only matters in the browser.
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Viewport rect of `ref` while `active`, kept up to date on scroll (of any
 * ancestor, via capture) and resize. Used to position floating elements that
 * are portalled to <body>, so they aren't clipped by `overflow: hidden`
 * ancestors.
 */
export function useAnchorRect(ref: RefObject<HTMLElement | null>, active: boolean) {
  const [rect, setRect] = useState<DOMRect | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!active) {
      setRect(null);
      return;
    }
    const measure = () => {
      if (ref.current) setRect(ref.current.getBoundingClientRect());
    };
    measure(); // before paint, so the floating element never flashes at 0,0

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [active, ref]);

  return rect;
}
