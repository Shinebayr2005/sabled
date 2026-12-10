import "../../styles/base.css";
import "../../styles/float.css";
import "./styles.css";
import React, { useEffect, useId, useRef, useState } from "react";
import Portal from "../../utils/Portal";
import { cx } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { useDismiss } from "../../hooks/useDismiss";
import { useFloating, type FloatingPlacement } from "../../hooks/useFloating";
import { usePresence } from "../../hooks/usePresence";
import { itemDisabled, renamed } from "../../utils/deprecate";

export type DropdownPlacement = FloatingPlacement;
export type DropdownSelectionMode = "none" | "single" | "multiple";

export interface DropdownAction {
  key: string;
  label: React.ReactNode;
  /** Smaller text under the label. */
  description?: React.ReactNode;
  /** Shown before the label. */
  icon?: React.ReactNode;
  /** Keyboard shortcut hint shown at the end, e.g. "⌘E". Display only. */
  shortcut?: string;
  /** `danger` for destructive actions. */
  color?: "default" | "danger";
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  /** Text for type-to-find when `label` isn't a string. */
  textValue?: string;
}
export interface DropdownDivider {
  type: "divider";
  key?: string;
}
export interface DropdownSection {
  type: "section";
  key: string;
  title: React.ReactNode;
  items: Array<DropdownAction | DropdownDivider>;
}
export type DropdownItem = DropdownAction | DropdownDivider | DropdownSection;

/** Inner parts of Dropdown that `classNames` can style. */
export type DropdownSlot = "trigger" | "menu" | "item" | "section" | "divider";

export interface DropdownProps {
  /** The element that opens the menu, usually a Button. */
  children: React.ReactElement;
  items: DropdownItem[];
  /** Called with the chosen item's key. */
  onAction?: (key: string) => void;
  selectionMode?: DropdownSelectionMode;
  /** Controlled selected keys (with `selectionMode`). */
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Close after an item is chosen. Defaults to false for multiple selection. */
  closeOnSelect?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** @deprecated Use `open`. Removed in 1.0. */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Preferred side; flips when there isn't room. */
  placement?: DropdownPlacement;
  offset?: number;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  /** Accessible name of the menu (defaults to the trigger's text). */
  "aria-label"?: string;
  className?: string;
  /** Extra classes for inner parts (`className` styles the menu). */
  classNames?: Partial<Record<DropdownSlot, string>>;
}

const isAction = (i: DropdownItem | DropdownAction | DropdownDivider): i is DropdownAction =>
  !("type" in i);

const Check = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
    <path
      d="M3.5 8.5l3 3 6-7"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** A menu of actions or options that opens from a trigger. */
const Dropdown: React.FC<DropdownProps> = ({
  children,
  items,
  onAction,
  selectionMode = "none",
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  closeOnSelect = selectionMode !== "multiple",
  open: rawIsOpen,
  isOpen: legacyIsOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom-start",
  offset = 6,
  disabled: rawIsDisabled = false,
  isDisabled: legacyIsDisabled,
  "aria-label": ariaLabel,
  className,
  classNames,
}) => {
  const isOpen = renamed("Dropdown", "isOpen", "open", legacyIsOpen, rawIsOpen);
  const isDisabled = renamed("Dropdown", "isDisabled", "disabled", legacyIsDisabled, rawIsDisabled);
  const [open, setOpen] = useControllable(isOpen, defaultOpen, onOpenChange);
  const [selected, setSelected] = useControllable(
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
  );
  const visible = open && !isDisabled;
  const triggerRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef(new Map<string, HTMLDivElement>());
  const id = useId();
  const triggerId = `${id}-trigger`;
  const presence = usePresence(visible);
  const { style, side } = useFloating(triggerRef, menuRef, presence.mounted, placement, offset);

  // flat list of actionable items, in order, for keyboard movement
  const actions: DropdownAction[] = items.flatMap((i) =>
    "type" in i && i.type === "section" ? i.items.filter(isAction) : isAction(i) ? [i] : [],
  );
  const usable = actions.filter((a) => !itemDisabled("Dropdown", a));
  const [focusOn, setFocusOn] = useState<"first" | "last" | null>(null);

  const focusKey = (key: string | undefined) => key && itemRefs.current.get(key)?.focus();
  const focusTrigger = () =>
    triggerRef.current
      ?.querySelector<HTMLElement>("button, a[href], [tabindex]")
      ?.focus({ preventScroll: true });
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) focusTrigger();
  };

  useDismiss(visible, [triggerRef, menuRef], (reason) => close(reason === "escape"));

  // move focus into the menu once it has rendered
  useEffect(() => {
    if (!visible) return;
    const firstSelected = usable.find((a) => selected.includes(a.key));
    const key =
      focusOn === "last" ? usable[usable.length - 1]?.key : (firstSelected ?? usable[0])?.key;
    if (key) focusKey(key);
    else menuRef.current?.focus();
    // only when it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const choose = (a: DropdownAction) => {
    if (itemDisabled("Dropdown", a)) return;
    if (selectionMode === "single") setSelected([a.key]);
    else if (selectionMode === "multiple")
      setSelected(
        selected.includes(a.key) ? selected.filter((k) => k !== a.key) : [...selected, a.key],
      );
    onAction?.(a.key);
    if (closeOnSelect) close(true);
  };

  const typeahead = useRef({ text: "", at: 0 });
  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    const current = usable.findIndex((a) => itemRefs.current.get(a.key) === document.activeElement);
    const move = (i: number) => {
      e.preventDefault();
      focusKey(usable[(i + usable.length) % usable.length]?.key);
    };
    switch (e.key) {
      case "ArrowDown":
        return move(current + 1);
      case "ArrowUp":
        return move(current < 0 ? -1 : current - 1);
      case "Home":
        return move(0);
      case "End":
        return move(usable.length - 1);
      case "Enter":
      case " ":
        e.preventDefault();
        if (current >= 0) choose(usable[current]);
        return;
      case "Tab":
        e.preventDefault();
        return close(true);
    }
    // type a few letters to jump to the item that starts with them
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      const t = typeahead.current;
      t.text = now - t.at > 500 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
      t.at = now;
      const text = (a: DropdownAction) =>
        (a.textValue ?? (typeof a.label === "string" ? a.label : "")).toLowerCase();
      const order = [...usable.slice(current + 1), ...usable.slice(0, current + 1)];
      const hit =
        order.find((a) => text(a).startsWith(t.text)) ??
        (t.text.length > 1 ? undefined : order.find((a) => text(a).startsWith(e.key)));
      if (hit) focusKey(hit.key);
    }
  };

  const onTriggerKeyDown = (e: React.KeyboardEvent) => {
    // keys pressed in the portalled menu bubble here through React; not ours
    if (isDisabled || menuRef.current?.contains(e.target as Node)) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setFocusOn(e.key === "ArrowUp" ? "last" : "first");
      if (visible) focusKey(e.key === "ArrowUp" ? usable[usable.length - 1]?.key : usable[0]?.key);
      else setOpen(true);
    }
  };

  const role =
    selectionMode === "single"
      ? "menuitemradio"
      : selectionMode === "multiple"
        ? "menuitemcheckbox"
        : "menuitem";

  const renderAction = (a: DropdownAction) => {
    const isSel = selected.includes(a.key);
    const danger = a.color === "danger";
    return (
      // Enter/Space and arrows are handled on the menu (roving focus, WAI-ARIA menu)
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events
      <div
        key={a.key}
        ref={(el) => {
          if (el) itemRefs.current.set(a.key, el);
          else itemRefs.current.delete(a.key);
        }}
        role={role}
        tabIndex={-1}
        aria-disabled={itemDisabled("Dropdown", a) || undefined}
        aria-checked={selectionMode === "none" ? undefined : isSel}
        onClick={() => choose(a)}
        onMouseMove={(e) => {
          if (!itemDisabled("Dropdown", a) && document.activeElement !== e.currentTarget)
            e.currentTarget.focus({ preventScroll: true });
        }}
        className={cx(
          "group flex cursor-pointer select-none items-center gap-2.5 rounded-md px-2 py-1.5 outline-none",
          danger
            ? "text-danger-600 focus:bg-danger-50 focus:text-danger-700"
            : "text-foreground focus:bg-default-100",
          itemDisabled("Dropdown", a) && "pointer-events-none opacity-50",
          classNames?.item,
        )}
      >
        {selectionMode !== "none" && (
          <span className={cx("flex w-4 shrink-0", !isSel && "invisible")}>
            <Check />
          </span>
        )}
        {a.icon && (
          <span className={cx("flex shrink-0", danger ? "" : "text-default-500")}>{a.icon}</span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate">{a.label}</span>
          {a.description && (
            <span
              className={cx(
                "text-tiny",
                danger ? "opacity-80" : "text-default-500 group-focus:text-default-600",
              )}
            >
              {a.description}
            </span>
          )}
        </span>
        {a.shortcut && (
          <kbd className="ml-3 shrink-0 font-sans text-tiny text-default-500 group-focus:text-default-600">
            {a.shortcut}
          </kbd>
        )}
      </div>
    );
  };

  const divider = (key: string) => (
    <div
      key={key}
      role="separator"
      className={cx("-mx-1 my-1 border-t border-divider", classNames?.divider)}
    />
  );

  const child = React.isValidElement<Record<string, unknown>>(children)
    ? React.cloneElement(children, {
        id: (children.props.id as string | undefined) ?? triggerId,
        "aria-haspopup": "menu",
        "aria-expanded": visible,
        "aria-controls": visible ? id : undefined,
      })
    : children;
  const labelledBy = React.isValidElement<{ id?: string }>(children)
    ? (children.props.id ?? triggerId)
    : undefined;

  return (
    // the trigger child (a button) handles keyboard activation; its click bubbles here
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <span
      ref={triggerRef}
      className={cx("inline-flex max-w-max", classNames?.trigger)}
      onClick={(e) => {
        if (isDisabled || menuRef.current?.contains(e.target as Node)) return;
        setFocusOn("first");
        setOpen(!open);
      }}
      onKeyDown={onTriggerKeyDown}
    >
      {child}
      {presence.mounted && (
        <Portal>
          <div
            ref={menuRef}
            id={id}
            data-state={presence.state}
            role="menu"
            tabIndex={-1}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabel ? undefined : labelledBy}
            data-side={side}
            onKeyDown={onMenuKeyDown}
            className={cx(
              "sb sb-float z-[1050] min-w-48 max-w-[min(20rem,calc(100vw-1rem))] rounded-xl border border-default-200 bg-content1 p-1 text-small shadow-lg outline-none",
              className,
              classNames?.menu,
            )}
            style={style}
          >
            {items.map((item, i) => {
              if (isAction(item)) return renderAction(item);
              if (item.type === "divider") return divider(item.key ?? `divider-${i}`);
              const headingId = `${id}-section-${item.key}`;
              return (
                <div
                  key={item.key}
                  role="group"
                  aria-labelledby={headingId}
                  className={cx(i > 0 && "mt-1", classNames?.section)}
                >
                  <div
                    id={headingId}
                    role="presentation"
                    className="px-2 pb-1 pt-1.5 text-tiny font-medium text-default-500"
                  >
                    {item.title}
                  </div>
                  {item.items.map((sub, j) =>
                    isAction(sub) ? renderAction(sub) : divider(sub.key ?? `${item.key}-d${j}`),
                  )}
                </div>
              );
            })}
          </div>
        </Portal>
      )}
    </span>
  );
};

export default Dropdown;
