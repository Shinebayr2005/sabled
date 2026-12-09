import "../../styles/base.css";
import "./styles.css";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { cx } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { useLatest } from "../../hooks/useLatest";

/** Inner parts of Carousel that `classNames` can style. */
export type CarouselSlot = "base" | "viewport" | "slide" | "controls" | "dots";

export interface CarouselProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** One child per slide. */
  children: React.ReactNode;
  /** Current slide (the first visible one). */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Slides visible at once. Default 1. */
  slidesPerView?: number;
  /** Space between slides in px. Default 16. */
  gap?: number;
  /** Go back to the start after the last slide. */
  loop?: boolean;
  /** Advance every N ms. Pauses on hover, focus and with a pause button. */
  autoplay?: number;
  /** Previous/next arrows. Default true. */
  arrows?: boolean;
  /** Dot buttons under the slides. Default true. */
  dots?: boolean;
  orientation?: "horizontal" | "vertical";
  /** Required: what the carousel shows, e.g. "Featured products". */
  "aria-label": string;
  classNames?: Partial<Record<CarouselSlot, string>>;
}

const arrow =
  "absolute z-10 inline-flex size-9 items-center justify-center rounded-full border border-default-200 bg-content1/90 text-foreground shadow-md backdrop-blur transition hover:bg-content1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-0";

/**
 * Slides in a native scroll-snap track: swipe, trackpad and keyboard all
 * work, and nothing is hidden from screen readers. Optional autoplay with a
 * pause button (WCAG 2.2.2).
 */
const Carousel = forwardRef<HTMLDivElement, CarouselProps>(
  (
    {
      children,
      index,
      defaultIndex = 0,
      onIndexChange,
      slidesPerView = 1,
      gap = 16,
      loop = false,
      autoplay,
      arrows = true,
      dots = true,
      orientation = "horizontal",
      className,
      classNames,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const slides = React.Children.toArray(children);
    const count = slides.length;
    const last = Math.max(0, count - Math.floor(slidesPerView));
    const [cur, setCur] = useControllable(index, defaultIndex, onIndexChange);
    const track = useRef<HTMLDivElement>(null);
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const id = useId();
    const vertical = orientation === "vertical";
    const [paused, setPaused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const fromScroll = useRef(false);
    const curRef = useLatest(cur);
    const setLatest = useLatest(setCur);

    const scrollTo = useCallback(
      (i: number, smooth = true) => {
        const el = track.current?.children[i] as HTMLElement | undefined;
        const t = track.current;
        if (!el || !t) return;
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        const rtl = getComputedStyle(t).direction === "rtl";
        const pos = vertical
          ? el.offsetTop - t.offsetTop
          : rtl
            ? el.offsetLeft + el.offsetWidth - t.offsetWidth
            : el.offsetLeft - t.offsetLeft;
        t.scrollTo?.({
          [vertical ? "top" : "left"]: pos,
          behavior: smooth && !reduce ? "smooth" : "auto",
        });
      },
      [vertical],
    );

    // follow the index (unless the change came from the user scrolling)
    useEffect(() => {
      if (fromScroll.current) {
        fromScroll.current = false;
        return;
      }
      scrollTo(cur);
    }, [cur, scrollTo]);

    // update the index as the user scrolls
    useEffect(() => {
      const t = track.current;
      if (!t || typeof IntersectionObserver === "undefined") return;
      const io = new IntersectionObserver(
        (entries) => {
          const vis = entries.filter((e) => e.intersectionRatio > 0.6);
          if (!vis.length) return;
          const first = Math.min(...vis.map((e) => [...t.children].indexOf(e.target)));
          if (first >= 0 && first !== curRef.current) {
            fromScroll.current = true;
            setLatest.current(first);
          }
        },
        { root: t, threshold: [0.6] },
      );
      [...t.children].forEach((c) => io.observe(c));
      return () => io.disconnect();
    }, [count, curRef, setLatest]);

    const go = (i: number) => {
      const next = loop ? (i > last ? 0 : i < 0 ? last : i) : Math.min(last, Math.max(0, i));
      setCur(next);
      if (next === cur) scrollTo(next);
    };

    const running = !!autoplay && !paused && !hovered;
    useEffect(() => {
      if (!running) return;
      const t = setInterval(() => {
        const c = curRef.current;
        setLatest.current(c >= last ? 0 : c + 1);
      }, autoplay);
      return () => clearInterval(t);
    }, [running, autoplay, last, curRef, setLatest]);

    const basis = `calc((100% - ${gap * (slidesPerView - 1)}px) / ${slidesPerView})`;
    return (
      <div
        ref={root}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        className={cx("sb relative", className, classNames?.base)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHovered(false)}
        {...props}
      >
        {/* the track is a focusable scroll container: arrow keys move between slides */}
        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
        <div
          ref={track}
          id={`${id}-track`}
          aria-live={running ? "off" : "polite"}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          onKeyDown={(e) => {
            const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
            const prev = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
            const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
            if (e.key === prev) go(cur - 1);
            else if (e.key === next) go(cur + 1);
            else if (e.key === "Home") go(0);
            else if (e.key === "End") go(last);
            else return;
            e.preventDefault();
          }}
          className={cx(
            "sb-carousel flex snap-mandatory overflow-auto overscroll-contain rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            vertical ? "h-full snap-y flex-col" : "snap-x",
            classNames?.viewport,
          )}
          style={{ gap }}
        >
          {slides.map((s, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              className={cx("min-w-0 shrink-0 snap-start", classNames?.slide)}
              style={vertical ? { height: basis } : { width: basis }}
            >
              {s}
            </div>
          ))}
        </div>
        {arrows && count > slidesPerView && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              aria-controls={`${id}-track`}
              disabled={!loop && cur <= 0}
              onClick={() => go(cur - 1)}
              className={cx(
                arrow,
                vertical
                  ? "start-1/2 top-2 -translate-x-1/2 rtl:translate-x-1/2"
                  : "start-2 top-1/2 -translate-y-1/2",
              )}
            >
              <Icon
                name={vertical ? "chevronUp" : "chevronLeft"}
                size={18}
                className={vertical ? undefined : "rtl:rotate-180"}
              />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              aria-controls={`${id}-track`}
              disabled={!loop && cur >= last}
              onClick={() => go(cur + 1)}
              className={cx(
                arrow,
                vertical
                  ? "start-1/2 bottom-2 -translate-x-1/2 rtl:translate-x-1/2"
                  : "end-2 top-1/2 -translate-y-1/2",
              )}
            >
              <Icon
                name={vertical ? "chevronDown" : "chevronRight"}
                size={18}
                className={vertical ? undefined : "rtl:rotate-180"}
              />
            </button>
          </>
        )}
        {(dots || autoplay) && count > slidesPerView && (
          <div className={cx("mt-3 flex items-center justify-center gap-2", classNames?.controls)}>
            {autoplay && (
              <button
                type="button"
                aria-label={paused ? "Play slides" : "Pause slides"}
                onClick={() => setPaused(!paused)}
                className="inline-flex size-7 items-center justify-center rounded-full text-default-600 hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
              >
                {paused ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                    <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                    <path d="M3 1.5h2v9H3zM7 1.5h2v9H7z" fill="currentColor" />
                  </svg>
                )}
              </button>
            )}
            {dots && (
              <div
                role="group"
                aria-label="Choose slide"
                className={cx("flex items-center gap-1.5", classNames?.dots)}
              >
                {Array.from({ length: last + 1 }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === cur || undefined}
                    onClick={() => go(i)}
                    className={cx(
                      "h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                      i === cur ? "w-5 bg-primary" : "w-2 bg-default-300 hover:bg-default-400",
                    )}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  },
);
Carousel.displayName = "Carousel";
export default Carousel;
