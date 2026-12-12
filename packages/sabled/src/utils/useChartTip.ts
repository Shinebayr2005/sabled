import { useRef, useEffect, useLayoutEffect, type MouseEvent } from "react";

const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Store normalized coordinates outside React so tracking does not redraw the series.
export function useChartTip(active: number) {
  const ref = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const refresh = useRef<(() => void) | null>(null);
  useLayout(() => {
    const tip = ref.current,
      body = tip?.parentElement;
    if (!tip || !body) {
      pointer.current = null;
      return;
    }
    function place() {
      if (!tip || !body) return;
      const w = body.clientWidth,
        h = body.clientHeight;
      let x = w / 2,
        y = h / 2;
      if (pointer.current) {
        x = pointer.current.x * w;
        y = pointer.current.y * h;
      } else {
        const mark = body.querySelector('[data-point="' + active + '"]')?.getBoundingClientRect();
        if (mark) {
          const box = body.getBoundingClientRect();
          x = mark.left + mark.width / 2 - box.left;
          y = mark.top + mark.height / 2 - box.top;
        }
      }
      const tw = tip.offsetWidth,
        th = tip.offsetHeight;
      const clamp = (v: number, max: number) => Math.max(0, Math.min(v, max));
      const left = clamp(x - tw / 2, w - tw);
      const above = y >= th + 12 || (y + th + 12 > h && y > h / 2);
      const top = clamp(above ? y - th - 12 : y + 12, h - th);
      tip.style.transform = "translate3d(" + Math.round(left) + "px," + Math.round(top) + "px,0)";
    }
    place();
    let frame: number | undefined;
    const schedule = () => {
      if (frame === undefined)
        frame = requestAnimationFrame(() => {
          frame = undefined;
          place();
        });
    };
    refresh.current = schedule;
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    resize?.observe(body);
    resize?.observe(tip);
    return () => {
      resize?.disconnect();
      refresh.current = null;
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [active]);
  return {
    ref,
    track(e: MouseEvent<HTMLElement>) {
      const box = e.currentTarget.getBoundingClientRect();
      pointer.current = {
        x: (e.clientX - box.left) / (box.width || 1),
        y: (e.clientY - box.top) / (box.height || 1),
      };
      refresh.current?.();
    },
    keyboard() {
      pointer.current = null;
      refresh.current?.();
    },
  };
}
