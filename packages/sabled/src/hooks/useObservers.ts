import { useCallback, useRef, useState } from "react";

/**
 * Watches an element's visibility. Use the returned callback as the ref:
 * `const { ref, entry, inView } = useIntersection({ threshold: 0.5 })`.
 */
export function useIntersection<T extends Element = Element>(
  options: IntersectionObserverInit = {},
) {
  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null);
  const { root, rootMargin, threshold } = options;
  const key = Array.isArray(threshold) ? threshold.join(",") : threshold;
  const ref = useCallback(
    (el: T | null) => {
      if (!el || typeof IntersectionObserver === "undefined") return;
      const io = new IntersectionObserver(([e]) => setEntry(e), { root, rootMargin, threshold });
      io.observe(el);
      return () => io.disconnect();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [root, rootMargin, key],
  );
  return { ref, entry, inView: !!entry?.isIntersecting };
}

/** An element's content box size, kept current. Use the returned callback as the ref. */
export function useResizeObserver<T extends Element = Element>() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const observer = useRef<ResizeObserver | null>(null);
  const ref = useCallback((el: T | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
    });
    ro.observe(el);
    observer.current = ro;
  }, []);
  return { ref, ...size };
}
