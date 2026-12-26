import React, { useEffect, useId, useImperativeHandle, useRef } from "react";
import { cx, merge } from "./cx";
import type {
  DropdownAction,
  DropdownDivider,
  DropdownItem,
} from "../components/dropdown/Dropdown";
import { inert } from "./inert";

const isAction = (i: DropdownItem | DropdownAction | DropdownDivider): i is DropdownAction =>
  !("type" in i);
const off = (a: DropdownAction) => !!a.disabled;

export interface MenuListProps {
  items: DropdownItem[];
  onAction: (key: string) => void;
  /** Escape / Tab / after an action. */
  onClose: (refocus: boolean) => void;
  /** Which item gets focus when shown. */
  focus?: "first" | "last" | null;
  /** Extra key handling (e.g. Menubar's Left/Right); return true when handled. */
  onExtraKey?: (e: React.KeyboardEvent) => boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  itemClassName?: string;
}

/**
 * The inside of a WAI-ARIA menu: roving focus, Home/End, type-ahead,
 * sections and dividers. Shared by ContextMenu and Menubar. Internal.
 */
export const MenuList = React.forwardRef<
  HTMLDivElement,
  MenuListProps & Record<`data-${string}`, unknown>
>(function MenuList(
  { items, onAction, onClose, focus = "first", onExtraKey, className, itemClassName, ...rest },
  ref,
) {
  const refs = useRef(new Map<string, HTMLDivElement>());
  const box = useRef<HTMLDivElement | null>(null);
  const uid = useId();
  useImperativeHandle(ref, () => box.current!, []);
  const usable = items
    .flatMap((i) =>
      "type" in i && i.type === "section" ? i.items.filter(isAction) : isAction(i) ? [i] : [],
    )
    .filter((a) => !off(a));
  const focusKey = (k?: string) => k && refs.current.get(k)?.focus({ preventScroll: true });
  useEffect(() => {
    if (!focus) return;
    const k = focus === "last" ? usable[usable.length - 1]?.key : usable[0]?.key;
    if (k) focusKey(k);
    else box.current?.focus();
    // only on mount / when asked again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);
  const ta = useRef({ text: "", at: 0 });
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (onExtraKey?.(e)) return;
    const cur = usable.findIndex((a) => refs.current.get(a.key) === document.activeElement);
    const move = (i: number) => {
      e.preventDefault();
      focusKey(usable[(i + usable.length) % usable.length]?.key);
    };
    switch (e.key) {
      case "ArrowDown":
        return move(cur + 1);
      case "ArrowUp":
        return move(cur < 0 ? -1 : cur - 1);
      case "Home":
        return move(0);
      case "End":
        return move(usable.length - 1);
      case "Enter":
      case " ":
        e.preventDefault();
        if (cur >= 0) {
          onAction(usable[cur].key);
          onClose(true);
        }
        return;
      case "Tab":
        e.preventDefault();
        return onClose(true);
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      const t = ta.current;
      t.text = now - t.at > 500 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
      t.at = now;
      const text = (a: DropdownAction) =>
        (a.textValue ?? (typeof a.label === "string" ? a.label : "")).toLowerCase();
      const order = [...usable.slice(cur + 1), ...usable.slice(0, cur + 1)];
      const hit = order.find((a) => text(a).startsWith(t.text));
      if (hit) focusKey(hit.key);
    }
  };
  const action = (a: DropdownAction) => {
    const danger = a.color === "danger";
    return (
      // keys are handled on the menu (roving focus)
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events
      <div
        key={a.key}
        ref={(el) => {
          if (el) refs.current.set(a.key, el);
          else refs.current.delete(a.key);
        }}
        role="menuitem"
        tabIndex={-1}
        aria-disabled={off(a) || undefined}
        onClick={() => {
          if (off(a)) return;
          onAction(a.key);
          onClose(true);
        }}
        onMouseMove={(e) => {
          if (!off(a) && document.activeElement !== e.currentTarget)
            e.currentTarget.focus({ preventScroll: true });
        }}
        className={merge(
          cx(
            "sb-press group flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 outline-none select-none",
            danger
              ? "text-danger-600 focus:bg-danger-50 focus:text-danger-700"
              : "text-foreground focus:bg-default-100",
            off(a) && "pointer-events-none opacity-50",
          ),
          itemClassName,
        )}
      >
        {a.icon && (
          <span className={cx("flex shrink-0", !danger && "text-default-500")}>{a.icon}</span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate">{a.label}</span>
          {a.description && (
            <span className={cx("text-tiny", danger ? "opacity-80" : "text-default-600")}>
              {a.description}
            </span>
          )}
        </span>
        {a.shortcut && (
          <kbd className="ms-3 shrink-0 font-sans text-tiny text-default-600">{a.shortcut}</kbd>
        )}
      </div>
    );
  };
  const sep = (key: string) => (
    <div key={key} role="separator" className="-mx-1 my-1 border-t border-divider" />
  );
  return (
    <div
      ref={box}
      inert={inert(rest["data-state"] === "closed")}
      role="menu"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className={merge(
        "sb min-w-48 max-w-[min(20rem,calc(100vw-1rem))] rounded-xl border border-default-200 bg-content1 p-1 text-small shadow-lg outline-none",
        className,
      )}
      {...rest}
    >
      {items.map((it, i) => {
        if (isAction(it)) return action(it);
        if (it.type === "divider") return sep(it.key ?? `d${i}`);
        const hid = `${uid}-${it.key}`;
        return (
          <div key={it.key} role="group" aria-labelledby={hid} className={cx(i > 0 && "mt-1")}>
            <div
              id={hid}
              role="presentation"
              className="px-2 pt-1.5 pb-1 text-tiny font-medium text-default-600"
            >
              {it.title}
            </div>
            {it.items.map((s, j) => (isAction(s) ? action(s) : sep(s.key ?? `${it.key}-${j}`)))}
          </div>
        );
      })}
    </div>
  );
});
