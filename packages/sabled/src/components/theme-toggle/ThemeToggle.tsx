import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { setTheme } from "../../theme/setTheme";
import { t, useWords } from "../../utils/locale";

export type ThemeToggleMode = "light" | "dark";

export interface ThemeToggleProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
> {
  classNames?: Partial<Record<"base" | "sun" | "moon", string>>;
  styles?: Partial<Record<"base" | "sun" | "moon", React.CSSProperties>>;

  /** Controlled mode. */
  mode?: ThemeToggleMode;
  onModeChange?: (mode: ThemeToggleMode) => void;
  /** Remember the choice in localStorage under this key. Default "sabled-theme"; `false` to skip. */
  storageKey?: string | false;
  /** Animate the switch with a circle from the button (View Transitions; skipped with reduced motion). Default true. */
  viewTransition?: boolean;
  size?: "sm" | "md" | "lg";
}

const box = { sm: "size-8", md: "size-9", lg: "size-11" };
const icon = { sm: 16, md: 18, lg: 22 };

const readMode = (key: string | false): ThemeToggleMode => {
  if (typeof window === "undefined") return "light";
  const saved = key ? localStorage.getItem(key) : null;
  if (saved === "dark" || saved === "light") return saved;
  if (document.documentElement.classList.contains("dark")) return "dark";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

/**
 * A light/dark switch that sets sabled's theme, remembers the choice, and
 * reveals the new theme in a circle from the button where the browser
 * supports View Transitions.
 */
const ThemeToggle = forwardRef<HTMLButtonElement, ThemeToggleProps>(
  (
    {
      classNames,
      styles,
      mode: modeProp,
      onModeChange,
      storageKey = "sabled-theme",
      viewTransition = true,
      size = "md",
      className,
      onClick,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [inner, setInner] = useState<ThemeToggleMode>("light");
    const mode = modeProp ?? inner;
    useEffect(() => {
      if (modeProp) return;
      const m = readMode(storageKey);
      setInner(m);
      setTheme({ mode: m });
    }, [modeProp, storageKey]);
    const apply = (m: ThemeToggleMode) => {
      setTheme({ mode: m });
      if (storageKey) localStorage.setItem(storageKey, m);
      setInner(m);
      onModeChange?.(m);
    };
    const next = mode === "dark" ? "light" : "dark";
    return (
      <button
        ref={ref}
        type="button"
        aria-label={next === "dark" ? t("Switch to dark mode") : t("Switch to light mode")}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          const doc = document as Document & {
            startViewTransition?: (cb: () => void) => {
              ready: Promise<void>;
              finished: Promise<void>;
            };
          };
          const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
          if (!viewTransition || reduce || !doc.startViewTransition) return apply(next);
          const r = e.currentTarget.getBoundingClientRect();
          const x = r.left + r.width / 2;
          const y = r.top + r.height / 2;
          const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
          // only this switch skips the default cross-fade (see styles.css),
          // so the app's own view transitions keep theirs
          const root = document.documentElement;
          root.dataset.sbThemeSwitch = "";
          const t = doc.startViewTransition(() => apply(next));
          t.finished.finally(() => delete root.dataset.sbThemeSwitch).catch(() => {});
          t.ready
            .then(() =>
              document.documentElement.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
                {
                  duration: 450,
                  easing: "cubic-bezier(.4,0,.2,1)",
                  pseudoElement: "::view-transition-new(root)",
                },
              ),
            )
            .catch(() => {});
        }}
        className={merge(
          cx(
            "sb sb-press relative inline-flex items-center justify-center overflow-hidden rounded-lg text-default-700 transition-colors hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
            box[size],
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <svg
          width={icon[size]}
          height={icon[size]}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className={merge(
            cx(
              "absolute transition-[opacity,scale,rotate] duration-300 motion-reduce:transition-none",
              mode === "dark" ? "scale-50 -rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100",
            ),
            classNames?.sun,
          )}
          style={styles?.sun}
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
        <svg
          width={icon[size]}
          height={icon[size]}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className={merge(
            cx(
              "absolute transition-[opacity,scale,rotate] duration-300 motion-reduce:transition-none",
              mode === "dark" ? "scale-100 rotate-0 opacity-100" : "scale-50 rotate-90 opacity-0",
            ),
            classNames?.moon,
          )}
          style={styles?.moon}
        >
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      </button>
    );
  },
);
ThemeToggle.displayName = "ThemeToggle";
export default ThemeToggle;
