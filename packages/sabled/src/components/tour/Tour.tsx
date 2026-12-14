import "../../styles/base.css";
import "./styles.css";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import Portal from "../../utils/Portal";
import { cx } from "../../utils/cx";
import { useFloating, type FloatingPlacement } from "../../hooks/useFloating";
import { topTrap, useFocusTrap } from "../../hooks/useFocusTrap";
import { useLatest } from "../../hooks/useLatest";
import Button from "../button/Button";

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

const resolve = (t: TourStep["target"]): Element | null => {
  if (!t || typeof document === "undefined") return null;
  if (typeof t === "string") return document.querySelector(t);
  if (typeof t === "function") return t();
  return t.current;
};

const holePath = (w: number, h: number, r: DOMRect | null, pad: number) => {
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
  nextText = "Next",
  backText = "Back",
  finishText = "Done",
  skipText = "Skip tour",
  className,
}: TourProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultCurrent);
  const i = Math.min(currentProp ?? inner, steps.length - 1);
  const step = steps[i];
  const [el, setEl] = useState<Element | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const card = useRef<HTMLDivElement>(null);
  const close = useLatest(() => onOpenChange(false));
  const go = (n: number) => {
    setInner(n);
    onCurrentChange?.(n);
  };

  // find the target after paint, bring it into view, then follow it
  useEffect(() => {
    if (!open) return;
    let raf = requestAnimationFrame(() => {
      const t = resolve(step?.target);
      setEl(t);
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      t?.scrollIntoView?.({
        block: "center",
        inline: "nearest",
        behavior: reduce ? "auto" : "smooth",
      });
      const track = () => {
        setVp({ w: innerWidth, h: innerHeight });
        setRect(t ? t.getBoundingClientRect() : null);
        raf = requestAnimationFrame(track);
      };
      track();
    });
    return () => cancelAnimationFrame(raf);
  }, [open, step]);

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

  const anchor = useMemo(() => ({ current: el as HTMLElement | null }), [el]);
  const { style } = useFloating(
    anchor,
    card,
    open && !!el,
    step?.placement ?? "bottom",
    padding + 10,
  );
  useFocusTrap(card, open);

  if (!open || !step) return null;
  const last = i === steps.length - 1;
  return (
    <Portal>
      <div
        className={cx("sb fixed inset-0 z-[70]", classNames?.overlay)}
        style={{ pointerEvents: "none", ...styles?.overlay }}
      >
        <svg
          width={vp.w}
          height={vp.h}
          className={cx("absolute inset-0", classNames?.mask)}
          style={styles?.mask}
          aria-hidden
        >
          <path
            d={holePath(vp.w, vp.h, el ? rect : null, padding)}
            fillRule="evenodd"
            className={cx("fill-overlay/55", classNames?.cutout)}
            style={{
              pointerEvents: interactive ? "visiblePainted" : "all",
              transition: "d 250ms ease",
              ...styles?.cutout,
            }}
          />
        </svg>
        <div
          ref={card}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${id}-t`}
          aria-describedby={step.description ? `${id}-d` : undefined}
          className={cx(
            "sb-float w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-default-200 bg-content1 p-4 text-foreground shadow-xl outline-none",
            className,
            classNames?.panel,
          )}
          style={{
            ...(el
              ? { ...style, pointerEvents: "auto" }
              : {
                  position: "fixed",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%,-50%)",
                  pointerEvents: "auto",
                }),
            ...styles?.panel,
          }}
        >
          <div
            className={cx("mb-1 flex items-start justify-between gap-3", classNames?.header)}
            style={styles?.header}
          >
            <h2
              id={`${id}-t`}
              className={cx("m-0 text-base font-semibold", classNames?.title)}
              style={styles?.title}
            >
              {step.title}
            </h2>
            <span
              className={cx("shrink-0 text-xs text-default-600 tabular-nums", classNames?.counter)}
              style={styles?.counter}
            >
              {i + 1} / {steps.length}
            </span>
          </div>
          {step.description && (
            <div
              id={`${id}-d`}
              className={cx("text-sm text-default-700", classNames?.content)}
              style={styles?.content}
            >
              {step.description}
            </div>
          )}
          <div
            aria-hidden
            className={cx("mt-3 flex gap-1", classNames?.indicators)}
            style={styles?.indicators}
          >
            {steps.map((_, k) => (
              <span
                key={k}
                className={cx(
                  "h-1 flex-1 rounded-full",
                  k <= i ? "bg-primary" : "bg-default-200",
                  classNames?.indicator,
                )}
                style={styles?.indicator}
              />
            ))}
          </div>
          <div
            className={cx("mt-4 flex items-center gap-2", classNames?.footer)}
            style={styles?.footer}
          >
            {!last && (
              <button
                type="button"
                onClick={() => close.current()}
                className={cx(
                  "me-auto rounded-md px-1 text-sm text-default-600 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus",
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
