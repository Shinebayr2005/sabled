import "../../styles/base.css";
import "./styles.css";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { useLatest } from "../../hooks/useLatest";

/** Inner parts of Carousel that `classNames` can style. */
export type CarouselSlot =
  "base" | "viewport" | "slide" | "arrow" | "controls" | "dots" | "thumbnails" | "thumbnail";

/** How slides move from one to the next. */
export type CarouselEffect = "slide" | "fade" | "cards" | "coverflow";

/** What shows the position under the slides. */
export type CarouselPagination = "dots" | "dynamic" | "fraction" | "progress" | "none";

/** Settings that change from a carousel width up (in px), like Swiper's breakpoints. */
export interface CarouselBreakpoint {
  slidesPerView?: number | "auto";
  gap?: number;
}

export interface CarouselProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** One child per slide. */
  children: React.ReactNode;
  /** Current slide (the first visible one, or the centred one with `centered`). */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /**
   * `slide` (default): a native scroll-snap track. `fade`: slides cross-fade.
   * `cards`: a stack you swipe through. `coverflow`: the current slide in
   * front with its neighbours turned away. The last three follow a drag.
   */
  effect?: CarouselEffect;
  /** Slides visible at once; fractions show a peek of the next one. `"auto"` keeps each slide's own width. Default 1. */
  slidesPerView?: number | "auto";
  /** Space between slides in px. Default 16. */
  gap?: number;
  /**
   * Settings from a carousel width up, e.g. `{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }`.
   * Measured on the carousel itself, so it also works in sidebars and cards.
   */
  breakpoints?: Record<number, CarouselBreakpoint>;
  /** Keep the current slide in the middle (slide effect). */
  centered?: boolean;
  /** Scroll freely without snapping to slides (slide effect). */
  freeMode?: boolean;
  /** Go round: after the last slide comes the first. */
  loop?: boolean;
  /** Advance every N ms. Pauses on hover and focus, and has a pause button. */
  autoplay?: number;
  /** A ring around the pause button that fills until the next slide. Default true. */
  autoplayProgress?: boolean;
  /** Previous/next arrows: `true` (default), `false`, or `"hover"` to show them on hover and focus only. */
  arrows?: boolean | "hover";
  /** Position indicator under the slides. Default `"dots"` (`"none"` with `thumbnails`). */
  pagination?: CarouselPagination;
  /** `false` hides the pagination, same as `pagination="none"`. */
  dots?: boolean;
  /** Scroll wheel and trackpad swipes move one slide at a time. */
  mousewheel?: boolean;
  /** Small previews under the slides, one per slide, that pick it when pressed. */
  thumbnails?: React.ReactNode[];
  orientation?: "horizontal" | "vertical";
  /** Required: what the carousel shows, e.g. "Featured products". */
  "aria-label": string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<CarouselSlot, string>>;
}

const arrowBase =
  "sb-press sb-press-sm absolute z-20 inline-flex size-10 items-center justify-center rounded-full border border-default-200/80 bg-content1/85 text-foreground shadow-md backdrop-blur-md hover:bg-content1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-0";

const RING = 2 * Math.PI * 13;

/** Settings for the current width: the largest breakpoint at or below it. */
function resolve(
  width: number,
  base: Required<CarouselBreakpoint>,
  breakpoints?: Record<number, CarouselBreakpoint>,
): Required<CarouselBreakpoint> {
  if (!breakpoints || !width) return base;
  const keys = Object.keys(breakpoints)
    .map(Number)
    .filter((k) => k <= width)
    .sort((a, b) => a - b);
  return keys.reduce((acc, k) => ({ ...acc, ...breakpoints[k] }), base);
}

/** Distance of slide i from the current one; with loop, the short way round. */
function offsetOf(i: number, cur: number, count: number, loop: boolean) {
  let o = i - cur;
  if (loop && count > 2) {
    if (o > count / 2) o -= count;
    else if (o < -count / 2) o += count;
  }
  return o;
}

/** Transform, stacking and opacity of a stacked slide `o` slides away from the current one. */
function stackedStyle(
  effect: Exclude<CarouselEffect, "slide">,
  o: number,
  vertical: boolean,
): React.CSSProperties {
  const a = Math.abs(o);
  const t = (v: string) => (vertical ? `translateY(${v})` : `translateX(${v})`);
  if (effect === "fade") return { opacity: Math.max(0, 1 - a), zIndex: Math.round(100 - a * 10) };
  if (effect === "cards") {
    if (o < 0)
      // swiped away: off to the side, tilted, fading
      return {
        transform: `${t(`${o * 115}%`)} rotate(${o * 10}deg)`,
        opacity: Math.max(0, 1 + o),
        zIndex: Math.round(100 + o * 10),
      };
    return {
      transform: `${t(`${o * 14}px`)} scale(${1 - Math.min(o, 4) * 0.06}) rotate(${Math.min(o, 4) * (vertical ? 0 : 2)}deg)`,
      opacity: o > 3 ? 0 : 1,
      zIndex: Math.round(100 - o * 10),
    };
  }
  // coverflow
  const rot = vertical ? `rotateX(${o * 38}deg)` : `rotateY(${-o * 38}deg)`;
  return {
    transform: `${t(`${o * 72}%`)} ${rot} scale(${1 - Math.min(a, 3) * 0.14})`,
    opacity: a > 2.6 ? 0 : 1,
    zIndex: Math.round(100 - a * 10),
    filter: a > 0.05 ? `brightness(${1 - Math.min(a, 2) * 0.18})` : undefined,
  };
}

/**
 * Slides with a choice of effects, pagination styles, breakpoints, autoplay,
 * thumbnails and wheel support. The slide effect is a native scroll-snap
 * track (swipe, trackpad, keyboard); the others stack the slides and follow a
 * drag. Arrow keys work on the focused track, autoplay has a pause button
 * (WCAG 2.2.2) and slides out of view are hidden from screen readers.
 */
const Carousel = forwardRef<HTMLDivElement, CarouselProps>(
  (
    {
      children,
      index,
      defaultIndex = 0,
      onIndexChange,
      effect = "slide",
      slidesPerView = 1,
      gap = 16,
      breakpoints,
      centered = false,
      freeMode = false,
      loop = false,
      autoplay,
      autoplayProgress = true,
      arrows = true,
      pagination: paginationProp,
      dots = true,
      mousewheel = false,
      thumbnails,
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
    const root = useRef<HTMLDivElement>(null);
    const track = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const id = useId();
    const vertical = orientation === "vertical";
    const stacked = effect !== "slide";
    const pagination: CarouselPagination =
      paginationProp ?? (!dots || thumbnails ? "none" : "dots");

    // breakpoints are measured on the carousel's own width
    const [width, setWidth] = useState(0);
    useLayoutEffect(() => {
      const el = root.current;
      if (!el || !breakpoints || typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
      ro.observe(el);
      return () => ro.disconnect();
    }, [breakpoints]);
    const view = resolve(width, { slidesPerView, gap }, breakpoints);
    const spv = view.slidesPerView;
    const space = view.gap;

    const perPage = spv === "auto" || centered || stacked ? 1 : Math.max(1, Math.floor(spv));
    const last = Math.max(0, count - perPage);
    const [cur, setCur] = useControllable(index, defaultIndex, onIndexChange);
    const curRef = useLatest(cur);
    const setLatest = useLatest(setCur);
    const fromScroll = useRef(false);
    const [atEnd, setAtEnd] = useState(false);

    const [paused, setPaused] = useState(false);
    const [hovered, setHovered] = useState(false);

    // ---- slide effect: native scroll ---------------------------------------
    const rtlOf = (el: HTMLElement) => getComputedStyle(el).direction === "rtl";
    /** Distance of a slide from where it would sit as the current one, in scroll direction. */
    const distance = useCallback(
      (el: HTMLElement, t: HTMLElement) => {
        const s = el.getBoundingClientRect();
        const r = t.getBoundingClientRect();
        const cs = getComputedStyle(t);
        if (vertical)
          return centered
            ? s.top + s.height / 2 - (r.top + r.height / 2)
            : s.top - (r.top + parseFloat(cs.paddingTop || "0"));
        if (centered) return s.left + s.width / 2 - (r.left + r.width / 2);
        return cs.direction === "rtl"
          ? r.right - parseFloat(cs.paddingRight || "0") - s.right
          : s.left - (r.left + parseFloat(cs.paddingLeft || "0"));
      },
      [vertical, centered],
    );
    const slideEls = () =>
      [...(track.current?.children ?? [])].filter(
        (c) => (c as HTMLElement).dataset.slide !== undefined,
      ) as HTMLElement[];

    /** Set while a scroll we started is running, so the dots don't flick through the slides on the way. */
    const seeking = useRef(false);
    const seekMoved = useRef(false);
    const settleSoon = useRef<(ms: number) => void>(() => {});
    const scrollTo = useCallback(
      (i: number, smooth = true) => {
        const t = track.current;
        const el = slideEls()[i];
        if (!t || !el) return;
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        const d = distance(el, t);
        // where the track will really stop (a slide near the end can't reach the start edge)
        const now = vertical ? t.scrollTop : t.scrollLeft;
        const max = vertical ? t.scrollHeight - t.clientHeight : t.scrollWidth - t.clientWidth;
        const rtl = !vertical && rtlOf(t);
        const want = now + (rtl && !centered ? -d : d);
        const to = rtl ? Math.min(0, Math.max(-max, want)) : Math.min(max, Math.max(0, want));
        if (Math.abs(to - now) < 1) {
          // nothing will scroll, so end any seek without re-measuring
          seeking.current = false;
          t.style.scrollSnapType = "";
          return;
        }
        // the seek ends when this scroll stops (scrollend, or a quiet moment)
        seeking.current = true;
        seekMoved.current = false;
        // absolute, so a second call during the glide aims at the same place
        const by = vertical ? { top: to } : { left: to };
        t.scrollTo?.({ ...by, behavior: smooth && !reduce ? "smooth" : "auto" });
      },

      [distance, vertical, centered],
    );

    // follow the index (unless the change came from the user scrolling)
    useEffect(() => {
      if (stacked) return;
      if (fromScroll.current) {
        fromScroll.current = false;
        return;
      }
      scrollTo(cur);
    }, [cur, scrollTo, stacked]);

    // update the index while the user scrolls: the slide nearest its resting place
    useEffect(() => {
      const t = track.current;
      if (!t || stacked) return;
      let frame = 0;
      let idle = 0;
      const hasScrollEnd = "onscrollend" in t;
      const measure = () => {
        const els = slideEls();
        if (!els.length) return;
        let best = 0;
        let min = Infinity;
        els.forEach((el, i) => {
          const d = Math.abs(distance(el, t));
          if (d < min) [min, best] = [d, i];
        });
        const max = vertical ? t.scrollHeight - t.clientHeight : t.scrollWidth - t.clientWidth;
        const pos = Math.abs(vertical ? t.scrollTop : t.scrollLeft);
        const end = max > 0 && pos >= max - 2;
        setAtEnd(end);
        if (end && !centered) best = Math.max(best, Math.min(last, els.length - 1));
        best = Math.min(best, last);
        if (best !== curRef.current) {
          fromScroll.current = true;
          setLatest.current(best);
        }
      };
      // the scroll has stopped: snapping comes back after a mouse drag, the index follows
      const done = () => {
        // a late scrollend from an earlier scroll must not end a seek that hasn't moved yet
        if (seeking.current && !seekMoved.current) return;
        if (mouseDrag.current?.moved) return; // the pointer is still holding the track
        clearTimeout(idle);
        seeking.current = false;
        t.style.scrollSnapType = "";
        measure();
      };
      settleSoon.current = (ms) => {
        clearTimeout(idle);
        idle = window.setTimeout(done, ms);
      };
      const on = () => {
        seekMoved.current = true;
        // browsers without scrollend: a quiet moment ends the scroll
        if (!hasScrollEnd) settleSoon.current(250);
        if (seeking.current) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(measure);
      };
      t.addEventListener("scroll", on, { passive: true });
      t.addEventListener("scrollend", done);
      return () => {
        cancelAnimationFrame(frame);
        clearTimeout(idle);
        t.removeEventListener("scroll", on);
        t.removeEventListener("scrollend", done);
      };
    }, [stacked, distance, vertical, centered, last, curRef, setLatest, count]);

    // centred: room before the first and after the last slide so they can centre
    const [pad, setPad] = useState<[number, number]>([0, 0]);
    useLayoutEffect(() => {
      const t = track.current;
      if (!t || stacked || !centered || typeof ResizeObserver === "undefined") return;
      const measure = () => {
        const els = slideEls();
        if (!els.length) return;
        const size = (el: HTMLElement) => (vertical ? el.offsetHeight : el.offsetWidth);
        const box = vertical ? t.clientHeight : t.clientWidth;
        setPad([
          Math.max(0, (box - size(els[0])) / 2 - space),
          Math.max(0, (box - size(els[els.length - 1])) / 2 - space),
        ]);
      };
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(t);
      return () => ro.disconnect();
    }, [stacked, centered, vertical, space, spv, count]);

    // ---- moving ------------------------------------------------------------
    const go = useCallback(
      (i: number) => {
        const next = loop ? (i > last ? 0 : i < 0 ? last : i) : Math.min(last, Math.max(0, i));
        setLatest.current(next);
        if (next === curRef.current && !stacked) scrollTo(next);
      },
      [loop, last, stacked, scrollTo, curRef, setLatest],
    );
    const goRef = useLatest(go);
    const canPrev = loop || cur > 0;
    const canNext = loop || (stacked ? cur < last : cur < last && !(spv === "auto" && atEnd));

    // ---- stacked effects: drag ---------------------------------------------
    const [drag, setDrag] = useState(0); // in slides; negative = towards next
    const dragState = useRef<{ start: number; size: number; moved: boolean; id: number } | null>(
      null,
    );
    // slide effect: touch and trackpads scroll natively; a mouse drags the track
    const mouseDrag = useRef<{
      start: number;
      scroll: number;
      from: number;
      moved: boolean;
      id: number;
    } | null>(null);
    const [mouseDragging, setMouseDragging] = useState(false);
    const swallowClick = () => {
      // keep the click that ends a drag from pressing links inside the slide
      const stop = (ev: Event) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      window.addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 0);
    };
    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!stacked) {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        const t = e.currentTarget;
        mouseDrag.current = {
          start: vertical ? e.clientY : e.clientX,
          scroll: vertical ? t.scrollTop : t.scrollLeft,
          from: cur,
          moved: false,
          id: e.pointerId,
        };
        return;
      }
      if (e.button !== 0 || count < 2) return;
      const size = vertical ? e.currentTarget.offsetHeight : e.currentTarget.offsetWidth;
      dragState.current = {
        start: vertical ? e.clientY : e.clientX,
        size: size || 1,
        moved: false,
        id: e.pointerId,
      };
    };
    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const m = mouseDrag.current;
      if (m && m.id === e.pointerId) {
        const t = e.currentTarget;
        const delta = (vertical ? e.clientY : e.clientX) - m.start;
        if (!m.moved && Math.abs(delta) > 5) {
          m.moved = true;
          seeking.current = false;
          t.setPointerCapture?.(e.pointerId);
          t.style.scrollSnapType = "none"; // follow the pointer exactly
          setMouseDragging(true);
        }
        if (!m.moved) return;
        if (vertical) t.scrollTop = m.scroll - delta;
        else t.scrollLeft = m.scroll - delta;
        return;
      }
      const d = dragState.current;
      if (!d || d.id !== e.pointerId) return;
      let delta = (vertical ? e.clientY : e.clientX) - d.start;
      if (!vertical && rtlOf(e.currentTarget)) delta = -delta;
      if (!d.moved && Math.abs(delta) > 6) {
        d.moved = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }
      if (!d.moved) return;
      let frac = delta / d.size;
      // resist past the ends
      if (!loop && ((cur === 0 && frac > 0) || (cur === last && frac < 0))) frac *= 0.3;
      setDrag(Math.max(-1, Math.min(1, frac)));
    };
    const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
      const m = mouseDrag.current;
      if (m && m.id === e.pointerId) {
        mouseDrag.current = null;
        if (!m.moved) return;
        setMouseDragging(false);
        swallowClick();
        let delta = (vertical ? e.clientY : e.clientX) - m.start;
        if (!vertical && rtlOf(e.currentTarget)) delta = -delta;
        if (freeMode) {
          e.currentTarget.style.scrollSnapType = "";
          return;
        }
        // land on the nearest slide; a short flick still moves one
        const t = e.currentTarget;
        const els = slideEls();
        let near = curRef.current;
        let min = Infinity;
        els.forEach((el, i) => {
          const dd = Math.abs(distance(el, t));
          if (dd < min) [min, near] = [dd, i];
        });
        if (near === m.from && Math.abs(delta) > 40) near = m.from + (delta < 0 ? 1 : -1);
        near = Math.min(last, Math.max(0, near));
        fromScroll.current = false;
        setLatest.current(near);
        scrollTo(near);
        return;
      }
      const d = dragState.current;
      if (!d || d.id !== e.pointerId) return;
      dragState.current = null;
      if (d.moved) {
        if (drag < -0.18) go(cur + 1);
        else if (drag > 0.18) go(cur - 1);
        swallowClick();
      }
      setDrag(0);
    };

    // stacked slides out of view can't be reached by keyboard or screen readers
    const stackRefs = useRef<(HTMLDivElement | null)[]>([]);
    useEffect(() => {
      if (!stacked) return;
      stackRefs.current.forEach((el, i) => {
        if (el) el.inert = i !== cur;
      });
    }, [stacked, cur, count]);

    // ---- wheel ---------------------------------------------------------------
    useEffect(() => {
      const el = root.current;
      if (!el || !mousewheel) return;
      let lock = 0;
      const on = (e: WheelEvent) => {
        const delta = vertical
          ? e.deltaY
          : Math.abs(e.deltaX) > Math.abs(e.deltaY)
            ? e.deltaX
            : e.deltaY;
        if (Math.abs(delta) < 8) return;
        const c = curRef.current;
        const dir = delta > 0 ? 1 : -1;
        // at the ends the page scrolls on, unless the carousel goes round
        if (!loop && ((dir > 0 && c >= last) || (dir < 0 && c <= 0))) return;
        e.preventDefault();
        if (e.timeStamp < lock) return;
        lock = e.timeStamp + 480;
        goRef.current(c + dir);
      };
      el.addEventListener("wheel", on, { passive: false });
      return () => el.removeEventListener("wheel", on);
    }, [mousewheel, vertical, loop, last, curRef, goRef]);

    // ---- autoplay ------------------------------------------------------------
    const running = !!autoplay && !paused && !hovered && drag === 0;
    useEffect(() => {
      if (!running) return;
      // one timer per slide, so a manual move restarts the wait
      const t = setTimeout(() => {
        const c = curRef.current;
        setLatest.current(c >= last ? 0 : c + 1);
      }, autoplay);
      return () => clearTimeout(t);
    }, [running, autoplay, last, cur, curRef, setLatest]);

    // keep the current thumbnail in view
    const thumbsRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
      const box = thumbsRef.current;
      const el = box?.children[cur] as HTMLElement | undefined;
      if (!box || !el) return;
      const left = el.offsetLeft - box.offsetLeft;
      if (left < box.scrollLeft || left + el.offsetWidth > box.scrollLeft + box.clientWidth)
        box.scrollTo?.({
          left: left - box.clientWidth / 2 + el.offsetWidth / 2,
          behavior: "smooth",
        });
    }, [cur]);

    const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      const rtl = rtlOf(e.currentTarget);
      const prev = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
      const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
      if (e.key === prev) go(cur - 1);
      else if (e.key === next) go(cur + 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(last);
      else return;
      e.preventDefault();
    };

    // ---- layout --------------------------------------------------------------
    const basis = spv === "auto" ? undefined : `calc((100% - ${space * (spv - 1)}px) / ${spv})`;
    const coverSize = typeof spv === "number" && spv > 1 ? `${100 / spv}%` : "62%";
    const total = last + 1;
    const showArrows = arrows !== false && count > 1 && (stacked || last > 0 || spv === "auto");
    const hoverArrows = arrows === "hover";

    return (
      <div
        ref={root}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        data-effect={effect}
        // vertical: give the carousel a height (e.g. className="h-72"); the slides fill what the controls leave
        className={cx(
          "sb group/carousel relative",
          vertical && "flex flex-col",
          className,
          classNames?.base,
        )}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHovered(false)}
        {...props}
      >
        <div className={cx("relative", vertical && "min-h-0 flex-1")}>
          {/* the track is focusable: arrow keys move between slides */}
          {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
          <div
            ref={track}
            id={`${id}-track`}
            aria-live={running ? "off" : "polite"}
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            data-dragging={drag !== 0 || mouseDragging || undefined}
            onDragStart={(e) => !stacked && e.preventDefault()}
            className={cx(
              "sb-carousel-track rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              stacked
                ? cx(
                    "isolate grid select-none",
                    vertical ? "h-full touch-pan-x [&>*]:min-h-0" : "touch-pan-y",
                    effect === "coverflow" ? "overflow-hidden py-2 [perspective:1200px]" : "",
                    effect === "cards" && (vertical ? "pb-12" : "pe-12"),
                  )
                : cx(
                    // a 4px inset (pulled back with margins) so slide borders and shadows aren't cut
                    "sb-carousel flex overflow-auto overscroll-contain -m-1 scroll-p-1 p-1",
                    !freeMode && "snap-mandatory",
                    vertical ? "h-[calc(100%+0.5rem)] flex-col snap-y" : "snap-x",
                    "[@media(pointer:fine)]:cursor-grab data-[dragging]:cursor-grabbing data-[dragging]:select-none",
                  ),
              classNames?.viewport,
            )}
            // inline, so an app-wide scrollbar style cannot bring the bar back
            style={stacked ? undefined : { gap: space, scrollbarWidth: "none" }}
          >
            {!stacked && centered && (
              <div
                aria-hidden
                className="shrink-0"
                style={vertical ? { height: pad[0] } : { width: pad[0] }}
              />
            )}
            {slides.map((s, i) => {
              const o = stacked ? offsetOf(i, cur, count, loop) + drag : 0;
              return (
                // coverflow neighbours are also reachable with the arrow keys on the track

                <div
                  key={i}
                  data-slide=""
                  data-current={i === cur || undefined}
                  aria-hidden={(stacked && i !== cur) || undefined}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}`}
                  className={cx(
                    "min-w-0",
                    stacked
                      ? cx(
                          "sb-carousel-stacked [grid-area:1/1]",
                          effect === "coverflow" && "justify-self-center",
                          effect === "coverflow" && i !== cur && "cursor-pointer",
                        )
                      : cx("shrink-0", !freeMode && (centered ? "snap-center" : "snap-start")),
                    classNames?.slide,
                  )}
                  style={
                    stacked
                      ? {
                          ...stackedStyle(effect, o, vertical),
                          width: effect === "coverflow" && !vertical ? coverSize : undefined,
                          height: effect === "coverflow" && vertical ? coverSize : undefined,
                        }
                      : basis
                        ? vertical
                          ? { height: basis }
                          : { width: basis }
                        : undefined
                  }
                  onClick={
                    effect === "coverflow" && i !== cur
                      ? (e) => {
                          e.preventDefault();
                          go(i);
                        }
                      : undefined
                  }
                >
                  {stacked ? (
                    // inert on the content only, so a coverflow neighbour still takes the press
                    <div
                      className="contents"
                      ref={(el) => {
                        stackRefs.current[i] = el;
                      }}
                    >
                      {s}
                    </div>
                  ) : (
                    s
                  )}
                </div>
              );
            })}
            {!stacked && centered && (
              <div
                aria-hidden
                className="shrink-0"
                style={vertical ? { height: pad[1] } : { width: pad[1] }}
              />
            )}
          </div>

          {showArrows && (
            <>
              <button
                type="button"
                aria-label="Previous slide"
                aria-controls={`${id}-track`}
                disabled={!canPrev}
                onClick={() => go(cur - 1)}
                className={cx(
                  arrowBase,
                  hoverArrows &&
                    "opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100",
                  vertical
                    ? "start-1/2 top-3 -translate-x-1/2 rtl:translate-x-1/2"
                    : "start-3 top-1/2 -translate-y-1/2",
                  classNames?.arrow,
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
                disabled={!canNext}
                onClick={() => go(cur + 1)}
                className={cx(
                  arrowBase,
                  hoverArrows &&
                    "opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100",
                  vertical
                    ? "start-1/2 bottom-3 -translate-x-1/2 rtl:translate-x-1/2"
                    : "end-3 top-1/2 -translate-y-1/2",
                  classNames?.arrow,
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
        </div>

        {(pagination !== "none" || autoplay) && total > 1 && (
          <div className={cx("mt-3 flex items-center justify-center gap-3", classNames?.controls)}>
            {autoplay && (
              <button
                type="button"
                aria-label={paused ? "Play slides" : "Pause slides"}
                onClick={() => setPaused(!paused)}
                className="sb-press sb-press-sm relative inline-flex size-8 shrink-0 items-center justify-center rounded-full text-default-600 hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
              >
                {autoplayProgress && (
                  <svg aria-hidden viewBox="0 0 32 32" className="absolute inset-0 -rotate-90">
                    <circle
                      cx="16"
                      cy="16"
                      r="13"
                      fill="none"
                      strokeWidth="2"
                      className="stroke-default-200"
                    />
                    {running && (
                      <circle
                        key={cur}
                        cx="16"
                        cy="16"
                        r="13"
                        fill="none"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray={RING}
                        className="sb-carousel-ring stroke-primary"
                        style={
                          {
                            animationDuration: `${autoplay}ms`,
                            "--sb-ring": RING,
                          } as React.CSSProperties
                        }
                      />
                    )}
                  </svg>
                )}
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

            {pagination === "dots" && (
              <div
                role="group"
                aria-label="Choose slide"
                className={cx("flex items-center gap-1.5", classNames?.dots)}
              >
                {Array.from({ length: total }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === cur || undefined}
                    onClick={() => go(i)}
                    className={cx(
                      "sb-press h-2 rounded-full transition-[width,background-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                      i === cur ? "w-6 bg-primary" : "w-2 bg-default-300 hover:bg-default-400",
                    )}
                  />
                ))}
              </div>
            )}

            {pagination === "dynamic" && (
              <div
                role="group"
                aria-label="Choose slide"
                className={cx("relative h-3 w-[4.375rem] overflow-hidden", classNames?.dots)}
              >
                {/* the strip slides so the current dot sits in the middle; 14px per dot */}
                <div
                  className="absolute inset-y-0 start-0 flex items-center gap-1.5 transition-transform duration-300 ease-out [transform:translateX(var(--sb-x))] rtl:[transform:translateX(calc(var(--sb-x)*-1))]"
                  style={{ "--sb-x": `${31 - cur * 14}px` } as React.CSSProperties}
                >
                  {Array.from({ length: total }, (_, i) => {
                    const d = Math.abs(i - cur);
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Go to slide ${i + 1}`}
                        aria-current={i === cur || undefined}
                        tabIndex={d > 2 ? -1 : undefined}
                        onClick={() => go(i)}
                        className={cx(
                          "size-2 shrink-0 rounded-full transition-[scale,background-color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                          i === cur ? "bg-primary" : "bg-default-300 hover:bg-default-400",
                        )}
                        style={{
                          scale: d === 0 ? 1 : d === 1 ? 0.8 : d === 2 ? 0.55 : 0.3,
                          opacity: d > 2 ? 0 : 1,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {pagination === "fraction" && (
              <span
                className={cx(
                  "min-w-12 text-center text-sm font-medium tabular-nums text-default-600",
                  classNames?.dots,
                )}
              >
                <span className="text-foreground">{cur + 1}</span> / {total}
              </span>
            )}

            {pagination === "progress" && (
              <div
                role="progressbar"
                aria-label="Slide"
                aria-valuemin={1}
                aria-valuemax={total}
                aria-valuenow={cur + 1}
                className={cx(
                  "h-1 flex-1 overflow-hidden rounded-full bg-default-200",
                  classNames?.dots,
                )}
              >
                <div
                  className="h-full origin-left rounded-full bg-primary transition-[scale] duration-500 ease-out rtl:origin-right"
                  style={{ scale: `${(cur + 1) / total} 1` }}
                />
              </div>
            )}
          </div>
        )}

        {thumbnails && thumbnails.length > 0 && (
          <div
            ref={thumbsRef}
            style={{ scrollbarWidth: "none" }}
            role="group"
            aria-label="Choose slide"
            className={cx(
              "sb-carousel mt-3 flex gap-2 overflow-x-auto p-0.5",
              classNames?.thumbnails,
            )}
          >
            {thumbnails.slice(0, count).map((t, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === cur || undefined}
                onClick={() => go(Math.min(i, last))}
                className={cx(
                  "sb-press relative h-14 w-20 shrink-0 overflow-hidden rounded-lg opacity-55 ring-2 ring-transparent ring-offset-2 ring-offset-background hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  i === cur && "opacity-100 ring-primary",
                  classNames?.thumbnail,
                )}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  },
);
Carousel.displayName = "Carousel";
export default Carousel;
