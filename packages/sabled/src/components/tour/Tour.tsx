import "../../styles/base.css";
import "../../styles/float.css";
import "./styles.css";
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Portal from "../../utils/Portal";
import { cx, merge } from "../../utils/cx";
import { computePosition, type FloatingPlacement } from "../../hooks/useFloating";
import { topTrap, useFocusTrap } from "../../hooks/useFocusTrap";
import { useLatest } from "../../hooks/useLatest";
import { usePresence } from "../../hooks/usePresence";
import Button from "../button/Button";
import { t, useWords } from "../../utils/locale";

export interface TourStep {
  /** What to point at: a CSS selector, a ref, or a function. Leave out for a centred step. */
  target?: string | React.RefObject<HTMLElement | null> | (() => Element | null);
  title: React.ReactNode;
  description?: React.ReactNode;
  placement?: FloatingPlacement;
}

export interface TourProps {
  classNames?: Partial<
    Record<
      | "overlay"
      | "mask"
      | "cutout"
      | "panel"
      | "header"
      | "title"
      | "counter"
      | "content"
      | "indicators"
      | "indicator"
      | "footer"
      | "skip",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "overlay"
      | "mask"
      | "cutout"
      | "panel"
      | "header"
      | "title"
      | "counter"
      | "content"
      | "indicators"
      | "indicator"
      | "footer"
      | "skip",
      React.CSSProperties
    >
  >;

  steps: TourStep[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  current?: number;
  defaultCurrent?: number;
  onCurrentChange?: (index: number) => void;
  /** Called by the last step's button (closing also follows). */
  onFinish?: () => void;
  /** Space around the highlighted element, px. Default 6. */
  padding?: number;
  /** Let clicks reach the highlighted element. Default false. */
  interactive?: boolean;
  nextText?: string;
  backText?: string;
  finishText?: string;
  skipText?: string;
  className?: string;
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const resolve = (t: TourStep["target"]): Element | null => {
  if (!t || typeof document === "undefined") return null;
  if (typeof t === "string") return document.querySelector(t);
  if (typeof t === "function") return t();
  return t.current;
};

type Box = { left: number; top: number; width: number; height: number };

/** How long the spotlight and card take to leave. */
const EXIT = 200;

const holePath = (w: number, h: number, r: Box | null, pad: number) => {
  const outer = `M0 0H${w}V${h}H0Z`;
  if (!r) return outer;
  const x = r.left - pad;
  const y = r.top - pad;
  const rw = r.width + pad * 2;
  const rh = r.height + pad * 2;
  const k = Math.min(8, rw / 2, rh / 2);
  return `${outer}M${x + k} ${y}H${x + rw - k}A${k} ${k} 0 0 1 ${x + rw} ${y + k}V${y + rh - k}A${k} ${k} 0 0 1 ${x + rw - k} ${y + rh}H${x + k}A${k} ${k} 0 0 1 ${x} ${y + rh - k}V${y + k}A${k} ${k} 0 0 1 ${x + k} ${y}Z`;
};

/**
 * A guided walkthrough: dims the page, cuts a spotlight around each target
 * and explains it in a card with Back / Next. Focus stays in the card,
 * Escape skips, and the target scrolls into view.
 */
function Tour({
  classNames,
  styles,
  steps,
  open,
  onOpenChange,
  current: currentProp,
  defaultCurrent = 0,
  onCurrentChange,
  onFinish,
  padding = 6,
  interactive = false,
  nextText = t("Next"),
  backText = t("Back"),
  finishText = t("Done"),
  skipText = t("Skip tour"),
  className,
}: TourProps) {
  useWords();
  const id = useId();
  const [inner, setInner] = useState(defaultCurrent);
  const i = Math.min(currentProp ?? inner, steps.length - 1);
  // stays mounted while the spotlight and card fade out
  const { mounted, state } = usePresence(open, EXIT);
  const step = steps[i];
  const [frame, setFrame] = useState<{
    rect: Box | null;
    left: number;
    top: number;
    side?: string;
    w: number;
    h: number;
  } | null>(null);
  // which way the last step change went, for the content's slide
  const [dir, setDir] = useState<"next" | "back">("next");
  const card = useRef<HTMLDivElement>(null);
  const close = useLatest(() => onOpenChange(false));
  const go = (n: number) => {
    setDir(n < i ? "back" : "next");
    setInner(n);
    onCurrentChange?.(n);
  };

  // React can batch several rAF updates under load. Only advance from the
  // last committed position so queued updates never compound into a jump.
  const displayed = useLatest(frame);

  // Sample once per frame. Ease both destinations together, including changes
  // of side (computing a flip on the moving cutout would jump by a card height).
  useIsomorphicLayoutEffect(() => {
    const panel = card.current;
    if (!open || !step || !panel) {
      if (!mounted || !step) setFrame(null);
      return;
    }
    const target = resolve(step.target);
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    target?.scrollIntoView?.({
      block: "center",
      inline: "nearest",
      behavior: motion?.matches ? "instant" : "smooth",
    });
    let then = performance.now();
    let raf: number;
    const track = (now: number) => {
      const w = innerWidth;
      const h = innerHeight;
      const size = { w: panel.offsetWidth, h: panel.offsetHeight };
      const goal = target?.getBoundingClientRect();
      const pos = goal
        ? computePosition(goal, size, step.placement ?? "bottom", padding + 10)
        : { left: (w - size.w) / 2, top: (h - size.h) / 2, side: undefined };
      // A delayed frame shouldn't skip the start of the glide.
      const elapsed = Math.min(18, Math.max(0, now - then));
      const k = motion?.matches ? 1 : 1 - Math.exp(-elapsed / 70);
      then = now;
      const move = (a: number, b: number) => (Math.abs(a - b) < 0.1 ? b : a + (b - a) * k);
      const prev = displayed.current;
      raf = requestAnimationFrame(track);
      const from = prev?.rect;
      const rect =
        goal && from
          ? {
              left: move(from.left, goal.left),
              top: move(from.top, goal.top),
              width: move(from.width, goal.width),
              height: move(from.height, goal.height),
            }
          : (goal ?? null);
      const left = prev ? move(prev.left, pos.left) : pos.left;
      const top = prev ? move(prev.top, pos.top) : pos.top;
      if (
        prev &&
        prev.w === w &&
        prev.h === h &&
        prev.side === pos.side &&
        prev.left === left &&
        prev.top === top &&
        from?.left === rect?.left &&
        from?.top === rect?.top &&
        from?.width === rect?.width &&
        from?.height === rect?.height
      )
        return;
      setFrame({ rect, left, top, side: pos.side, w, h });
    };
    track(then);
    return () => cancelAnimationFrame(raf);
  }, [open, mounted, step, padding]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || !topTrap(card.current)) return;
      e.preventDefault();
      close.current();
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
    };
  }, [open, close]);

  useFocusTrap(card, open && !!step);

  if (!mounted || !step) return null;
  const last = i === steps.length - 1;
  return (
    <Portal>
      <div
        data-state={state}
        className={merge("sb sb-tour fixed inset-0 z-[70]", classNames?.overlay)}
        style={{ pointerEvents: "none", ...styles?.overlay }}
      >
        <svg
          width={frame?.w ?? 0}
          height={frame?.h ?? 0}
          className={merge("absolute inset-0", classNames?.mask)}
          style={styles?.mask}
          aria-hidden
        >
          <path
            d={holePath(frame?.w ?? 0, frame?.h ?? 0, frame?.rect ?? null, padding)}
            fillRule="evenodd"
            className={merge("fill-overlay/55", classNames?.cutout)}
            style={{
              // a leaving tour lets clicks through at once
              pointerEvents: !open ? "none" : interactive ? "visiblePainted" : "all",
              ...styles?.cutout,
            }}
          />
        </svg>

        <div
          ref={card}
          data-side={frame?.side}
          data-state={state}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${id}-t`}
          aria-describedby={step.description ? `${id}-d` : undefined}
          className={merge(
            "sb-float sb-tour-card w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-default-200 bg-content1 p-4 text-foreground shadow-xl outline-none",
            className,
            classNames?.panel,
          )}
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            translate: frame ? `${frame.left}px ${frame.top}px` : undefined,
            transformOrigin: frame?.side ? undefined : "center",
            pointerEvents: open ? "auto" : "none",
            ...styles?.panel,
          }}
        >
          <div key={i} data-dir={dir} className="sb-tour-step">
            <div
              className={merge("mb-1 flex items-start justify-between gap-3", classNames?.header)}
              style={styles?.header}
            >
              <h2
                id={`${id}-t`}
                className={merge("m-0 text-base font-semibold", classNames?.title)}
                style={styles?.title}
              >
                {step.title}
              </h2>
              <span
                className={merge(
                  "shrink-0 text-xs text-default-600 tabular-nums",
                  classNames?.counter,
                )}
                style={styles?.counter}
              >
                {i + 1} / {steps.length}
              </span>
            </div>
            {step.description && (
              <div
                id={`${id}-d`}
                className={merge("text-sm text-default-700", classNames?.content)}
                style={styles?.content}
              >
                {step.description}
              </div>
            )}
          </div>
          <div
            aria-hidden
            className={merge("mt-3 flex gap-1", classNames?.indicators)}
            style={styles?.indicators}
          >
            {steps.map((_, k) => (
              <span
                key={k}
                className={merge(
                  cx(
                    "h-1 flex-1 rounded-full motion-safe:transition-colors motion-safe:duration-300",
                    k <= i ? "bg-primary" : "bg-default-200",
                  ),
                  classNames?.indicator,
                )}
                style={styles?.indicator}
              />
            ))}
          </div>
          <div
            className={merge("mt-4 flex items-center gap-2", classNames?.footer)}
            style={styles?.footer}
          >
            {!last && (
              <button
                type="button"
                onClick={() => close.current()}
                className={merge(
                  "me-auto rounded-md px-1 text-sm text-default-600 hover:text-foreground motion-safe:transition-[color,scale] motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-focus",
                  classNames?.skip,
                )}
                style={styles?.skip}
              >
                {skipText}
              </button>
            )}
            {i > 0 && (
              <Button
                size="sm"
                variant="flat"
                onClick={() => go(i - 1)}
                className={last ? "ms-auto" : undefined}
              >
                {backText}
              </Button>
            )}
            <Button
              size="sm"
              color="primary"
              data-autofocus
              className={last && i === 0 ? "ms-auto" : undefined}
              onClick={() => {
                if (last) {
                  onFinish?.();
                  close.current();
                } else go(i + 1);
              }}
            >
              {last ? finishText : nextText}
            </Button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
export default Tour;
