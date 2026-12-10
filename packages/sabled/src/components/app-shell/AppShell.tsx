import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId } from "react";
import { cx } from "../../utils/cx";

export type AppShellSlot = "base" | "header" | "sidebar" | "main" | "aside" | "footer" | "backdrop";

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Top bar, sticky. */
  header?: React.ReactNode;
  /** Navigation column on the start side. Becomes a slide-in panel below `md`. */
  sidebar?: React.ReactNode;
  /** Optional column on the end side, from `lg` up. */
  aside?: React.ReactNode;
  footer?: React.ReactNode;
  /** Header height (any CSS length). Default 3.5rem. */
  headerHeight?: string;
  /** Sidebar width. Default 16rem. */
  sidebarWidth?: string;
  /** Narrow, icon-only sidebar (desktop). */
  sidebarCollapsed?: boolean;
  /** Width when collapsed. Default 4rem. */
  collapsedWidth?: string;
  /** Aside width. Default 18rem. */
  asideWidth?: string;
  /**
   * Height of the viewport the shell fills. Default "100dvh". Set it (e.g. "24rem")
   * when the shell sits inside a scrolling box instead of the page.
   */
  height?: string;
  /** On small screens: is the sidebar panel open? */
  sidebarOpen?: boolean;
  /** Called when the small-screen panel asks to close (backdrop click, Escape). */
  onSidebarOpenChange?: (open: boolean) => void;
  /** Accessible name of the sidebar landmark (an aside; put a Menu inside for the nav). Default "Sidebar". */
  sidebarLabel?: string;
  /** Element for the content area. Default `main`; use `div` when the shell sits inside another page's main. */
  mainAs?: React.ElementType;
  classNames?: Partial<Record<AppShellSlot, string>>;
}

/**
 * The frame of an app: header, sidebar, main content, optional aside and footer.
 * On small screens the sidebar slides in over the content; open it with
 * `sidebarOpen` (e.g. from a Burger button in the header).
 */
const AppShell = forwardRef<HTMLDivElement, AppShellProps>(
  (
    {
      header,
      sidebar,
      aside,
      footer,
      headerHeight = "3.5rem",
      sidebarWidth = "16rem",
      sidebarCollapsed = false,
      collapsedWidth = "4rem",
      asideWidth = "18rem",
      height = "100dvh",
      sidebarOpen = false,
      onSidebarOpenChange,
      sidebarLabel = "Sidebar",
      mainAs: Main = "main",
      className,
      classNames,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const sidebarId = useId();

    useEffect(() => {
      if (!sidebarOpen) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onSidebarOpenChange?.(false);
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [sidebarOpen, onSidebarOpenChange]);

    return (
      <div
        ref={ref}
        data-sidebar-open={sidebarOpen || undefined}
        data-collapsed={sidebarCollapsed || undefined}
        className={cx(
          "sb sb-app-shell min-h-(--sb-shell-h) bg-background text-foreground",
          className,
          classNames?.base,
        )}
        style={
          {
            "--sb-header-h": header ? headerHeight : "0px",
            "--sb-sidebar-w": sidebar ? (sidebarCollapsed ? collapsedWidth : sidebarWidth) : "0px",
            "--sb-sidebar-full": sidebarWidth,
            "--sb-aside-w": aside ? asideWidth : "0px",
            "--sb-shell-h": height,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {header && (
          <header
            className={cx(
              "sticky top-0 z-30 flex h-(--sb-header-h) items-center border-b border-divider bg-background/85 backdrop-blur-md",
              classNames?.header,
            )}
          >
            {header}
          </header>
        )}
        <div className="flex items-start">
          {sidebar && (
            <>
              <div
                aria-hidden
                onClick={() => onSidebarOpenChange?.(false)}
                className={cx("sb-app-shell-backdrop bg-overlay/50", classNames?.backdrop)}
              />
              {/* an aside, not a nav: the sidebar usually holds a Menu, which is
                  the nav landmark itself (two nested navs read twice) */}
              <aside
                id={sidebarId}
                aria-label={sidebarLabel}
                className={cx(
                  "sb-app-shell-sidebar overflow-x-hidden overflow-y-auto overscroll-contain border-e border-divider bg-background",
                  classNames?.sidebar,
                )}
              >
                {sidebar}
              </aside>
            </>
          )}
          <div className="sb-app-shell-body flex min-h-[calc(var(--sb-shell-h)-var(--sb-header-h))] min-w-0 flex-1 flex-col">
            <Main className={cx("min-w-0 flex-1", classNames?.main)}>{children}</Main>
            {footer && (
              <footer className={cx("border-t border-divider", classNames?.footer)}>
                {footer}
              </footer>
            )}
          </div>
          {aside && (
            <aside
              className={cx(
                "sb-app-shell-aside overflow-y-auto border-s border-divider bg-background",
                classNames?.aside,
              )}
            >
              {aside}
            </aside>
          )}
        </div>
      </div>
    );
  },
);
AppShell.displayName = "AppShell";
export default AppShell;
