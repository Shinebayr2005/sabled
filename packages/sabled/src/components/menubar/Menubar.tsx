import "../../styles/base.css";
import "../../styles/float.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import Portal from "../../utils/Portal";
import { cx, merge } from "../../utils/cx";
import { MenuList } from "../../utils/menu";
import { useDismiss } from "../../hooks/useDismiss";
import { useFloating } from "../../hooks/useFloating";
import { usePresence } from "../../hooks/usePresence";
import type { DropdownItem } from "../dropdown/Dropdown";
import { t, useWords } from "../../utils/locale";

export interface MenubarMenu {
  key: string;
  label: React.ReactNode;
  items: DropdownItem[];
  disabled?: boolean;
}

export interface MenubarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  classNames?: Partial<Record<"base" | "item", string>>;
  styles?: Partial<Record<"base" | "item", React.CSSProperties>>;

  menus: MenubarMenu[];
  /** Called with the menu's key and the item's key. */
  onAction?: (menuKey: string, itemKey: string) => void;
  /** Name of the menubar. Default "Menu". */
  "aria-label"?: string;
}

/**
 * A desktop-app style bar of menus (File, Edit, View). Left/Right move
 * between menus, also while one is open; Down or Enter opens.
 */
const Menubar = forwardRef<HTMLDivElement, MenubarProps>(
  (
    {
      classNames,
      styles,
      menus,
      onAction,
      "aria-label": ariaLabel = t("Menu"),
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [openIdx, setOpenIdx] = useState<number | null>(null);
    const [focusIdx, setFocusIdx] = useState(() =>
      Math.max(
        0,
        menus.findIndex((item) => !item.disabled),
      ),
    );
    const [focusItem, setFocusItem] = useState<"first" | "last">("first");
    const triggers = useRef<(HTMLButtonElement | null)[]>([]);
    // one ref object per opening, so the menu re-measures against the new trigger
    const [anchor, setAnchor] = useState<React.RefObject<HTMLElement | null>>(() => ({
      current: null,
    }));
    const menu = useRef<HTMLDivElement>(null);
    const bar = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => bar.current!, []);
    const [shown, setShown] = useState(0);
    const presence = usePresence(openIdx !== null);
    const { style, side } = useFloating(anchor, menu, presence.mounted, "bottom-start", 4);
    const usable = menus.map((m, i) => (m.disabled ? -1 : i)).filter((i) => i >= 0);
    const step = (from: number, d: number) =>
      usable[(usable.indexOf(from) + d + usable.length) % usable.length];
    const openAt = (i: number, focus: "first" | "last" = "first") => {
      setAnchor({ current: triggers.current[i] });
      setShown(i);
      setFocusIdx(i);
      setFocusItem(focus);
      setOpenIdx(i);
    };
    const close = (refocus: boolean) => {
      const i = openIdx;
      setOpenIdx(null);
      if (refocus && i !== null) triggers.current[i]?.focus();
    };
    useDismiss(openIdx !== null, [bar, menu], (r) => close(r === "escape"));
    const rtl = () => !!bar.current && getComputedStyle(bar.current).direction === "rtl";
    const m = menus[shown];
    return (
      <div
        ref={bar}
        role="menubar"
        aria-label={ariaLabel}
        className={merge(
          "sb inline-flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-xl border border-default-200 bg-content1 p-1",
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {menus.map((mn, i) => (
          <button
            key={mn.key}
            ref={(el) => {
              triggers.current[i] = el;
            }}
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={openIdx === i}
            aria-disabled={mn.disabled || undefined}
            tabIndex={i === focusIdx ? 0 : -1}
            onClick={() => (mn.disabled ? undefined : openIdx === i ? close(false) : openAt(i))}
            onPointerEnter={(e) =>
              e.pointerType === "mouse" &&
              openIdx !== null &&
              openIdx !== i &&
              !mn.disabled &&
              openAt(i)
            }
            onFocus={() => setFocusIdx(i)}
            onKeyDown={(e) => {
              const next = rtl() ? "ArrowLeft" : "ArrowRight";
              const prev = rtl() ? "ArrowRight" : "ArrowLeft";
              if (e.key === next || e.key === prev) {
                const t = step(i, e.key === next ? 1 : -1);
                triggers.current[t]?.focus();
              } else if (e.key === "Home") triggers.current[usable[0]]?.focus();
              else if (e.key === "End") triggers.current[usable[usable.length - 1]]?.focus();
              else if (
                (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") &&
                !mn.disabled
              )
                openAt(i);
              else if (e.key === "ArrowUp" && !mn.disabled) openAt(i, "last");
              else return;
              e.preventDefault();
            }}
            className={merge(
              cx(
                "sb sb-press cursor-pointer rounded-lg px-3 py-2 text-sm text-foreground outline-none transition-colors hover:bg-default-100 focus-visible:ring-2 focus-visible:ring-focus aria-expanded:bg-default-100",
                mn.disabled && "pointer-events-none opacity-50",
              ),
              classNames?.item,
            )}
            style={styles?.item}
          >
            {mn.label}
          </button>
        ))}
        {presence.mounted && m && (
          <Portal>
            <MenuList
              key={shown}
              ref={menu}
              items={m.items}
              aria-label={typeof m.label === "string" ? m.label : m.key}
              focus={focusItem}
              onAction={(k) => onAction?.(m.key, k)}
              onClose={close}
              onExtraKey={(e) => {
                const next = rtl() ? "ArrowLeft" : "ArrowRight";
                const prev = rtl() ? "ArrowRight" : "ArrowLeft";
                if (e.key !== next && e.key !== prev) return false;
                e.preventDefault();
                openAt(step(shown, e.key === next ? 1 : -1));
                return true;
              }}
              data-state={presence.state}
              data-side={side}
              className="sb-float z-[1050]"
              style={style}
            />
          </Portal>
        )}
      </div>
    );
  },
);
Menubar.displayName = "Menubar";
export default Menubar;
