import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { useLatest } from "../../hooks/useLatest";
import { t, useWords } from "../../utils/locale";

export interface AnchorItem {
  /** "#section-id" */
  href: string;
  title: React.ReactNode;
  children?: AnchorItem[];
}

export interface AnchorProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  classNames?: Partial<Record<"list" | "link" | "base", string>>;
  styles?: Partial<Record<"list" | "link" | "base", React.CSSProperties>>;

  items: AnchorItem[];
  /** Distance from the top (px) where a section counts as reached, e.g. a sticky header's height. */
  offset?: number;
  /** Element that scrolls. Default the window. */
  container?: () => HTMLElement | null;
  /** Controlled active href. */
  active?: string;
  onActiveChange?: (href: string) => void;
  color?: "primary" | "default";
  /** Name of the nav landmark. Default "On this page". */
  "aria-label"?: string;
}

const flat = (items: AnchorItem[]): AnchorItem[] =>
  items.flatMap((i) => [i, ...flat(i.children ?? [])]);

/**
 * A table of contents that follows the scroll: the section you are reading
 * is highlighted, and clicking scrolls smoothly (instantly with reduced motion).
 */
const Anchor = forwardRef<HTMLElement, AnchorProps>(
  (
    {
      classNames,
      styles,
      items,
      offset = 80,
      container,
      active: activeProp,
      onActiveChange,
      color = "primary",
      "aria-label": ariaLabel = t("On this page"),
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [inner, setInner] = useState<string>("");
    const active = activeProp ?? inner;
    const notify = useLatest(onActiveChange);
    const getBox = useLatest(container);
    const all = flat(items).map((i) => i.href);
    const key = all.join("|");
    useEffect(() => {
      const box = getBox.current?.() ?? null;
      const target: HTMLElement | Window = box ?? window;
      let raf = 0;
      let last = "";
      const update = () => {
        raf = 0;
        const top = box ? box.getBoundingClientRect().top : 0;
        let cur = "";
        for (const h of key.split("|")) {
          const el = h.startsWith("#")
            ? document.getElementById(decodeURIComponent(h.slice(1)))
            : null;
          if (el && el.getBoundingClientRect().top - top <= offset + 1) cur = h;
        }
        // at the very bottom, the last section counts as reached
        const atEnd = box
          ? box.scrollTop + box.clientHeight >= box.scrollHeight - 2
          : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        if (atEnd) cur = key.split("|").pop() ?? cur;
        if (cur !== last) {
          last = cur;
          setInner(cur);
          notify.current?.(cur);
        }
      };
      const onScroll = () => {
        if (!raf) raf = requestAnimationFrame(update);
      };
      update();
      target.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      return () => {
        target.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        if (raf) cancelAnimationFrame(raf);
      };
    }, [key, offset, notify, getBox]);

    const go = (e: React.MouseEvent, href: string) => {
      if (!href.startsWith("#") || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const el = document.getElementById(decodeURIComponent(href.slice(1)));
      if (!el) return;
      e.preventDefault();
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const box = container?.();
      const y = box
        ? el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - offset
        : el.getBoundingClientRect().top + window.scrollY - offset;
      (box ?? window).scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
      history.replaceState(null, "", href);
      el.setAttribute("tabindex", el.getAttribute("tabindex") ?? "-1");
      el.focus({ preventScroll: true });
    };

    const list = (its: AnchorItem[], depth: number): React.ReactNode => (
      <ul className={merge("m-0 list-none p-0", classNames?.list)} style={styles?.list}>
        {its.map((it) => {
          const on = it.href === active;
          return (
            <li key={it.href}>
              <a
                href={it.href}
                aria-current={on ? "location" : undefined}
                onClick={(e) => go(e, it.href)}
                className={merge(
                  cx(
                    "-ms-px block border-s-2 py-1 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
                    depth ? "ps-6" : "ps-3",
                    on
                      ? color === "primary"
                        ? "border-primary font-medium text-primary-700"
                        : "border-foreground font-medium text-foreground"
                      : "border-transparent text-default-600 hover:text-foreground",
                  ),
                  classNames?.link,
                )}
                style={styles?.link}
              >
                {it.title}
              </a>
              {it.children && it.children.length > 0 && list(it.children, depth + 1)}
            </li>
          );
        })}
      </ul>
    );
    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={merge("sb border-s border-default-200", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {list(items, 0)}
      </nav>
    );
  },
);
Anchor.displayName = "Anchor";
export default Anchor;
