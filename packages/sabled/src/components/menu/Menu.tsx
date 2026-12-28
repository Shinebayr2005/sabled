import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import NavLink from "../nav-link/NavLink";
import { t, useWords } from "../../utils/locale";

export interface MenuItem {
  key: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  href?: string;
  /** Shown at the end, e.g. a count. */
  end?: React.ReactNode;
  disabled?: boolean;
  /** Nested items (a submenu that opens inline). */
  children?: MenuItem[];
}
export interface MenuGroup {
  type: "group";
  key: string;
  title: React.ReactNode;
  items: MenuItem[];
}
export type MenuEntry = MenuItem | MenuGroup | { type: "divider"; key?: string };

export interface MenuProps extends Omit<React.HTMLAttributes<HTMLElement>, "onSelect"> {
  classNames?: Partial<Record<"list" | "base" | "divider" | "item" | "title" | "group", string>>;
  styles?: Partial<
    Record<"list" | "base" | "divider" | "item" | "title" | "group", React.CSSProperties>
  >;

  items: MenuEntry[];
  /** The current page's key. */
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelectedKeyChange?: (key: string) => void;
  /** Open submenus. */
  openKeys?: string[];
  defaultOpenKeys?: string[];
  onOpenKeysChange?: (keys: string[]) => void;
  /** Icons only (labels become tooltips via `title`). */
  collapsed?: boolean;
  color?: "default" | "primary" | "secondary" | "success" | "warning" | "danger";
  variant?: "light" | "filled" | "subtle";
  /** Render links with your router. */
  renderLink?: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => React.ReactNode;
  /** Name of the nav landmark. */
  "aria-label"?: string;
}

const isGroup = (e: MenuEntry): e is MenuGroup => "type" in e && e.type === "group";
const isDivider = (e: MenuEntry): e is { type: "divider"; key?: string } =>
  "type" in e && e.type === "divider";
const contains = (it: MenuItem, key?: string): boolean =>
  !!key && (it.key === key || !!it.children?.some((c) => contains(c, key)));

/**
 * Site or app navigation as a vertical list (a `nav`, not an ARIA menu):
 * groups, nested items that open inline, an active item, and a collapsed
 * icon rail.
 */
const Menu = forwardRef<HTMLElement, MenuProps>(
  (
    {
      classNames,
      styles,
      items,
      selectedKey,
      defaultSelectedKey,
      onSelectedKeyChange,
      openKeys,
      defaultOpenKeys,
      onOpenKeysChange,
      collapsed = false,
      color = "primary",
      variant = "light",
      renderLink,
      "aria-label": ariaLabel = t("Main"),
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [sel, setSel] = useControllable(
      selectedKey,
      defaultSelectedKey ?? "",
      onSelectedKeyChange,
    );
    const initialOpen =
      defaultOpenKeys ??
      items
        .flatMap((e) => (isGroup(e) ? e.items : isDivider(e) ? [] : [e as MenuItem]))
        .filter((i) => i.children && contains(i, sel))
        .map((i) => i.key);
    const [open, setOpen] = useControllable(openKeys, initialOpen, onOpenKeysChange);
    const item = (it: MenuItem, depth: number): React.ReactNode => {
      const nested = !!it.children?.length;
      const label = typeof it.label === "string" ? it.label : undefined;
      return (
        <li key={it.key}>
          <NavLink
            label={it.label}
            icon={it.icon}
            href={nested ? undefined : it.href}
            end={collapsed ? undefined : it.end}
            disabled={it.disabled}
            color={color}
            variant={variant}
            title={collapsed ? label : undefined}
            renderLink={renderLink}
            active={!nested && sel === it.key}
            compact={collapsed}
            className={cx(
              !collapsed && contains(it, sel) && nested && "font-medium text-foreground",
            )}
            onClick={() => setSel(it.key)}
            open={nested ? open.includes(it.key) && !collapsed : undefined}
            onOpenChange={(o) => setOpen(o ? [...open, it.key] : open.filter((k) => k !== it.key))}
          >
            {nested && !collapsed ? (
              <ul
                className={merge("m-0 flex list-none flex-col gap-0.5 p-0", classNames?.list)}
                style={styles?.list}
              >
                {it.children!.map((c) => item(c, depth + 1))}
              </ul>
            ) : undefined}
          </NavLink>
        </li>
      );
    };
    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={merge(
          cx("sb text-sm", collapsed ? "w-14" : "w-full"),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <ul
          className={merge("m-0 flex list-none flex-col gap-0.5 p-0", classNames?.list)}
          style={styles?.list}
        >
          {items.map((e, i) => {
            if (isDivider(e))
              return (
                <li
                  key={e.key ?? `d${i}`}
                  aria-hidden
                  className={merge("my-2 border-t border-default-200", classNames?.divider)}
                  style={styles?.divider}
                />
              );
            if (isGroup(e))
              return (
                <li
                  key={e.key}
                  className={merge(cx(i > 0 && "mt-3"), classNames?.item)}
                  style={styles?.item}
                >
                  {collapsed ? (
                    <div
                      role="presentation"
                      className={merge("mx-3 my-2 border-t border-default-200", classNames?.title)}
                      style={styles?.title}
                    />
                  ) : (
                    <div
                      id={`menu-g-${e.key}`}
                      className={merge(
                        "px-3 pb-1 text-xs font-semibold tracking-wide text-default-600 uppercase",
                        classNames?.group,
                      )}
                      style={styles?.group}
                    >
                      {e.title}
                    </div>
                  )}
                  <ul
                    aria-labelledby={collapsed ? undefined : `menu-g-${e.key}`}
                    className={merge("m-0 flex list-none flex-col gap-0.5 p-0", classNames?.list)}
                    style={styles?.list}
                  >
                    {e.items.map((it) => item(it, 0))}
                  </ul>
                </li>
              );
            return item(e as MenuItem, 0);
          })}
        </ul>
      </nav>
    );
  },
);
Menu.displayName = "Menu";
export default Menu;
