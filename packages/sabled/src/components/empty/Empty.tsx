import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { EmptyArt, type EmptyPreset } from "./illustrations";
import { t, useWords } from "../../utils/locale";

export type EmptySize = "sm" | "md";

/** Inner parts of Empty that `classNames` can style. */
export type EmptySlot = "base" | "image" | "title" | "description" | "footer";

export interface EmptyProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Replace the illustration, or pass `null` to hide it. */
  image?: React.ReactNode;
  /** A built-in picture: search, inbox, folder, error, offline, no-access, cart, done. Ignored when `image` is set. */
  preset?: EmptyPreset;
  title?: React.ReactNode;
  /** Explains why it's empty or what to do. */
  description?: React.ReactNode;
  /** Actions under the text, e.g. a "Create" button. */
  children?: React.ReactNode;
  /** `sm` fits inside tables, selects and cards. */
  size?: EmptySize;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<EmptySlot, string>>;
  styles?: Partial<Record<EmptySlot, React.CSSProperties>>;
}

/** An empty tray, drawn with the theme's neutral colors. */
const Tray = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 48" fill="none" aria-hidden className={className}>
    <ellipse cx="32" cy="43" rx="26" ry="3.5" className="fill-default-100" />
    <path
      d="M10 26 18 12.5A3 3 0 0 1 20.6 11h22.8a3 3 0 0 1 2.6 1.5L54 26v12a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V26Z"
      className="fill-content1 stroke-default-300"
      strokeWidth="1.5"
    />
    <path
      d="M10 26h12.5a2 2 0 0 1 2 1.6l.4 1.8a2 2 0 0 0 2 1.6h10.2a2 2 0 0 0 2-1.6l.4-1.8a2 2 0 0 1 2-1.6H54"
      className="stroke-default-300"
      strokeWidth="1.5"
    />
  </svg>
);

/** Shown in place of content when there is nothing to show yet. */
const Empty = forwardRef<HTMLDivElement, EmptyProps>(
  (
    {
      image,
      preset = "default",
      title,
      description = t("No data"),
      children,
      size = "md",
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => {
    useWords();
    const sm = size === "sm";
    return (
      <div
        ref={ref}
        className={merge(
          cx(
            "sb flex flex-col items-center text-center",
            sm ? "gap-1.5 px-4 py-4" : "gap-2 px-6 py-10",
          ),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {image !== null && (
          <div
            className={merge("mb-1 flex text-default-400", classNames?.image)}
            style={styles?.image}
          >
            {image ??
              (preset === "default" ? (
                <Tray className={sm ? "h-9 w-12" : "h-14 w-[4.75rem]"} />
              ) : (
                <EmptyArt preset={preset} className={sm ? "h-12 w-15" : "h-20 w-25"} />
              ))}
          </div>
        )}
        {title && (
          <p
            className={merge(
              cx("max-w-full font-semibold text-foreground", sm ? "text-small" : "text-medium"),
              classNames?.title,
            )}
            style={styles?.title}
          >
            {title}
          </p>
        )}
        {description && (
          <p
            className={merge(
              cx("max-w-[min(24rem,100%)] text-default-500", sm ? "text-tiny" : "text-small"),
              classNames?.description,
            )}
            style={styles?.description}
          >
            {description}
          </p>
        )}
        {children && (
          <div
            className={merge(
              cx("flex flex-wrap items-center justify-center gap-2", sm ? "mt-1" : "mt-3"),
              classNames?.footer,
            )}
            style={styles?.footer}
          >
            {children}
          </div>
        )}
      </div>
    );
  },
);

Empty.displayName = "Empty";

export default Empty;
