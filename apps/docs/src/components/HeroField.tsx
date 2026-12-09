// The landing hero's background: a field of plain, unstyled HTML controls.
// Where the cursor is, they turn into styled ones (a spotlight masks the
// styled copy in and the raw copy out), and a click sends a ring outwards (several can be in flight)
// that styles everything it passes and flips switches and checkboxes.
//
// Purely decorative: aria-hidden and inert. No library, no canvas: two DOM
// layers and a CSS mask driven by custom properties.
import { useEffect, useMemo, useRef, type RefObject } from "react";

type Kind =
  | "button"
  | "input"
  | "select"
  | "check"
  | "switch"
  | "chip"
  | "slider"
  | "radio"
  | "link"
  | "progress";

interface Cell {
  kind: Kind | null;
  label: string;
  on: boolean;
  value: number;
}

const KINDS: Kind[] = [
  "button",
  "switch",
  "input",
  "check",
  "chip",
  "slider",
  "select",
  "radio",
  "link",
  "progress",
];
const LABELS: Record<Kind, string[]> = {
  button: ["Save", "Deploy", "Continue", "Invite", "Publish"],
  input: ["Email", "Search…", "Name", "Password"],
  select: ["Choose", "Region", "Role"],
  check: ["Remember", "Agree", "Notify"],
  switch: [""],
  chip: ["react", "a11y", "typed", "6 kB", "dark"],
  slider: [""],
  radio: ["Monthly", "Yearly"],
  link: ["Learn more", "Docs", "Pricing"],
  progress: [""],
};

/** Small deterministic PRNG, so the field looks the same on every visit. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

const COUNT = 160;

function makeCells(): Cell[] {
  const r = rng(7);
  return Array.from({ length: COUNT }, (_, i) => {
    if (r() < 0.42) return { kind: null, label: "", on: false, value: 0 };
    const kind = KINDS[Math.floor(r() * KINDS.length + i) % KINDS.length];
    const labels = LABELS[kind];
    return {
      kind,
      label: labels[Math.floor(r() * labels.length)],
      on: r() < 0.5,
      value: 0.2 + r() * 0.7,
    };
  });
}

const Control = ({ cell }: { cell: Cell }) => {
  switch (cell.kind) {
    case "button":
      return <span className="f-btn">{cell.label}</span>;
    case "input":
      return <span className="f-input">{cell.label}</span>;
    case "select":
      return (
        <span className="f-select">
          {cell.label}
          <i />
        </span>
      );
    case "check":
      return (
        <span className="f-row">
          <span className="f-check" />
          {cell.label}
        </span>
      );
    case "switch":
      return (
        <span className="f-switch">
          <i />
        </span>
      );
    case "chip":
      return <span className="f-chip">{cell.label}</span>;
    case "slider":
      return (
        <span className="f-slider">
          <i />
        </span>
      );
    case "radio":
      return (
        <span className="f-row">
          <span className="f-radio" />
          {cell.label}
        </span>
      );
    case "link":
      return <span className="f-link">{cell.label}</span>;
    case "progress":
      return (
        <span className="f-progress">
          <i />
        </span>
      );
    default:
      return null;
  }
};

const Layer = ({ cells, className }: { cells: Cell[]; className: string }) => (
  <div className={`field-layer ${className}`}>
    {cells.map((c, i) => (
      <div
        key={i}
        className="field-cell"
        data-on={c.on}
        style={{ "--v": c.value } as React.CSSProperties}
      >
        <Control cell={c} />
      </div>
    ))}
  </div>
);

const RING_SPEED = 0.55; // px per ms
// the styled band trailing the ring (keep in step with --trail in index.css):
// each control stays styled for about a second, then fades back
const RING_WIDTH = 600;
// rings in flight at once (keep in step with --rr0…--rr3 in index.css); a click
// past that reuses the oldest
const RINGS = 4;

/**
 * @param area the element that receives pointer events (the hero section).
 */
export default function HeroField({ area }: { area: RefObject<HTMLElement | null> }) {
  const cells = useMemo(makeCells, []);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const host = area.current;
    if (!el || !host) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none)").matches;

    const set = (k: string, v: number) => el.style.setProperty(k, `${v}px`);
    const size = () => el.getBoundingClientRect();

    // Spotlight position: follows the pointer, drifts on its own otherwise.
    let { width, height } = size();
    let x = width * 0.72;
    let y = height * 0.5;
    let tx = x;
    let ty = y;
    let following = false;
    const rings: ({ x: number; y: number; t0: number } | null)[] = Array(RINGS).fill(null);
    let frame = 0;
    let visible = true;
    const t0 = performance.now();

    set("--x", x);
    set("--y", y);
    for (let i = 0; i < RINGS; i++) set(`--rr${i}`, -2000);
    if (reduce) return;

    const tick = (now: number) => {
      if (!following) {
        const t = (now - t0) / 1000;
        tx = width * (0.62 + 0.24 * Math.sin(t * 0.42));
        ty = height * (0.5 + 0.28 * Math.sin(t * 0.67 + 1.2));
      }
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      set("--x", x);
      set("--y", y);
      rings.forEach((ring, i) => {
        if (!ring) return;
        const rr = (now - ring.t0) * RING_SPEED;
        set(`--rr${i}`, rr);
        if (rr > Math.hypot(width, height) + RING_WIDTH) {
          rings[i] = null;
          set(`--rr${i}`, -2000);
        }
      });
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    frame = requestAnimationFrame(tick);

    const local = (e: PointerEvent) => {
      const r = size();
      return { px: e.clientX - r.left, py: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      if (touch || e.pointerType === "touch") return;
      const { px, py } = local(e);
      following = true;
      tx = px;
      ty = py;
    };
    const onLeave = () => {
      following = false;
    };
    const onDown = (e: PointerEvent) => {
      // clicks on links and buttons in the hero do their own thing
      if ((e.target as Element).closest("a, button, input, [role=button]")) return;
      const { px, py } = local(e);
      // a free slot, else the ring that has travelled furthest
      let slot = rings.indexOf(null);
      if (slot < 0) slot = rings.reduce((old, r, i) => (r!.t0 < rings[old]!.t0 ? i : old), 0);
      rings[slot] = { x: px, y: py, t0: performance.now() };
      set(`--rx${slot}`, px);
      set(`--ry${slot}`, py);
      set(`--rr${slot}`, 0);
      // flip switches, checkboxes and sliders as the ring reaches them
      const all = el.querySelectorAll<HTMLElement>(".field-cell");
      const half = all.length / 2;
      const r = size();
      all.forEach((cell, i) => {
        if (i >= half) return;
        const c = cell.getBoundingClientRect();
        const d = Math.hypot(c.left + c.width / 2 - r.left - px, c.top + c.height / 2 - r.top - py);
        if (d > 900) return;
        const twin = all[i + half];
        setTimeout(() => {
          const on = cell.dataset.on !== "true";
          cell.dataset.on = twin.dataset.on = String(on);
          const v = String(0.15 + Math.random() * 0.8);
          cell.style.setProperty("--v", v);
          twin.style.setProperty("--v", v);
        }, d / RING_SPEED);
      });
    };
    const onResize = () => ({ width, height } = size());

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", onResize);
    // stop animating while the hero is off screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    io.observe(host);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", onResize);
    };
  }, [area]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      inert
      className="hero-field pointer-events-none absolute inset-0"
    >
      <Layer cells={cells} className="field-raw" />
      <Layer cells={cells} className="field-styled" />
    </div>
  );
}
