import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useState } from "react";
import { cx, merge } from "../../utils/cx";
import Burger from "../burger/Burger";
import { t, useWords } from "../../utils/locale";

/** Inner parts of Navbar that `classNames` can style. */
export type NavbarSlot = "base" | "inner" | "brand" | "content" | "end" | "menu";

export interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
  /** Logo and name, at the start. */
  brand?: React.ReactNode;
  /** Main links, in the middle (hidden on small screens; shown in the mobile menu). */
  children?: React.ReactNode;
  /** Actions at the end (search, theme toggle, avatar). */
  end?: React.ReactNode;
  /** Content of the mobile menu. Default `children`. */
  menu?: React.ReactNode;
  /** Mobile menu open state. */
  menuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  /** Stick to the top. Default true. */
  sticky?: boolean;
  /** Translucent with a backdrop blur. Default true. */
  blurred?: boolean;
  /** Slide away while scrolling down, back when scrolling up. */
  hideOnScroll?: boolean;
  /** Line under the bar. Default true. */
  bordered?: boolean;
  /** Max width of the inner row. Default "lg" (1024px). */
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
  classNames?: Partial<Record<NavbarSlot, string>>;
  styles?: Partial<Record<NavbarSlot, React.CSSProperties>>;
}

const widths = {
  sm: "max-w-screen-sm",
  md: "max-w-screen-md",
  lg: "max-w-screen-lg",
  xl: "max-w-screen-xl",
  "2xl": "max-w-screen-2xl",
  full: "max-w-none",
};

/** The top bar of a site or app, with a mobile menu behind a Burger. */
const Navbar = forwardRef<HTMLElement, NavbarProps>(
  (
    {
      brand,
      children,
      end,
      menu,
      menuOpen,
      onMenuOpenChange,
      sticky = true,
      blurred = true,
      hideOnScroll = false,
      bordered = true,
      maxWidth = "lg",
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [inner, setInner] = useState(false);
    const open = menuOpen ?? inner;
    const setOpen = (o: boolean) => {
      setInner(o);
      onMenuOpenChange?.(o);
    };
    const id = useId();
    const [hidden, setHidden] = useState(false);
    useEffect(() => {
      if (!hideOnScroll) return;
      let last = window.scrollY;
      const on = () => {
        const y = window.scrollY;
        setHidden(y > last && y > 64);
        last = y;
      };
      window.addEventListener("scroll", on, { passive: true });
      return () => window.removeEventListener("scroll", on);
    }, [hideOnScroll]);
    useEffect(() => {
      if (!open) return;
      const k = (e: KeyboardEvent) => e.key === "Escape" && setInner(false);
      document.addEventListener("keydown", k);
      return () => document.removeEventListener("keydown", k);
    }, [open]);
    const mobile = menu ?? children;
    return (
      <header
        ref={ref}
        className={merge(
          cx(
            "sb @container/navbar z-40 w-full transition-transform duration-200 motion-reduce:transition-none",
            sticky && "sticky top-0",
            blurred ? "bg-background/75 backdrop-blur-lg backdrop-saturate-150" : "bg-background",
            bordered && "border-b border-default-200",
            hidden && !open && "-translate-y-full",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <div
          className={merge(
            cx(
              "mx-auto flex h-16 items-center gap-2 px-2 @[24rem]/navbar:gap-4 @[24rem]/navbar:px-4",
              widths[maxWidth],
            ),
            classNames?.inner,
          )}
          style={styles?.inner}
        >
          {mobile && (
            <Burger
              open={open}
              onOpenChange={setOpen}
              aria-controls={id}
              className="-ms-2 @[48rem]/navbar:hidden"
            />
          )}
          {brand && (
            <div
              className={merge(
                "flex shrink-0 items-center gap-2 font-semibold text-foreground",
                classNames?.brand,
              )}
              style={styles?.brand}
            >
              {brand}
            </div>
          )}
          {children && (
            <nav
              aria-label={t("Main")}
              className={merge(
                "@max-[48rem]/navbar:hidden flex-1 items-center justify-center gap-1 @[48rem]/navbar:flex",
                classNames?.content,
              )}
              style={styles?.content}
            >
              {children}
            </nav>
          )}
          {end && (
            <div
              className={merge(
                "ms-auto flex items-center gap-2 whitespace-nowrap",
                classNames?.end,
              )}
              style={styles?.end}
            >
              {end}
            </div>
          )}
        </div>
        {mobile && open && (
          <nav
            id={id}
            aria-label={t("Main")}
            className={merge(
              "sb-navbar-menu flex flex-col gap-1 border-t border-default-200 px-4 py-3 @[48rem]/navbar:hidden [&_a]:rounded-lg [&_a]:px-3 [&_a]:py-2",
              classNames?.menu,
            )}
            style={styles?.menu}
          >
            {mobile}
          </nav>
        )}
      </header>
    );
  },
);
Navbar.displayName = "Navbar";

export interface NavbarLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
}

/** A link styled for the Navbar; `active` marks the current page. */
export const NavbarLink = forwardRef<HTMLAnchorElement, NavbarLinkProps>(
  ({ active = false, className, children, ...props }, ref) => (
    <a
      ref={ref}
      aria-current={active ? "page" : undefined}
      className={merge(
        cx(
          "sb sb-press rounded-md px-3 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-focus",
          active ? "font-medium text-foreground" : "text-default-600 hover:text-foreground",
        ),
        className,
      )}
      {...props}
    >
      {children}
    </a>
  ),
);
NavbarLink.displayName = "NavbarLink";

export default Navbar;
