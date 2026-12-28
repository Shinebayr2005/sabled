import "../../styles/base.css";
import "../../styles/motion.css";
import "./styles.css";
import React, { forwardRef, useId, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { t, useWords } from "../../utils/locale";

export interface SortableHandleProps {
  onPointerDown: (e: React.PointerEvent) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  "aria-describedby": string;
  "aria-pressed": boolean;
  "aria-label": string;
  role: "button";
  tabIndex: 0;
  style: React.CSSProperties;
  "data-sortable-handle": number;
}

export interface SortableItemState {
  index: number;
  /** This item is being moved. */
  dragging: boolean;
  /** Spread on the drag handle (or the whole row). */
  handleProps: SortableHandleProps;
}

export interface SortableListProps<T> extends Omit<
  React.HTMLAttributes<HTMLUListElement>,
  "children" | "onChange"
> {
  classNames?: Partial<Record<"base" | "item", string>>;
  styles?: Partial<Record<"base" | "item", React.CSSProperties>>;

  items: T[];
  /** Stable key per item. */
  getKey: (item: T) => React.Key;
  /** Short name used in announcements and the handle label. Default String(item). */
  getLabel?: (item: T) => string;
  /** Called with the new order. */
  onReorder: (items: T[]) => void;
  children: (item: T, state: SortableItemState) => React.ReactNode;
  /** Gap between rows in px. Default 8. */
  gap?: number;
  disabled?: boolean;
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = list.slice();
  const [x] = next.splice(from, 1);
  next.splice(to, 0, x);
  return next;
};

/**
 * A reorderable list. Drag a handle with the mouse or finger, or focus it
 * and press Space, move with the arrow keys, and Space again to drop
 * (Escape cancels). Every step is announced.
 */
function SortableListInner<T>(
  {
    classNames,
    styles,
    items,
    getKey,
    getLabel = String,
    onReorder,
    children,
    gap = 8,
    disabled,
    className,
    ...props
  }: SortableListProps<T>,
  ref: React.ForwardedRef<HTMLUListElement>,
) {
  useWords();
  const id = useId();
  const [announce, setAnnounce] = useState("");
  // keyboard: index of the grabbed item and its current position
  const [held, setKb] = useState<{ from: number; at: number; reading?: boolean } | null>(null);
  // the list can get shorter while an item is held
  const kb = held && held.from < items.length && held.at < items.length ? held : null;
  // pointer drag
  const [drag, setDrag] = useState<{ from: number; at: number; dy: number; h: number } | null>(
    null,
  );
  const focusHandle = (i: number) =>
    document
      .getElementById(`${id}-list`)
      ?.querySelector<HTMLElement>(`[data-sortable-handle="${i}"]`)
      ?.focus();

  const order = kb ? move(items, kb.from, kb.at) : items;
  const label = (i: number) => getLabel(items[i]);

  const startPointer = (index: number) => (e: React.PointerEvent) => {
    if (disabled || e.button !== 0) return;
    const rows = Array.from(
      (e.currentTarget as HTMLElement).closest("ul")?.children ?? [],
    ) as HTMLElement[];
    const rects = rows.map((r) => r.getBoundingClientRect());
    const startY = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    e.preventDefault();
    const h = rects[index].height + gap;
    setDrag({ from: index, at: index, dy: 0, h });
    const target = e.currentTarget as HTMLElement;
    let dropAt = index;
    const onMove = (ev: PointerEvent) => {
      const dy = ev.clientY - startY;
      const centre = rects[index].top + rects[index].height / 2 + dy;
      let at = index;
      rects.forEach((r, i) => {
        if (i < index && centre < r.top + r.height / 2) at = Math.min(at, i);
        if (i > index && centre > r.top + r.height / 2) at = Math.max(at, i);
      });
      dropAt = at;
      setDrag({ from: index, at, dy, h });
    };
    const onUp = () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerup", onUp);
      target.removeEventListener("pointercancel", onUp);
      setDrag(null);
      if (dropAt !== index) {
        onReorder(move(items, index, dropAt));
        setAnnounce(t("{1} moved to position {2} of {3}.", label(index), dropAt + 1, items.length));
      }
    };
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", onUp);
    target.addEventListener("pointercancel", onUp);
  };

  // a <button> handle also clicks when the Space that dropped the row comes up
  const typed = useRef(false);
  const pointer = useRef({ over: false, pressed: false });
  const pickUp = (index: number, reading = false) => {
    setKb({ from: index, at: index, reading });
    setAnnounce(
      t(
        "Picked up {1}. Position {2} of {3}. Use the arrow keys to move, Space to drop, Escape to cancel.",
        label(index),
        index + 1,
        items.length,
      ),
    );
  };

  // A screen reader in reading mode turns Space into a click and keeps the arrow
  // keys. Its click may come with a press but never with a pointer that moved
  // there, which a mouse or a finger always does. The row is then moved from a
  // new, unseen "application" element: focus there makes NVDA hand the keys
  // over, which it does not in Chrome when an element that was there changes role.
  const onHandleClick = (index: number, e: React.MouseEvent) => {
    const handle = (e.target as Element).closest<HTMLElement>("[data-sortable-handle]");
    const byPointer = pointer.current.pressed;
    pointer.current.pressed = false;
    if (disabled || kb || typed.current || byPointer || !handle) return;
    pickUp(index, true);
  };

  const onKey = (index: number, e: React.KeyboardEvent) => {
    if (disabled) return;
    const n = items.length;
    if (!kb) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        pickUp(index);
      }
      return;
    }
    const step =
      e.key === "ArrowUp" || e.key === "ArrowLeft"
        ? -1
        : e.key === "ArrowDown" || e.key === "ArrowRight"
          ? 1
          : 0;
    if (step) {
      e.preventDefault();
      const at = Math.max(0, Math.min(n - 1, kb.at + step));
      setKb({ ...kb, at });
      setAnnounce(t("{1}, position {2} of {3}.", label(kb.from), at + 1, n));
      if (!kb.reading) requestAnimationFrame(() => focusHandle(kb.from));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const at = e.key === "Home" ? 0 : n - 1;
      setKb({ ...kb, at });
      setAnnounce(t("{1}, position {2} of {3}.", label(kb.from), at + 1, n));
      if (!kb.reading) requestAnimationFrame(() => focusHandle(kb.from));
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (kb.at !== kb.from) onReorder(move(items, kb.from, kb.at));
      setAnnounce(t("{1} dropped at position {2} of {3}.", label(kb.from), kb.at + 1, n));
      setKb(null);
      // after the reorder the item lives at its new index
      requestAnimationFrame(() => focusHandle(kb.at));
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      setAnnounce(t("Move cancelled. {1} is back at position {2}.", label(kb.from), kb.from + 1));
      setKb(null);
      if (kb.reading && e.key === "Escape") requestAnimationFrame(() => focusHandle(kb.from));
    }
  };

  // live shift for pointer dragging
  const shift = (i: number) => {
    if (!drag) return 0;
    const h = drag.h;
    if (i === drag.from) return drag.dy;
    if (drag.from < drag.at && i > drag.from && i <= drag.at) return -h;
    if (drag.from > drag.at && i < drag.from && i >= drag.at) return h;
    return 0;
  };

  return (
    <>
      <ul
        ref={ref}
        id={`${id}-list`}
        className={merge("sb m-0 flex list-none flex-col p-0", className, classNames?.base)}
        style={{ gap, ...styles?.base }}
        {...props}
      >
        {order.map((item, i) => {
          // where the row stands in `items`: a held row is shown elsewhere
          const index =
            !kb || i === kb.at
              ? (kb?.from ?? i)
              : i < kb.at
                ? i + +(i >= kb.from)
                : i - +(i <= kb.from);
          const dragging = drag?.from === index || kb?.from === index;
          return (
            // the handle inside is the control; this only catches its click
            // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
            <li
              key={getKey(item)}
              onClick={(e) => onHandleClick(index, e)}
              onPointerMove={() => (pointer.current.over = true)}
              onPointerLeave={() => (pointer.current.over = false)}
              onPointerDownCapture={(e) =>
                (pointer.current.pressed = pointer.current.over || e.pointerType === "touch")
              }
              onKeyDownCapture={() => (typed.current = true)}
              onKeyUp={() => setTimeout(() => (typed.current = false))}
              data-dragging={dragging || undefined}
              className={merge(
                cx("relative", dragging && "sb-drag z-10 rounded-lg"),
                classNames?.item,
              )}
              style={{
                transform: drag ? `translateY(${shift(index)}px)` : undefined,
                transition:
                  drag && drag.from !== index
                    ? "transform 220ms cubic-bezier(0.2, 0, 0, 1)"
                    : undefined,
                ...styles?.item,
              }}
            >
              {children(item, {
                index,
                dragging,
                handleProps: {
                  role: "button",
                  tabIndex: 0,
                  "aria-label": t("Move {1}", label(index)),
                  "aria-pressed": kb?.from === index,
                  "aria-describedby": `${id}-help`,
                  onPointerDown: startPointer(index),
                  onKeyDown: (e) => onKey(index, e),
                  style: {
                    touchAction: "none",
                    cursor: disabled ? undefined : drag ? "grabbing" : "grab",
                  },
                  "data-sortable-handle": index,
                },
              })}
            </li>
          );
        })}
      </ul>
      {kb?.reading && (
        // an application takes keys; the rule counts it as static content
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <span
          ref={(el) => el?.focus({ preventScroll: true })}
          role="application"
          aria-label={label(kb.from)}
          tabIndex={-1}
          className="sr-only"
          onKeyDown={(e) => onKey(kb.from, e)}
          onBlur={() => setKb(null)}
        />
      )}
      <span id={`${id}-help`} className="sr-only">
        {t("Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.")}
      </span>
      <span role="status" aria-live="assertive" className="sr-only">
        {announce}
      </span>
    </>
  );
}

const SortableList = forwardRef(SortableListInner) as (<T>(
  p: SortableListProps<T> & React.RefAttributes<HTMLUListElement>,
) => React.ReactElement) & { displayName?: string };
SortableList.displayName = "SortableList";

/** A ready-made grip icon for drag handles. */
export const DragHandle = forwardRef<
  HTMLSpanElement,
  Partial<SortableHandleProps> & { className?: string }
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    className={merge(
      "sb-touch inline-flex size-7 shrink-0 items-center justify-center rounded-md text-default-500 hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus aria-pressed:bg-primary/15 aria-pressed:text-primary-600",
      className,
    )}
    {...props}
  >
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="9" cy="5" r="1.6" />
      <circle cx="15" cy="5" r="1.6" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="15" cy="12" r="1.6" />
      <circle cx="9" cy="19" r="1.6" />
      <circle cx="15" cy="19" r="1.6" />
    </svg>
  </span>
));
DragHandle.displayName = "DragHandle";

export default SortableList;
