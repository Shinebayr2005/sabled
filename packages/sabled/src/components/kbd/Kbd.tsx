import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useState } from "react";
import { cx, merge } from "../../utils/cx";
import type { SbSize } from "../../utils/props";

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  classNames?: Partial<Record<"key" | "base", string>>;
  styles?: Partial<Record<"key" | "base", React.CSSProperties>>;

  /**
   * A shortcut as a list of keys: `["mod", "K"]`. `mod` is ⌘ on Apple devices and
   * Ctrl elsewhere; `shift`, `alt`, `enter`, `esc` and the arrows get symbols.
   */
  keys?: string[];
  size?: SbSize;
}

const sizes: Record<SbSize, string> = {
  sm: "h-5 min-w-5 px-1 text-[0.6875rem]",
  md: "h-6 min-w-6 px-1.5 text-xs",
  lg: "h-7 min-w-7 px-2 text-sm",
};

const symbols = (apple: boolean): Record<string, [string, string]> => ({
  mod: apple ? ["⌘", "Command"] : ["Ctrl", "Control"],
  ctrl: apple ? ["⌃", "Control"] : ["Ctrl", "Control"],
  cmd: ["⌘", "Command"],
  shift: ["⇧", "Shift"],
  alt: apple ? ["⌥", "Option"] : ["Alt", "Alt"],
  option: ["⌥", "Option"],
  enter: ["↵", "Enter"],
  esc: ["Esc", "Escape"],
  tab: ["⇥", "Tab"],
  backspace: ["⌫", "Backspace"],
  up: ["↑", "Up"],
  down: ["↓", "Down"],
  left: ["←", "Left"],
  right: ["→", "Right"],
  space: ["Space", "Space"],
});

const keyClass =
  "sb inline-flex items-center justify-center rounded-md border-x border-t border-b-2 border-default-200 bg-default-50 font-mono font-medium text-default-700 leading-none";

/** A keyboard key or shortcut. */
const Kbd = forwardRef<HTMLElement, KbdProps>(
  ({ classNames, styles, keys, size = "md", className, children, ...props }, ref) => {
    // decided after mount, so server and client render the same first
    const [apple, setApple] = useState(false);
    useEffect(() => {
      setApple(/Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent));
    }, []);

    if (!keys)
      return (
        <kbd
          ref={ref}
          className={merge(cx(keyClass, sizes[size]), className, classNames?.key)}
          {...props}
          style={styles?.key ? { ...props.style, ...styles?.key } : props.style}
        >
          {children}
        </kbd>
      );
    const map = symbols(apple);
    return (
      <kbd
        ref={ref}
        className={merge("sb inline-flex items-center gap-1", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {keys.map((k, i) => {
          const known = map[k.toLowerCase()];
          return (
            <kbd
              key={i}
              className={merge(cx(keyClass, sizes[size]), classNames?.key)}
              style={styles?.key}
              title={known?.[1]}
            >
              {known ? (
                <>
                  <span aria-hidden>{known[0]}</span>
                  <span className="sr-only">{known[1]}</span>
                </>
              ) : (
                k
              )}
            </kbd>
          );
        })}
      </kbd>
    );
  },
);
Kbd.displayName = "Kbd";
export default Kbd;
