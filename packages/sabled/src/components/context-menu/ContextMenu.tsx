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

export interface ContextMenuProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onContextMenu"
> {
  classNames?: Partial<Record<"base" | "anchor", string>>;
  styles?: Partial<Record<"base" | "anchor", React.CSSProperties>>;

  /** The area that opens the menu on right-click (or long-press, Shift+F10, the Menu key). */
  children: React.ReactNode;
  items: DropdownItem[];
  onAction?: (key: string) => void;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** Accessible name of the menu. Default "Context menu". */
  menuLabel?: string;
  menuClassName?: string;
}

/**
 * A menu at the pointer on right-click. Keyboard users open it with
 * Shift+F10 or the Menu key while the area (or something in it) has focus.
 */
const ContextMenu = forwardRef<HTMLDivElement, ContextMenuProps>(
  (
    {
      classNames,
      styles,
      children,
      items,
      onAction,
      onOpenChange,
      disabled = false,
      menuLabel = t("Context menu"),
      className,
      menuClassName,
      ...props
    },
    ref,
  ) => {
    useWords();
    // the point stays after closing so the menu leaves from where it was
    const [at, setAt] = useState({ x: 0, y: 0 });
    const [open, setOpen] = useState(false);
    const area = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => area.current!, []);
    // a new ref object per opening makes the menu re-measure at the new point
    const [point, setPoint] = useState<React.RefObject<HTMLSpanElement | null>>(() => ({
      current: null,
    }));
    const menu = useRef<HTMLDivElement>(null);
    const back = useRef<HTMLElement | null>(null);
    const presence = usePresence(open);
    const { style, side } = useFloating(point, menu, presence.mounted, "bottom-start", 2);
    const show = (x: number, y: number) => {
      back.current = document.activeElement as HTMLElement | null;
      setAt({ x, y });
      setPoint({ current: null });
      setOpen(true);
      onOpenChange?.(true);
    };
    const close = (refocus: boolean) => {
      setOpen(false);
      onOpenChange?.(false);
      if (refocus) back.current?.focus?.({ preventScroll: true });
    };
    useDismiss(open, [menu], (r) => close(r === "escape"));
    const timer = useRef<number | undefined>(undefined);
    return (
      // the area itself is not a control; right-click and keys on its content open the menu
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div
        ref={area}
        className={cx("sb", className, classNames?.base)}
        onContextMenu={(e) => {
          if (disabled) return;
          e.preventDefault();
          // Firefox sends this after Shift+F10 too, now from the item with the
          // focus: opening again would make that item the place to go back to
          if (menu.current?.contains(e.target as Node)) return;
          show(e.clientX, e.clientY);
        }}
        onKeyDown={(e) => {
          if (disabled) return;
          if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") {
            e.preventDefault();
            const r = (e.target as HTMLElement).getBoundingClientRect();
            show(r.left + 8, r.bottom);
          }
        }}
        onTouchStart={(e) => {
          if (disabled) return;
          const t = e.touches[0];
          timer.current = window.setTimeout(() => show(t.clientX, t.clientY), 550);
        }}
        onTouchEnd={() => clearTimeout(timer.current)}
        onTouchMove={() => clearTimeout(timer.current)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {children}
        {presence.mounted && (
          <Portal>
            <span
              ref={point}
              aria-hidden
              className={merge("pointer-events-none fixed size-0", classNames?.anchor)}
              style={{ left: at.x, top: at.y, ...styles?.anchor }}
            />
            <MenuList
              ref={menu}
              items={items}
              aria-label={menuLabel}
              onAction={(k) => onAction?.(k)}
              onClose={close}
              data-state={presence.state}
              data-side={side}
              className={merge("sb-float z-[1050]", menuClassName)}
              style={style}
            />
          </Portal>
        )}
      </div>
    );
  },
);
ContextMenu.displayName = "ContextMenu";
export default ContextMenu;
