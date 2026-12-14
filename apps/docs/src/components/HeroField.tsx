// The landing hero's background: a field of plain, unstyled HTML controls.
// Where the cursor is, they turn into styled ones (a spotlight masks the
// styled copy in and the raw copy out), and a click sends a ring outwards (several can be in flight)
// that styles everything it passes and flips switches and checkboxes.
//
// Purely decorative: aria-hidden and inert. No library, no canvas: two DOM
// layers and a CSS mask driven by custom properties.
//
// Kept cheap per frame: the masks are set as plain strings on the three
// layers (a custom property there would restyle every control inside), only
// rings in flight are drawn, the hero's box is measured on resize and scroll
// rather than on every pointer move, and the loop sleeps once the spotlight
// has settled under a still cursor and no ring is moving.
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
// the styled band trailing the ring (--trail in index.css is the drawn width):
// each control stays styled for about a second, then fades back
const RING_WIDTH = 600;
// rings in flight at once; a click past that reuses the oldest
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
    const glow = el.querySelector<HTMLElement>(".field-glow")!;
    const styled = el.querySelector<HTMLElement>(".field-styled")!;
    const raw = el.querySelector<HTMLElement>(".field-raw")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none)").matches;

    // spotlight radius and ring trail, from index.css (they change with the viewport)
    let spot = 230;
    let trail = 560;
    let box = el.getBoundingClientRect();
    let { width, height } = box;
    const measure = () => {
      box = el.getBoundingClientRect();
      ({ width, height } = box);
      const css = getComputedStyle(el);
      spot = parseFloat(css.getPropertyValue("--spot")) || spot;
      trail = parseFloat(css.getPropertyValue("--trail")) || trail;
    };
    measure();
    // cell centres relative to the hero, measured on the first click after a resize
    let centres: { x: number; y: number }[] | null = null;

    // Spotlight position: follows the pointer, drifts on its own otherwise.
    let x = width * 0.72;
    let y = height * 0.5;
    let tx = x;
    let ty = y;
    let following = false;
    const rings: ({ x: number; y: number; t0: number; r: number } | null)[] =
      Array(RINGS).fill(null);
    let frame = 0;
    let visible = true;
    const t0 = performance.now();

    // The masks are written here as plain strings: a custom property on these
    // layers would restyle all 600 controls inside them on every frame.
    const accent = (p: number) => `color-mix(in oklab, var(--d-accent) ${p}%, transparent)`;
    const paint = () => {
      const at = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      const glowL = [
        `radial-gradient(circle ${spot * 1.15}px at ${at}, ${accent(16)}, transparent 75%)`,
      ];
      const inL = [`radial-gradient(circle ${spot}px at ${at}, #000 62%, transparent 82%)`];
      const outL = [`radial-gradient(circle ${spot}px at ${at}, transparent 62%, #000 82%)`];
      for (const ring of rings) {
        if (!ring) continue;
        const { r } = ring;
        const c = `circle at ${ring.x}px ${ring.y}px`;
        glowL.push(
          `radial-gradient(${c}, transparent ${r - trail}px, ${accent(10)} ${r - 80}px, ${accent(22)} ${r}px, transparent ${r + 6}px)`,
        );
        inL.push(
          `radial-gradient(${c}, transparent ${r - trail}px, #000 ${r - trail * 0.6}px, #000 ${r}px, transparent ${r + 14}px)`,
        );
        outL.push(
          `radial-gradient(${c}, #000 ${r - trail}px, transparent ${r - trail * 0.6}px, transparent ${r}px, #000 ${r + 14}px)`,
        );
      }
      glow.style.backgroundImage = glowL.join(",");
      styled.style.maskImage = inL.join(",");
      raw.style.maskImage = outL.join(",");
    };
    paint();
    if (reduce) return;

    const tick = (now: number) => {
      if (!following) {
        const t = (now - t0) / 1000;
        tx = width * (0.62 + 0.24 * Math.sin(t * 0.42));
        ty = height * (0.5 + 0.28 * Math.sin(t * 0.67 + 1.2));
      }
      const dx = tx - x;
      const dy = ty - y;
      const moving = Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2;
      x += dx * 0.14;
      y += dy * 0.14;
      let ringsOut = true;
      rings.forEach((ring, i) => {
        if (!ring) return;
        ring.r = (now - ring.t0) * RING_SPEED;
        if (ring.r > Math.hypot(width, height) + RING_WIDTH) rings[i] = null;
        else ringsOut = false;
      });
      if (moving || !ringsOut) paint();
      const busy = !following || moving || !ringsOut;
      frame = visible && busy ? requestAnimationFrame(tick) : 0;
      if (!busy) paint(); // settle exactly, and drop finished rings
    };
    const wake = () => {
      if (visible && !frame) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const local = (e: PointerEvent) => ({ px: e.clientX - box.left, py: e.clientY - box.top });
    const onMove = (e: PointerEvent) => {
      if (touch || e.pointerType === "touch") return;
      const { px, py } = local(e);
      following = true;
      tx = px;
      ty = py;
      wake();
    };
    const onLeave = () => {
      following = false;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      // clicks on links and buttons in the hero do their own thing
      if ((e.target as Element).closest("a, button, input, [role=button]")) return;
      const { px, py } = local(e);
      // a free slot, else the ring that has travelled furthest
      let slot = rings.indexOf(null);
      if (slot < 0) slot = rings.reduce((old, r, i) => (r!.t0 < rings[old]!.t0 ? i : old), 0);
      rings[slot] = { x: px, y: py, t0: performance.now(), r: 0 };
      wake();
      // flip switches, checkboxes and sliders as the ring reaches them
      const all = el.querySelectorAll<HTMLElement>(".field-cell");
      const half = all.length / 2;
      centres ??= Array.from(all, (cell) => {
        const c = cell.getBoundingClientRect();
        return { x: c.left + c.width / 2 - box.left, y: c.top + c.height / 2 - box.top };
      });
      const at = centres;
      all.forEach((cell, i) => {
        if (i >= half) return;
        const d = Math.hypot(at[i].x - px, at[i].y - py);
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
    const onResize = () => {
      measure();
      centres = null;
      paint();
    };
    // the hero moves with the page; its size doesn't
    const onScroll = () => (box = el.getBoundingClientRect());

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    // stop animating while the hero is off screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(host);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, [area]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      data-nosnippet=""
      inert
      className="hero-field pointer-events-none absolute inset-0"
    >
      <div className="field-glow" />
      <Layer cells={cells} className="field-raw" />
      <Layer cells={cells} className="field-styled" />
    </div>
  );
}
