import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import Drawer from "../drawer/Drawer";
import { t, useWords } from "../../utils/locale";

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
  /** Show the collapse toggle in the header row. Default true. */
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
  styles?: Partial<Record<SidebarSlot, React.CSSProperties>>;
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
      "aria-label": ariaLabel = t("Sidebar"),
      className,
      classNames,
      styles,
      style,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [collapsed, setCollapsed] = useControllable(
      collapsedProp,
      defaultCollapsed,
      onCollapsedChange,
    );
    const toggle = (
      <button
        type="button"
        aria-label={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
        aria-expanded={!collapsed}
        title={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
        onClick={() => setCollapsed(!collapsed)}
        className={merge(
          cx(
            "group/toggle absolute top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-default-500 transition-[color,background-color,opacity,scale] duration-150 hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus sb-press sb-press-sm",
            collapsed
              ? // over the logo, shown on hover or keyboard focus
                cx(
                  "start-(--sb-pad) bg-content1",
                  header && "opacity-0 group-hover/header:opacity-100 focus-visible:opacity-100",
                )
              : "end-3",
          ),
          classNames?.toggle,
        )}
        style={styles?.toggle}
      >
        {/* panel icon: the bar slides to show which way it will go */}
        <svg
          viewBox="0 0 20 20"
          width="18"
          height="18"
          fill="none"
          aria-hidden
          className="rtl:-scale-x-100"
        >
          <rect
            x="2.75"
            y="3.75"
            width="14.5"
            height="12.5"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M7.5 4v12"
            stroke="currentColor"
            strokeWidth="1.5"
            className="transition-transform duration-200 ease-out group-hover/toggle:translate-x-px"
          />
          <path
            d={collapsed ? "M11 8.25 12.75 10 11 11.75" : "M13 8.25 11.25 10 13 11.75"}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    );
    const body = (rail: boolean) => {
      const narrow = collapsed && !rail;
      const showToggle = collapsible && !rail;
      return (
        <>
          {(header || showToggle) && (
            // the header keeps one start padding in both states, so the logo
            // sits in the rail's centre column and never moves
            <div
              className={merge(
                cx(
                  "group/header relative flex min-h-14 shrink-0 items-center overflow-hidden py-3 ps-[var(--sb-pad,0.75rem)]",
                  showToggle && !narrow ? "pe-12" : "pe-3",
                ),
                classNames?.header,
              )}
              style={styles?.header}
            >
              {header && <div className="min-w-0 flex-1">{header}</div>}
              {showToggle && toggle}
            </div>
          )}
          <div
            className={merge(
              "min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-2 py-2",
              classNames?.content,
            )}
            style={styles?.content}
          >
            {children}
          </div>
          {footer && (
            <div
              className={merge(
                "flex shrink-0 flex-col items-start gap-2 overflow-hidden border-t border-default-200 py-2 ps-[var(--sb-pad,0.75rem)] pe-3",
                classNames?.footer,
              )}
              style={styles?.footer}
            >
              {footer}
            </div>
          )}
        </>
      );
    };
    return (
      <>
        <aside
          ref={ref}
          aria-label={ariaLabel}
          data-collapsed={collapsed || undefined}
          className={merge(
            "sb max-md:hidden h-full shrink-0 flex-col border-e border-default-200 bg-content1 transition-[width] duration-200 motion-reduce:transition-none md:flex",
            className,
            classNames?.base,
          )}
          style={{
            ...({
              width: collapsed ? collapsedWidth : width,
              // the rail's centre column: 2rem items (logo, avatar) and the
              // menu's 18px icons line up on it whether open or collapsed
              "--sb-pad": `calc(${collapsedWidth} / 2 - 1rem)`,
              "--sb-navlink-ps": `calc(${collapsedWidth} / 2 - 0.5rem - 9px)`,
              ...style,
            } as React.CSSProperties),
            ...styles?.base,
          }}
          {...props}
        >
          {body(false)}
        </aside>
        {/* Drawer stays mounted through its exit transition. */}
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
      </>
    );
  },
);
Sidebar.displayName = "Sidebar";
export default Sidebar;
