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
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { useLatest } from "../../hooks/useLatest";
import { useKeepFocus } from "../../hooks/useKeepFocus";
import { announce } from "../../utils/announce";
import { t as word, useWords } from "../../utils/locale";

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
  /** Scroll freely without snapping to slides; a mouse throw coasts on and slows down (slide effect). */
  freeMode?: boolean;
  /** Go round: after the last slide comes the first, gliding on without rewinding. */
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
  styles?: Partial<Record<CarouselSlot, React.CSSProperties>>;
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
      styles,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    useWords();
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
    // loop on the slide effect: copies of the slides at both ends, so going
    // round glides on to the next slide instead of rewinding through them all
    const cloned = loop && !stacked && count > 1;
    const k = cloned ? (spv === "auto" ? count : Math.min(count, Math.ceil(spv) + 1)) : 0;
    const last = cloned ? count - 1 : Math.max(0, count - perPage);
    const [cur, setCur] = useControllable(index, defaultIndex, onIndexChange);
    const curRef = useLatest(cur);
    const setLatest = useLatest(setCur);
    // the index the track already rests on (set by scrolling or by aimAt): the
    // index effect skips its scroll for that index only, so a stale mark can
    // never swallow a later move (e.g. a dot clicked right after a glide)
    const fromScroll = useRef<number | null>(null);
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
    /** The slides in the track, loop copies included: their positions are "dom" indices. */
    const slideEls = () =>
      [...(track.current?.children ?? [])].filter((c) => {
        const d = (c as HTMLElement).dataset;
        return d.slide !== undefined || d.clone !== undefined;
      }) as HTMLElement[];
    const realOf = (dom: number) => (((dom - k) % count) + count) % count;
    const getPos = (t: HTMLElement) => (vertical ? t.scrollTop : t.scrollLeft);
    const setPos = (t: HTMLElement, v: number) => {
      if (vertical) t.scrollTop = v;
      else t.scrollLeft = v;
    };
    /** How far the track must scroll (scrollLeft/scrollTop units) to bring a slide to rest. */
    const shift = (el: HTMLElement, t: HTMLElement) => {
      const d = distance(el, t);
      return !vertical && !centered && rtlOf(t) ? -d : d;
    };
    /** The dom index of the slide nearest its resting place. */
    const nearest = (t: HTMLElement) => {
      let best = 0;
      let min = Infinity;
      slideEls().forEach((el, i) => {
        const d = Math.abs(distance(el, t));
        if (d < min) [min, best] = [d, i];
      });
      return best;
    };
    /** Loop: one round of real slides, as a signed scroll length. */
    const roundOf = (t: HTMLElement) => {
      const els = slideEls();
      const a = els[k];
      const b = els[k + count];
      return cloned && a && b
        ? { start: getPos(t) + shift(a, t), len: shift(b, t) - shift(a, t) }
        : null;
    };
    /** Loop: how much to move a scroll position by to show the same picture on the real slides. */
    const wrapBy = (t: HTMLElement, pos: number) => {
      const r = roundOf(t);
      if (!r || !r.len) return 0;
      const L = Math.abs(r.len);
      const u = (pos - r.start) * Math.sign(r.len);
      return u < -1 ? r.len : u > L - 1 ? -r.len : 0;
    };
    /** Move the track instantly, without snapping on the way. */
    const jump = (t: HTMLElement, by: number) => {
      if (!by) return;
      const snap = t.style.scrollSnapType;
      t.style.scrollSnapType = "none";
      setPos(t, getPos(t) + by);
      t.style.scrollSnapType = snap;
    };
    const atMax = (t: HTMLElement) => {
      const max = vertical ? t.scrollHeight - t.clientHeight : t.scrollWidth - t.clientWidth;
      return max > 0 && Math.abs(getPos(t)) >= max - 2;
    };
    /** Where the track is, in (fractional) real slides: 2.5 is halfway from the third to the fourth. */
    const progressOf = (t: HTMLElement) => {
      const els = slideEls();
      const n = nearest(t);
      const nb = els[n + 1] ? n + 1 : n - 1;
      const sn = els[n] ? shift(els[n], t) : 0;
      const step = els[nb] ? (shift(els[nb], t) - sn) * (nb > n ? 1 : -1) : 0;
      const p = n - (step ? sn / step : 0) - k;
      if (cloned) return ((p % count) + count) % count;
      return !centered && atMax(t) ? last : Math.min(last, Math.max(0, p));
    };

    // the pagination follows the track as it moves, painted straight onto the
    // dots (no re-render per frame); `live` turns their transitions off while
    // they track a drag or scroll, so they glide only between resting places
    const pagerRef = useRef<HTMLDivElement>(null);
    const paint = (p: number, live: boolean) => {
      const g = pagerRef.current;
      if (!g) return;
      if (live) g.dataset.live = "";
      else delete g.dataset.live;
      const n = last + 1;
      const dist = (i: number) => {
        const d = Math.abs(p - i);
        return cloned ? Math.min(d, n - d) : d;
      };
      const tint = (w: number) =>
        w > 0.01
          ? `color-mix(in oklab, var(--color-primary) ${Math.round(w * 100)}%, var(--color-default-300))`
          : "";
      const kind = g.dataset.kind;
      if (kind === "progress") {
        (g.firstElementChild as HTMLElement).style.scale = `${Math.min(1, (p + 1) / n)} 1`;
        return;
      }
      if (kind === "dynamic") {
        const strip = g.firstElementChild as HTMLElement;
        strip.style.setProperty("--sb-x", `${31 - Math.min(p, last) * 14}px`);
        [...strip.children].forEach((el, i) => {
          const b = el as HTMLElement;
          const d = dist(i);
          b.style.scale = String(
            d <= 1
              ? 1 - 0.2 * d
              : d <= 2
                ? 0.8 - 0.25 * (d - 1)
                : Math.max(0.3, 0.55 - 0.25 * (d - 2)),
          );
          b.style.opacity = String(Math.min(1, Math.max(0, 3 - d)));
          b.style.backgroundColor = tint(1 - d);
        });
        return;
      }
      [...g.children].forEach((el, i) => {
        const b = el as HTMLElement;
        const w = Math.max(0, 1 - dist(i));
        b.style.width = `${8 + 16 * w}px`;
        b.style.backgroundColor = tint(w);
      });
    };

    /** Set while a scroll we started is running, so the dots don't flick through the slides on the way. */
    const seeking = useRef(false);
    const seekMoved = useRef(false);
    const lastAim = useRef<number | null>(null);
    const seekTo = useRef(0); // the scroll position the seek ends at
    const coasting = useRef(0); // free mode: the momentum frame after a mouse drag
    const settleSoon = useRef<(ms: number) => void>(() => {});
    const paintRef = useLatest(paint);
    const scrollTo = useCallback(
      (i: number, smooth = true) => {
        const t = track.current;
        const el = slideEls()[i];
        if (!t || !el) return;
        paintRef.current(cloned ? realOf(i) : Math.min(i, last), false);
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
        lastAim.current = i;
        seekTo.current = to;
        // absolute, so a second call during the glide aims at the same place
        const by = vertical ? { top: to } : { left: to };
        t.scrollTo?.({ ...by, behavior: smooth && !reduce ? "smooth" : "auto" });
      },

      // eslint-disable-next-line react-hooks/exhaustive-deps
      [distance, vertical, centered, cloned, k, count, last],
    );

    // follow the index (unless the change came from the user scrolling)
    // The mark is read as the index is drawn: by the time the effect runs the
    // track may have scrolled on and marked the next one, and this index would
    // look like a new aim and pull the track back.
    const rests = useRef(false);
    useLayoutEffect(() => {
      rests.current = fromScroll.current === cur;
      fromScroll.current = null;
    }, [cur, scrollTo, stacked, k]);
    useEffect(() => {
      if (stacked || rests.current) return;
      scrollTo(cur + k);
    }, [cur, scrollTo, stacked, k]);

    // paint the pagination for where the track starts
    useLayoutEffect(() => {
      if (!stacked) paintRef.current(curRef.current, false);
    }, [stacked, paginationProp, dots, last, curRef, paintRef]);

    // loop: start on the real slides, past the copies in front
    useLayoutEffect(() => {
      const t = track.current;
      const el = slideEls()[curRef.current + k];
      if (t && cloned && el) jump(t, shift(el, t));
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cloned, k, count]);

    // update the index while the user scrolls: the slide nearest its resting place
    useEffect(() => {
      const t = track.current;
      if (!t || stacked) return;
      let frame = 0;
      let idle = 0;
      let stoppedAt = NaN;
      const hasScrollEnd = "onscrollend" in t;
      const follow = (i: number) => {
        if (i !== curRef.current) fromScroll.current = i;
        // the index already drawn, but another one is on its way to be: take that back
        else if (fromScroll.current !== null) fromScroll.current = null;
        else return;
        setLatest.current(i);
      };
      const measure = () => {
        const els = slideEls();
        if (!els.length) return;
        let best = nearest(t);
        if (cloned) {
          setAtEnd(false);
          best = realOf(best);
          follow(best);
          return;
        }
        const max = vertical ? t.scrollHeight - t.clientHeight : t.scrollWidth - t.clientWidth;
        const pos = Math.abs(vertical ? t.scrollTop : t.scrollLeft);
        const end = max > 0 && pos >= max - 2;
        setAtEnd(end);
        if (end && !centered) best = Math.max(best, Math.min(last, els.length - 1));
        best = Math.min(best, last);
        follow(best);
      };
      // the scroll has stopped: snapping comes back after a mouse drag, the index follows
      const done = () => {
        // a late scrollend from an earlier scroll must not end a seek that hasn't moved yet
        if (seeking.current && !seekMoved.current) return;
        if (mouseDrag.current?.moved || coasting.current) return; // still moving
        // short of its aim: an earlier scroll ended, and this one goes on. It is
        // over once the track stands still (the user may have taken it over).
        const pos = getPos(t);
        if (seeking.current && Math.abs(pos - seekTo.current) > 2 && pos !== stoppedAt) {
          stoppedAt = pos;
          settleSoon.current(100);
          return;
        }
        stoppedAt = NaN;
        clearTimeout(idle);
        seeking.current = false;
        t.style.scrollSnapType = "";
        // loop: resting on a copy, so step onto the real slide that looks the same
        const r = roundOf(t);
        if (r) {
          const n = nearest(t);
          jump(t, n < k ? r.len : n >= k + count ? -r.len : 0);
        }
        measure();
        paintRef.current(progressOf(t), false);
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
        // free mode: a scroll that runs into the copies carries on round
        if (freeMode && cloned && !mouseDrag.current?.moved && !coasting.current)
          jump(t, wrapBy(t, getPos(t)));
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          measure();
          paintRef.current(progressOf(t), true);
        });
      };
      t.addEventListener("scroll", on, { passive: true });
      t.addEventListener("scrollend", done);
      return () => {
        cancelAnimationFrame(frame);
        clearTimeout(idle);
        t.removeEventListener("scroll", on);
        t.removeEventListener("scrollend", done);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stacked, distance, vertical, centered, last, curRef, setLatest, count, k, freeMode]);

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
    /** Glide to a dom slide and make its real slide current. */
    const aimAt = (dom: number) => {
      const real = cloned ? realOf(dom) : dom;
      // this scroll is ours: the index effect must not start another one
      if (real !== curRef.current) fromScroll.current = real;
      setLatest.current(real);
      scrollTo(dom);
    };
    /** Free mode: keep moving after a mouse drag, slowing down like a thrown card. */
    const coast = (t: HTMLElement, v: number) => {
      cancelAnimationFrame(coasting.current);
      coasting.current = 0;
      if (Math.abs(v) < 0.05 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
        return;
      let then = performance.now();
      const step = (now: number) => {
        const dt = Math.min(32, Math.max(1, now - then));
        then = now;
        v *= Math.exp(-dt / 325);
        const before = getPos(t);
        let pos = before + v * dt;
        pos += wrapBy(t, pos);
        setPos(t, pos);
        // slow enough, or stopped by an end
        if (Math.abs(v) < 0.02 || (!cloned && Math.abs(getPos(t) - before) < 0.1)) {
          coasting.current = 0;
          t.dispatchEvent(new Event("scrollend"));
          return;
        }
        coasting.current = requestAnimationFrame(step);
      };
      coasting.current = requestAnimationFrame(step);
    };
    useEffect(() => () => cancelAnimationFrame(coasting.current), []);
    const go = useCallback(
      (i: number) => {
        const t = track.current;
        if (cloned && t) {
          // the copy of the target that is the shortest way from here
          const real = ((i % count) + count) % count;
          const from = seeking.current && lastAim.current !== null ? lastAim.current : nearest(t);
          let dom = real + k;
          for (const d of [dom - count, dom + count])
            if (d >= 0 && d < count + 2 * k && Math.abs(d - from) < Math.abs(dom - from)) dom = d;
          aimAt(dom);
          return;
        }
        const next = loop ? (i > last ? 0 : i < 0 ? last : i) : Math.min(last, Math.max(0, i));
        setLatest.current(next);
        if (next === curRef.current && !stacked) scrollTo(next);
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [loop, last, stacked, scrollTo, curRef, setLatest, cloned, count, k],
    );
    const goRef = useLatest(go);
    /** go() for a control: the slides only scroll, so say where it went. */
    const goTo = (i: number) => {
      const to = loop ? ((i % total) + total) % total : Math.min(last, Math.max(0, i));
      if (to !== cur) announce(word("{1} of {2}", to + 1, total));
      go(i);
    };
    const canPrev = loop || cur > 0;
    const arrowRefs = useRef<(HTMLButtonElement | null)[]>([]);
    useKeepFocus(root, (lost) => {
      const at = arrowRefs.current.indexOf(lost);
      return at < 0 ? null : arrowRefs.current[1 - at];
    });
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
      from: number; // dom index
      moved: boolean;
      id: number;
      trail: [number, number][]; // recent [time, position], for the throw speed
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
        const t = e.currentTarget;
        // a press catches a coasting track
        if (coasting.current) {
          cancelAnimationFrame(coasting.current);
          coasting.current = 0;
        }
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        mouseDrag.current = {
          start: vertical ? e.clientY : e.clientX,
          scroll: getPos(t),
          from: nearest(t),
          moved: false,
          id: e.pointerId,
          trail: [],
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
        let pos = m.scroll - delta;
        // loop: dragging into the copies carries on round
        const by = wrapBy(t, pos);
        if (by) {
          m.scroll += by;
          pos += by;
          // the slide the drag began on, seen from the new round
          m.from += Math.sign(by) === Math.sign(roundOf(t)!.len) ? count : -count;
          m.trail = m.trail.map(([at, p]) => [at, p + by]);
        }
        setPos(t, pos);
        m.trail.push([e.timeStamp, m.scroll - delta]);
        while (m.trail.length > 2 && e.timeStamp - m.trail[0][0] > 100) m.trail.shift();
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
        const t = e.currentTarget;
        if (freeMode) {
          t.style.scrollSnapType = "";
          // throw: the speed over the last moments, unless the pointer stopped before letting go
          const a = m.trail[0];
          const b = m.trail[m.trail.length - 1];
          const v =
            a && b && b[0] > a[0] && e.timeStamp - b[0] < 60 ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
          coast(t, Math.max(-3.5, Math.min(3.5, v)));
          return;
        }
        // land on the nearest slide; a short flick still moves one
        let near = nearest(t);
        if (near === m.from && Math.abs(delta) > 40) near = m.from + (delta < 0 ? 1 : -1);
        near = cloned
          ? Math.min(count + 2 * k - 1, Math.max(0, near))
          : Math.min(last, Math.max(0, near));
        aimAt(near);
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
        if (cloned) goRef.current(c + 1);
        else setLatest.current(c >= last ? 0 : c + 1);
      }, autoplay);
      return () => clearTimeout(t);
    }, [running, autoplay, last, cur, curRef, setLatest, cloned, goRef]);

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
      if (e.key === prev) goTo(cur - 1);
      else if (e.key === next) goTo(cur + 1);
      else if (e.key === "Home") goTo(0);
      else if (e.key === "End") goTo(last);
      else return;
      e.preventDefault();
    };

    // ---- layout --------------------------------------------------------------
    const basis = spv === "auto" ? undefined : `calc((100% - ${space * (spv - 1)}px) / ${spv})`;
    const coverSize = typeof spv === "number" && spv > 1 ? `${100 / spv}%` : "62%";
    const total = last + 1;
    const showArrows = arrows !== false && count > 1 && (stacked || last > 0 || spv === "auto");
    const hoverArrows = arrows === "hover";
    const slideSize = basis ? (vertical ? { height: basis } : { width: basis }) : undefined;
    /** A loop copy: looks like slide i, but only a picture (hidden and unreachable). */
    const copy = (i: number, key: string) => (
      <div
        key={key}
        data-clone=""
        aria-hidden
        ref={(el) => {
          if (el) el.inert = true;
        }}
        className={merge(
          cx("min-w-0 shrink-0", !freeMode && (centered ? "snap-center" : "snap-start")),
          classNames?.slide,
        )}
        style={{ ...slideSize, ...styles?.slide }}
      >
        {slides[i]}
      </div>
    );

    return (
      <div
        ref={root}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        data-effect={effect}
        // vertical: give the carousel a height (e.g. className="h-72"); the slides fill what the controls leave
        className={merge(
          cx("sb group/carousel relative min-w-0", vertical && "flex flex-col"),
          className,
          classNames?.base,
        )}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHovered(false)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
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
            className={merge(
              cx(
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
              ),
              classNames?.viewport,
            )}
            // inline, so an app-wide scrollbar style cannot bring the bar back
            style={{
              ...(stacked ? undefined : { gap: space, scrollbarWidth: "none" }),
              ...styles?.viewport,
            }}
          >
            {!stacked && centered && !cloned && (
              <div
                aria-hidden
                className="shrink-0"
                style={vertical ? { height: pad[0] } : { width: pad[0] }}
              />
            )}
            {Array.from({ length: k }, (_, j) => copy(count - k + j, `b${j}`))}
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
                  aria-label={word("{1} of {2}", i + 1, count)}
                  className={merge(
                    cx(
                      "min-w-0",
                      stacked
                        ? cx(
                            "sb-carousel-stacked [grid-area:1/1]",
                            effect === "coverflow" && "justify-self-center",
                            effect === "coverflow" && i !== cur && "cursor-pointer",
                          )
                        : cx("shrink-0", !freeMode && (centered ? "snap-center" : "snap-start")),
                    ),
                    classNames?.slide,
                  )}
                  style={{
                    ...(stacked
                      ? {
                          ...stackedStyle(effect, o, vertical),
                          width: effect === "coverflow" && !vertical ? coverSize : undefined,
                          height: effect === "coverflow" && vertical ? coverSize : undefined,
                        }
                      : basis
                        ? vertical
                          ? { height: basis }
                          : { width: basis }
                        : undefined),
                    ...styles?.slide,
                  }}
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
            {Array.from({ length: k }, (_, j) => copy(j, `a${j}`))}
            {!stacked && centered && !cloned && (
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
                ref={(el) => {
                  arrowRefs.current[0] = el;
                }}
                aria-label={word("Previous slide")}
                aria-controls={`${id}-track`}
                disabled={!canPrev}
                onClick={() => goTo(cur - 1)}
                className={merge(
                  cx(
                    arrowBase,
                    hoverArrows &&
                      "opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100",
                    vertical
                      ? "start-1/2 top-3 -translate-x-1/2 rtl:translate-x-1/2"
                      : "start-3 top-1/2 -translate-y-1/2",
                  ),
                  classNames?.arrow,
                )}
                style={styles?.arrow}
              >
                <Icon
                  name={vertical ? "chevronUp" : "chevronLeft"}
                  size={18}
                  className={vertical ? undefined : "rtl:rotate-180"}
                />
              </button>
              <button
                type="button"
                ref={(el) => {
                  arrowRefs.current[1] = el;
                }}
                aria-label={word("Next slide")}
                aria-controls={`${id}-track`}
                disabled={!canNext}
                onClick={() => goTo(cur + 1)}
                className={merge(
                  cx(
                    arrowBase,
                    hoverArrows &&
                      "opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100",
                    vertical
                      ? "start-1/2 bottom-3 -translate-x-1/2 rtl:translate-x-1/2"
                      : "end-3 top-1/2 -translate-y-1/2",
                  ),
                  classNames?.arrow,
                )}
                style={styles?.arrow}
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
          <div
            className={merge("mt-3 flex items-center justify-center gap-3", classNames?.controls)}
            style={styles?.controls}
          >
            {autoplay && (
              <button
                type="button"
                aria-label={paused ? word("Play slides") : word("Pause slides")}
                onClick={() => setPaused(!paused)}
                className="sb sb-press sb-press-sm relative inline-flex size-8 shrink-0 items-center justify-center rounded-full text-default-600 hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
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
                ref={pagerRef}
                role="group"
                aria-label={word("Choose slide")}
                // 8px dots 24px apart: WCAG 2.5.8 target spacing
                data-kind="dots"
                className={merge(
                  "flex items-center gap-4 data-[live]:[&_*]:!transition-none",
                  classNames?.dots,
                )}
                style={styles?.dots}
              >
                {Array.from({ length: total }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={word("Go to slide {1}", i + 1)}
                    aria-current={i === cur || undefined}
                    onClick={() => goTo(i)}
                    className={cx(
                      "sb sb-press sb-carousel-dot h-2 rounded-full transition-[width,background-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                      i === cur ? "w-6 bg-primary" : "w-2 bg-default-300 hover:bg-default-400",
                    )}
                  />
                ))}
              </div>
            )}

            {pagination === "dynamic" && (
              <div
                ref={pagerRef}
                role="group"
                aria-label={word("Choose slide")}
                data-kind="dynamic"
                className={merge(
                  "relative h-3 w-[4.375rem] overflow-hidden data-[live]:[&_*]:!transition-none",
                  classNames?.dots,
                )}
                style={styles?.dots}
              >
                {/* the strip slides so the current dot sits in the middle; 14px per dot */}
                <div
                  className="absolute inset-y-0 start-0 flex items-center gap-1.5 transition-transform duration-300 ease-out [transform:translateX(var(--sb-x))] rtl:[transform:translateX(calc(var(--sb-x)*-1))]"
                  // the slide effect paints these as the track moves
                  style={
                    stacked
                      ? ({ "--sb-x": `${31 - cur * 14}px` } as React.CSSProperties)
                      : undefined
                  }
                >
                  {Array.from({ length: total }, (_, i) => {
                    const d = Math.abs(i - cur);
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-label={word("Go to slide {1}", i + 1)}
                        aria-current={i === cur || undefined}
                        tabIndex={d > 2 ? -1 : undefined}
                        onClick={() => goTo(i)}
                        className={cx(
                          "sb size-2 shrink-0 rounded-full transition-[scale,background-color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                          i === cur ? "bg-primary" : "bg-default-300 hover:bg-default-400",
                        )}
                        style={
                          stacked
                            ? {
                                scale: d === 0 ? 1 : d === 1 ? 0.8 : d === 2 ? 0.55 : 0.3,
                                opacity: d > 2 ? 0 : 1,
                              }
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {pagination === "fraction" && (
              <span
                className={merge(
                  "min-w-12 text-center text-sm font-medium tabular-nums text-default-600",
                  classNames?.dots,
                )}
                style={styles?.dots}
              >
                <span className="text-foreground">{cur + 1}</span> / {total}
              </span>
            )}

            {pagination === "progress" && (
              <div
                ref={pagerRef}
                data-kind="progress"
                role="progressbar"
                aria-label={word("Slide")}
                aria-valuemin={1}
                aria-valuemax={total}
                aria-valuenow={cur + 1}
                className={merge(
                  "h-1 flex-1 overflow-hidden rounded-full bg-default-200 data-[live]:[&_*]:!transition-none",
                  classNames?.dots,
                )}
                style={styles?.dots}
              >
                <div
                  className="h-full origin-left rounded-full bg-primary transition-[scale] duration-500 ease-out rtl:origin-right"
                  style={stacked ? { scale: `${(cur + 1) / total} 1` } : undefined}
                />
              </div>
            )}
          </div>
        )}

        {thumbnails && thumbnails.length > 0 && (
          <div
            ref={thumbsRef}
            style={{ scrollbarWidth: "none", ...styles?.thumbnails }}
            role="group"
            aria-label={word("Choose slide")}
            className={merge(
              "sb-carousel mt-3 flex gap-2 overflow-x-auto p-0.5",
              classNames?.thumbnails,
            )}
          >
            {thumbnails.slice(0, count).map((t, i) => (
              <button
                key={i}
                type="button"
                aria-label={word("Go to slide {1}", i + 1)}
                aria-current={i === cur || undefined}
                onClick={() => goTo(Math.min(i, last))}
                className={merge(
                  cx(
                    "sb sb-press relative h-14 w-20 shrink-0 overflow-hidden rounded-lg opacity-55 ring-2 ring-transparent ring-offset-2 ring-offset-background hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    i === cur && "opacity-100 ring-primary",
                  ),
                  classNames?.thumbnail,
                )}
                style={styles?.thumbnail}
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
