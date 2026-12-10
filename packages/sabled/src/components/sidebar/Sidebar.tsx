import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import Drawer from "../drawer/Drawer";

/** Inner parts of Sidebar that `classNames` can style. */
export type SidebarSlot = "base" | "header" | "content" | "footer" | "toggle";

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  /** Top area: logo, workspace switcher. */
  header?: React.ReactNode;
  /** Bottom area: user, settings. */
  footer?: React.ReactNode;
  /** Main area, usually a Menu. Scrolls when long. */
  children?: React.ReactNode;
  /** Narrow icon rail. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Show the collapse toggle at the bottom. Default true. */
  collapsible?: boolean;
  /** Width when open (CSS length). Default "16rem". */
  width?: string;
  /** Width when collapsed. Default "4.5rem". */
  collapsedWidth?: string;
  /** On small screens the sidebar is hidden; this opens it as a drawer. */
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  /** Name of the landmark. Default "Sidebar". */
  "aria-label"?: string;
  classNames?: Partial<Record<SidebarSlot, string>>;
}

/**
 * The side column of an app: header, scrolling content and footer, with a
 * collapsible icon rail on desktop and a drawer on phones.
 */
const Sidebar = forwardRef<HTMLElement, SidebarProps>(
  (
    {
      header,
      footer,
      children,
      collapsed: collapsedProp,
      defaultCollapsed = false,
      onCollapsedChange,
      collapsible = true,
      width = "16rem",
      collapsedWidth = "4.5rem",
      mobileOpen = false,
      onMobileOpenChange,
      "aria-label": ariaLabel = "Sidebar",
      className,
      classNames,
      style,
      ...props
    },
    ref,
  ) => {
    const [collapsed, setCollapsed] = useControllable(
      collapsedProp,
      defaultCollapsed,
      onCollapsedChange,
    );
    const body = (rail: boolean) => (
      <>
        {header && <div className={cx("shrink-0 p-3", classNames?.header)}>{header}</div>}
        <div className={cx("min-h-0 flex-1 overflow-y-auto px-2 py-2", classNames?.content)}>
          {children}
        </div>
        {(footer || (collapsible && !rail)) && (
          <div
            className={cx(
              "flex shrink-0 flex-col gap-2 border-t border-default-200 p-2",
              classNames?.footer,
            )}
          >
            {footer}
            {collapsible && !rail && (
              <button
                type="button"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!collapsed}
                onClick={() => setCollapsed(!collapsed)}
                className={cx(
                  "hidden items-center gap-2 rounded-lg py-2 text-sm text-default-600 hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus md:flex",
                  collapsed ? "justify-center px-2" : "px-3",
                  classNames?.toggle,
                )}
              >
                <Icon
                  name="chevronLeft"
                  size={16}
                  className={cx(
                    "shrink-0 transition-transform",
                    collapsed ? "rotate-180 rtl:rotate-0" : "rtl:rotate-180",
                  )}
                />
                {!collapsed && <span>Collapse</span>}
              </button>
            )}
          </div>
        )}
      </>
    );
    return (
      <>
        <aside
          ref={ref}
          aria-label={ariaLabel}
          data-collapsed={collapsed || undefined}
          className={cx(
            "sb hidden h-full shrink-0 flex-col border-e border-default-200 bg-content1 transition-[width] duration-200 motion-reduce:transition-none md:flex",
            className,
            classNames?.base,
          )}
          style={{ width: collapsed ? collapsedWidth : width, ...style }}
          {...props}
        >
          {body(false)}
        </aside>
        {mobileOpen && (
          <Drawer
            open={mobileOpen}
            onClose={() => onMobileOpenChange?.(false)}
            placement="left"
            size="sm"
            aria-label={ariaLabel}
          >
            {/* undo the drawer body's padding: the sidebar parts bring their own */}
            <div className="-mx-6 -my-3 flex min-h-full flex-col">{body(true)}</div>
          </Drawer>
        )}
      </>
    );
  },
);
Sidebar.displayName = "Sidebar";
export default Sidebar;
