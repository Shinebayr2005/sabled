import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { useLatest } from "../../hooks/useLatest";
import Spinner from "../spinner/Spinner";
import { t, useWords } from "../../utils/locale";

export interface InfiniteScrollProps extends React.HTMLAttributes<HTMLDivElement> {
  classNames?: Partial<Record<"base" | "sentinel" | "status" | "retry", string>>;
  styles?: Partial<Record<"base" | "sentinel" | "status" | "retry", React.CSSProperties>>;

  children: React.ReactNode;
  /** Load the next page. Return a promise; no new call starts until it settles. */
  onLoadMore: () => unknown;
  /** More pages exist. */
  hasMore: boolean;
  /** Start loading this many px before the end. Default 200. */
  threshold?: number;
  /** The scroll container, if not the page. */
  root?: () => Element | null;
  /** Shown while loading. Default a small spinner. */
  loader?: React.ReactNode;
  /** Shown once there is nothing more. */
  endMessage?: React.ReactNode;
  /** Text of the fallback "Load more" button (for keyboard users and when loading failed). Default "Load more". */
  loadMoreText?: string;
  /** Shown when onLoadMore rejects; the button retries. */
  errorMessage?: React.ReactNode;
}

/**
 * Loads the next page as the end comes into view. A "Load more" button sits
 * at the end too, so keyboard and screen reader users can load on purpose
 * and errors can be retried.
 */
const InfiniteScroll = forwardRef<HTMLDivElement, InfiniteScrollProps>(
  (
    {
      classNames,
      styles,
      children,
      onLoadMore,
      hasMore,
      threshold = 200,
      root,
      loader,
      endMessage,
      loadMoreText = t("Load more"),
      errorMessage = "Couldn't load more.",
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const sentinel = useRef<HTMLDivElement>(null);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    const busy = useRef(false);
    const load = useLatest(async () => {
      if (busy.current || !hasMore) return;
      busy.current = true;
      setLoading(true);
      setFailed(false);
      try {
        await onLoadMore();
      } catch {
        setFailed(true);
      } finally {
        busy.current = false;
        setLoading(false);
      }
    });
    useEffect(() => {
      const el = sentinel.current;
      if (!el || !hasMore || failed || typeof IntersectionObserver === "undefined") return;
      const io = new IntersectionObserver((e) => e[0]?.isIntersecting && load.current(), {
        root: root?.() ?? null,
        rootMargin: `0px 0px ${threshold}px 0px`,
      });
      io.observe(el);
      return () => io.disconnect();
      // re-observe after each load so a short page keeps filling
    }, [hasMore, failed, threshold, root, load, loading]);
    return (
      <div
        ref={ref}
        className={cx("sb", className, classNames?.base)}
        aria-busy={loading || undefined}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {children}
        <div
          ref={sentinel}
          aria-hidden
          className={merge("h-px", classNames?.sentinel)}
          style={styles?.sentinel}
        />
        <div
          className={merge(
            "flex flex-col items-center gap-2 py-4 text-sm text-default-600",
            classNames?.status,
          )}
          style={styles?.status}
        >
          {loading && (loader ?? <Spinner size="sm" aria-label={t("Loading more")} />)}
          {failed && <span role="alert">{errorMessage}</span>}
          {hasMore && !loading && (
            <button
              type="button"
              onClick={() => load.current()}
              className={merge(
                cx(
                  "sb-press rounded-lg px-3 py-1.5 font-medium text-primary-600 hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-focus",
                  !failed && "sr-only focus:not-sr-only",
                ),
                classNames?.retry,
              )}
              style={styles?.retry}
            >
              {loadMoreText}
            </button>
          )}
          {!hasMore && endMessage}
        </div>
      </div>
    );
  },
);
InfiniteScroll.displayName = "InfiniteScroll";
export default InfiniteScroll;
