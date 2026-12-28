import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { usePresence } from "../../hooks/usePresence";
import Spinner from "../spinner/Spinner";
import { t, useWords } from "../../utils/locale";

export interface LoadingOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  classNames?: Partial<Record<"base" | "label", string>>;
  styles?: Partial<Record<"base" | "label", React.CSSProperties>>;

  visible: boolean;
  /** Text under the spinner (also its accessible name). Default "Loading". */
  label?: string;
  /** Show the label visibly. */
  showLabel?: boolean;
  /** Blur what's behind. Default true. */
  blur?: boolean;
  /** Cover the viewport. */
  fixed?: boolean;
  /** Replace the spinner. */
  loader?: React.ReactNode;
  zIndex?: number;
}

/**
 * Covers its (positioned) parent while something loads, and blocks clicks
 * there. Put it inside a `relative` container.
 */
const LoadingOverlay = forwardRef<HTMLDivElement, LoadingOverlayProps>(
  (
    {
      classNames,
      styles,
      visible,
      label = t("Loading"),
      showLabel = false,
      blur = true,
      fixed = false,
      loader,
      zIndex = 20,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    useWords();
    const p = usePresence(visible, 150);
    if (!p.mounted) return null;
    return (
      <div
        ref={ref}
        data-state={p.state}
        className={merge(
          cx(
            "sb sb-loading-overlay inset-0 flex flex-col items-center justify-center gap-3 bg-background/60",
            fixed ? "fixed" : "absolute rounded-[inherit]",
            blur && "backdrop-blur-[2px]",
          ),
          className,
          classNames?.base,
        )}
        style={{ zIndex, ...style, ...styles?.base }}
        {...props}
      >
        {loader ? (
          <>
            {loader}
            <span
              role="status"
              className={merge(
                cx(showLabel ? "text-sm font-medium text-default-700" : "sr-only"),
                classNames?.label,
              )}
              style={styles?.label}
            >
              {label}
            </span>
          </>
        ) : (
          <Spinner label={showLabel ? label : undefined} aria-label={label} />
        )}
      </div>
    );
  },
);
LoadingOverlay.displayName = "LoadingOverlay";
export default LoadingOverlay;
