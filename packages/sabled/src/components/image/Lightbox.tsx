import React, { useEffect, useRef, useState } from "react";
import Portal from "../../utils/Portal";
import { cx, merge } from "../../utils/cx";
import { finite } from "../../utils/finite";
import { Icon } from "../../utils/icons";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { usePresence } from "../../hooks/usePresence";
import { useControllable } from "../../hooks/useControllable";
import { lockScroll, unlockScroll } from "../../utils/scrollLock";
import { t, useWords } from "../../utils/locale";

export interface LightboxImage {
  src: string;
  alt?: string;
  /** Caption under the image. */
  caption?: React.ReactNode;
}

export interface LightboxProps {
  classNames?: Partial<
    Record<
      | "base"
      | "header"
      | "counter"
      | "tools"
      | "tool"
      | "stage"
      | "image"
      | "previous"
      | "next"
      | "caption",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "base"
      | "header"
      | "counter"
      | "tools"
      | "tool"
      | "stage"
      | "image"
      | "previous"
      | "next"
      | "caption",
      React.CSSProperties
    >
  >;

  images: LightboxImage[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Shown image. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Wrap from the last image to the first. Default true. */
  loop?: boolean;
  className?: string;
}

const tool =
  "inline-flex size-10 items-center justify-center rounded-full bg-overlay/50 opacity-90 backdrop-blur transition hover:bg-overlay/70 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:opacity-40";

/**
 * Full-screen image viewer: arrows or swipe to move, + / - to zoom, R to
 * rotate, Esc to close. A modal dialog with focus kept inside.
 */
export function Lightbox({
  classNames,
  styles,
  images,
  open,
  onOpenChange,
  index,
  defaultIndex = 0,
  onIndexChange,
  loop = true,
  className,
}: LightboxProps) {
  useWords();
  const [raw, setI] = useControllable(index, defaultIndex, onIndexChange);
  const [zoom, setZoom] = useState(1);
  const [rot, setRot] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const presence = usePresence(open, 160);
  useFocusTrap(box, open);
  useEffect(() => {
    if (!open) return;
    lockScroll();
    return unlockScroll;
  }, [open]);
  const n = images.length;
  // the list may have got shorter since
  const i = Math.max(0, Math.min(n - 1, Math.floor(finite(raw))));
  const go = (d: number) => {
    const next = loop ? (i + d + n) % n : Math.min(n - 1, Math.max(0, i + d));
    if (next !== i) {
      setI(next);
      setZoom(1);
      setRot(0);
    }
  };
  const touch = useRef<number | null>(null);
  if (!presence.mounted || n === 0) return null;
  const img = images[i];
  return (
    <Portal>
      {/* the dialog handles its own keys (arrows, zoom, Escape) */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={img.alt ? t("Image viewer: {1}", img.alt) : t("Image viewer")}
        tabIndex={-1}
        data-state={presence.state}
        onKeyDown={(e) => {
          const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
          if (e.key === "Escape") onOpenChange(false);
          else if (e.key === "ArrowRight") go(rtl ? -1 : 1);
          else if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
          else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(4, z + 0.5));
          else if (e.key === "-") setZoom((z) => Math.max(1, z - 0.5));
          else if (e.key === "r" || e.key === "R") setRot((r) => r + 90);
          else return;
          e.preventDefault();
        }}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null || zoom > 1) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
        className={merge(
          "sb sb-lightbox fixed inset-0 z-[1100] flex flex-col bg-overlay/90 outline-none",
          className,
          classNames?.base,
        )}
        style={styles?.base}
      >
        <div
          className={merge("flex items-center justify-between gap-2 p-3", classNames?.header)}
          style={styles?.header}
        >
          <span
            aria-live="polite"
            className={merge("ps-2 text-sm opacity-80 tabular-nums", classNames?.counter)}
            style={styles?.counter}
          >
            {n > 1 && `${i + 1} / ${n}`}
          </span>
          <div
            className={merge("flex items-center gap-2", classNames?.tools)}
            style={styles?.tools}
          >
            <button
              type="button"
              aria-label={t("Zoom out")}
              disabled={zoom <= 1}
              onClick={() => setZoom((z) => Math.max(1, z - 0.5))}
              className={merge(cx(tool), classNames?.tool)}
              style={styles?.tool}
            >
              <Icon name="minus" size={18} />
            </button>
            <button
              type="button"
              aria-label={t("Zoom in")}
              disabled={zoom >= 4}
              onClick={() => setZoom((z) => Math.min(4, z + 0.5))}
              className={merge(cx(tool), classNames?.tool)}
              style={styles?.tool}
            >
              <Icon name="plus" size={18} />
            </button>
            <button
              type="button"
              aria-label={t("Rotate")}
              onClick={() => setRot((r) => r + 90)}
              className={merge(cx(tool), classNames?.tool)}
              style={styles?.tool}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
            </button>
            <button
              type="button"
              aria-label={t("Close")}
              data-autofocus
              onClick={() => onOpenChange(false)}
              className={merge(cx(tool), classNames?.tool)}
              style={styles?.tool}
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div
          className={merge(
            "relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-14",
            classNames?.stage,
          )}
          style={styles?.stage}
          onClick={(e) => e.target === e.currentTarget && onOpenChange(false)}
        >
          <img
            key={img.src}
            src={img.src}
            alt={img.alt ?? ""}
            draggable={false}
            className={merge(
              "sb-lightbox-img max-h-full max-w-full object-contain transition-transform duration-200 select-none",
              classNames?.image,
            )}
            style={{ transform: `scale(${zoom}) rotate(${rot}deg)`, ...styles?.image }}
          />
          {n > 1 && (
            <>
              <button
                type="button"
                aria-label={t("Previous image")}
                disabled={!loop && i === 0}
                onClick={() => go(-1)}
                className={merge(
                  cx(tool, "absolute start-3 top-1/2 -translate-y-1/2"),
                  classNames?.previous,
                )}
                style={styles?.previous}
              >
                <Icon name="chevronLeft" size={20} className="rtl:rotate-180" />
              </button>
              <button
                type="button"
                aria-label={t("Next image")}
                disabled={!loop && i === n - 1}
                onClick={() => go(1)}
                className={merge(
                  cx(tool, "absolute end-3 top-1/2 -translate-y-1/2"),
                  classNames?.next,
                )}
                style={styles?.next}
              >
                <Icon name="chevronRight" size={20} className="rtl:rotate-180" />
              </button>
            </>
          )}
        </div>
        <div
          className={merge("min-h-12 p-3 text-center text-sm opacity-85", classNames?.caption)}
          style={styles?.caption}
        >
          {img.caption ?? img.alt}
        </div>
      </div>
    </Portal>
  );
}
