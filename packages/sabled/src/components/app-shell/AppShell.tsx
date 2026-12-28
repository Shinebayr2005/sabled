import "../../styles/base.css";
import "../../styles/float.css";
import "./styles.css";
import { usePresence } from "../../hooks/usePresence";
import React, { forwardRef, useEffect, useId } from "react";
import { useDismiss } from "../../hooks/useDismiss";
import type { MenuItem } from "../menu/Menu";
import { merge } from "../../utils/cx";
import { t, useWords } from "../../utils/locale";

export type AppShellSlot = "base" | "header" | "sidebar" | "main" | "aside" | "footer" | "backdrop";

export interface AppShellMobileNav {
  items: readonly Pick<MenuItem, "key" | "label" | "icon" | "disabled" | "href">[];
  selectedKey?: string;
  onSelectedKeyChange?: (key: string) => void;
  moreLabel?: string;
}

function BottomNav({
  items,
  selectedKey,
  onSelectedKeyChange,
  moreLabel = t("More"),
  label,
}: { label: string } & AppShellMobileNav) {
  useWords();
  const [expanded, setExpanded] = React.useState(false);
  const presence = usePresence(expanded);
  const nav = React.useRef<HTMLElement>(null);
  const more = React.useRef<HTMLButtonElement>(null);
  const id = useId();
  useDismiss(expanded, [nav], (reason) => {
    setExpanded(false);
    if (reason === "escape") more.current?.focus();
  });
  const overflow = items.slice(4);
  function entry(item: AppShellMobileNav["items"][number]) {
    const content = (
      <>
        {item.icon}
        <span>{item.label}</span>
      </>
    );
    const choose = () => {
      if (expanded && overflow.includes(item)) more.current?.focus();
      setExpanded(false);
      onSelectedKeyChange?.(item.key);
    };
    const current = selectedKey === item.key ? "page" : undefined;
    return item.href && !item.disabled ? (
      <a key={item.key} href={item.href} aria-current={current} onClick={choose}>
        {content}
      </a>
    ) : (
      <button
        type="button"
        key={item.key}
        disabled={item.disabled}
        aria-current={current}
        onClick={choose}
      >
        {content}
      </button>
    );
  }
  return (
    <nav
      className="sb-shell-nav"
      ref={nav}
      aria-label={label}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
      }}
    >
      {items.slice(0, 4).map(entry)}
      {overflow.length > 0 && (
        <>
          <button
            type="button"
            ref={more}
            aria-expanded={expanded}
            aria-controls={id}
            data-active={overflow.some((item) => item.key === selectedKey)}
            onClick={() => setExpanded(!expanded)}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              {[5, 12, 19].map((x) => (
                <circle key={x} cx={x} cy="12" r="2" />
              ))}
            </svg>
            <span>{moreLabel}</span>
          </button>
          <div
            id={id}
            className="sb-float"
            data-side="top"
            data-state={presence.state}
            hidden={!presence.mounted}
            aria-hidden={!expanded}
            ref={(panel) => {
              panel?.toggleAttribute("inert", !expanded);
            }}
          >
            {overflow.map(entry)}
          </div>
        </>
      )}
    </nav>
  );
}

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Top bar, sticky. */
  header?: React.ReactNode;
  /** Navigation column on the start side. Becomes a slide-in panel below `md`. */
  sidebar?: React.ReactNode;
  /** On phones replace the drawer with four navigation items and a More disclosure. */
  mobileNav?: AppShellMobileNav;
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
  styles?: Partial<Record<AppShellSlot, React.CSSProperties>>;
}

/**
 * The frame of an app: header, sidebar, main content, optional aside and footer.
 * Use mobileNav for a bottom navigation bar or sidebarOpen for a drawer on phones.
 */
const AppShell = forwardRef<HTMLDivElement, AppShellProps>(
  (
    {
      header,
      sidebar,
      mobileNav,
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
      sidebarLabel = t("Sidebar"),
      mainAs: Main = "main",
      className,
      classNames,
      styles,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    useWords();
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
        data-bottom-nav={!!mobileNav?.items.length || undefined}
        data-sidebar-open={sidebarOpen || undefined}
        data-collapsed={sidebarCollapsed || undefined}
        className={merge(
          "sb sb-app-shell min-h-(--sb-shell-h) bg-background text-foreground",
          className,
          classNames?.base,
        )}
        style={{
          ...({
            "--sb-header-h": header ? headerHeight : "0px",
            "--sb-sidebar-w": sidebar ? (sidebarCollapsed ? collapsedWidth : sidebarWidth) : "0px",
            "--sb-sidebar-full": sidebarWidth,
            "--sb-aside-w": aside ? asideWidth : "0px",
            "--sb-shell-h": height,
            ...style,
          } as React.CSSProperties),
          ...styles?.base,
        }}
        {...props}
      >
        {header && (
          <header
            className={merge(
              "sticky top-0 z-30 flex h-(--sb-header-h) items-center border-b border-divider bg-background/85 backdrop-blur-md",
              classNames?.header,
            )}
            style={styles?.header}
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
                className={merge("sb-app-shell-backdrop bg-overlay/50", classNames?.backdrop)}
                style={styles?.backdrop}
              />
              {/* an aside, not a nav: the sidebar usually holds a Menu, which is
                  the nav landmark itself (two nested navs read twice) */}
              <aside
                id={sidebarId}
                aria-label={sidebarLabel}
                className={merge(
                  "sb-app-shell-sidebar overflow-x-hidden overflow-y-auto overscroll-contain border-e border-divider bg-background",
                  classNames?.sidebar,
                )}
                style={styles?.sidebar}
              >
                {sidebar}
              </aside>
            </>
          )}
          <div className="sb-app-shell-body flex min-h-[calc(var(--sb-shell-h)-var(--sb-header-h))] min-w-0 flex-1 flex-col">
            <Main className={merge("min-w-0 flex-1", classNames?.main)} style={styles?.main}>
              {children}
            </Main>
            {footer && (
              <footer
                className={merge("border-t border-divider", classNames?.footer)}
                style={styles?.footer}
              >
                {footer}
              </footer>
            )}
          </div>
          {aside && (
            <aside
              className={merge(
                "sb-app-shell-aside overflow-y-auto border-s border-divider bg-background",
                classNames?.aside,
              )}
              style={styles?.aside}
            >
              {aside}
            </aside>
          )}
        </div>
        {!!mobileNav?.items.length && <BottomNav {...mobileNav} label={sidebarLabel} />}
      </div>
    );
  },
);
AppShell.displayName = "AppShell";
export default AppShell;
