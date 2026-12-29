import "../../styles/base.css";
import "../../styles/motion.css";
import "./styles.css";
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { announce, toastText } from "../../utils/announce";
import { cx, merge } from "../../utils/cx";
import { mountInHost } from "../../utils/host";
import { t, useWords } from "../../utils/locale";

export type NotificationType = "info" | "success" | "warning" | "error";
export type NotificationPlacement =
  "top-right" | "top-left" | "bottom-right" | "bottom-left" | "top" | "bottom";

export interface NotificationOptions {
  /** Reuse a key to update a notification in place instead of adding another. */
  key?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  type?: NotificationType;
  /** Replace the icon that matches `type`; `null` hides it. */
  icon?: React.ReactNode;
  /** Buttons or links under the text, e.g. "Undo". */
  action?: React.ReactNode;
  /**
   * Milliseconds before it closes; 0 keeps it until closed. Pauses on hover
   * and focus. With an `action`, the default is 10 s instead of 4.5 s, so
   * there is time to reach "Undo" by keyboard or screen reader.
   */
  duration?: number;
  placement?: NotificationPlacement;
  /** Show the close button. */
  closable?: boolean;
  onClose?: () => void;
  className?: string;
  /** Extra classes for inner parts. */
  classNames?: Partial<Record<NotificationSlot, string>>;
  styles?: Partial<Record<NotificationSlot, React.CSSProperties>>;
}

/** Inner parts of a notification that `classNames` can style. */
export type NotificationSlot =
  "base" | "icon" | "content" | "title" | "description" | "actions" | "closeButton";

export interface NotificationConfig {
  placement?: NotificationPlacement;
  duration?: number;
  /** Most notifications shown per placement; the oldest leave first. */
  maxCount?: number;
}

type Item = NotificationOptions & { key: string; exiting: boolean; version: number };

/* ---------- store ---------- */

let items: Item[] = [];
const listeners = new Set<() => void>();
const defaults: Required<NotificationConfig> = {
  placement: "top-right",
  duration: 4500,
  maxCount: 5,
};
let seq = 0;
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getItems = () => items;

const startExit = (key: string) => {
  const it = items.find((i) => i.key === key);
  if (!it || it.exiting) return;
  items = items.map((i) => (i.key === key ? { ...i, exiting: true } : i));
  emit();
  it.onClose?.();
};
const remove = (key: string) => {
  items = items.filter((i) => i.key !== key);
  emit();
};

let viewportEl: HTMLDivElement | null = null;
const ensureViewport = () => {
  if (typeof document === "undefined") return;
  if (viewportEl) {
    // the app may have cleared <body>; put the stack back
    if (!viewportEl.isConnected) document.body.appendChild(viewportEl);
    return;
  }
  viewportEl = document.createElement("div");
  viewportEl.setAttribute("data-sabled-notifications", "");
  document.body.appendChild(viewportEl);
  mountInHost(viewportEl, <Viewport />);
};

/** Default time on screen for a notification with an action (e.g. Undo). */
const ACTION_DURATION = 10000;

function open(options: NotificationOptions): string {
  ensureViewport();
  const key = options.key ?? `sb-n-${++seq}`;
  const placement = options.placement ?? defaults.placement;
  const existing = items.find((i) => i.key === key && !i.exiting);
  const next: Item = {
    duration:
      options.action && defaults.duration > 0
        ? Math.max(defaults.duration, ACTION_DURATION)
        : defaults.duration,
    closable: true,
    type: "info",
    ...options,
    placement,
    key,
    exiting: false,
    version: (existing?.version ?? 0) + 1,
  };
  if (existing) {
    items = items.map((i) => (i.key === key ? next : i));
  } else {
    items = [...items, next];
    // over the limit: the oldest in this placement leaves
    const live = items.filter((i) => i.placement === placement && !i.exiting);
    for (const old of live.slice(0, Math.max(0, live.length - defaults.maxCount))) {
      items = items.map((i) => (i.key === old.key ? { ...i, exiting: true } : i));
    }
  }
  emit();
  return key;
}

type Shortcut = (
  titleOrOptions: React.ReactNode | Omit<NotificationOptions, "type">,
  description?: React.ReactNode,
) => string;

const isOptions = (v: unknown): v is Omit<NotificationOptions, "type"> =>
  typeof v === "object" && v !== null && !React.isValidElement(v) && "title" in v;

const typed =
  (type: NotificationType): Shortcut =>
  (titleOrOptions, description) =>
    open(
      isOptions(titleOrOptions)
        ? { ...titleOrOptions, type }
        : { title: titleOrOptions, description, type },
    );

/**
 * Show a notification from anywhere, no provider needed:
 * `notification.success("Saved", "Your changes are live.")`.
 */
export const notification = Object.assign(open, {
  open,
  info: typed("info"),
  success: typed("success"),
  warning: typed("warning"),
  error: typed("error"),
  /** Close one notification by its key. */
  close: (key: string) => startExit(key),
  /** Close every notification. */
  closeAll: () => items.forEach((i) => startExit(i.key)),
  /** Change the defaults for notifications opened from now on. */
  config: (config: NotificationConfig) => Object.assign(defaults, config),
});

/* ---------- view ---------- */

const stroke = {
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const icons: Record<NotificationType, React.ReactNode> = {
  info: (
    <>
      <circle cx="10" cy="10" r="7.25" {...stroke} />
      <path d="M10 9v4.5M10 6.5v.01" {...stroke} />
    </>
  ),
  success: (
    <>
      <circle cx="10" cy="10" r="7.25" {...stroke} />
      <path d="M7 10.25l2 2 4-4.25" {...stroke} />
    </>
  ),
  warning: (
    <>
      <path d="M10 3.5l7 12.25H3L10 3.5z" {...stroke} />
      <path d="M10 8.5v3M10 13.75v.01" {...stroke} />
    </>
  ),
  error: (
    <>
      <circle cx="10" cy="10" r="7.25" {...stroke} />
      <path d="M7.75 7.75l4.5 4.5m0-4.5l-4.5 4.5" {...stroke} />
    </>
  ),
};
const iconColor: Record<NotificationType, string> = {
  info: "text-primary-600",
  success: "text-success-600",
  warning: "text-warning-600",
  error: "text-danger",
};

const Card = ({ item }: { item: Item }) => {
  useWords();
  const [paused, setPaused] = useState(false);
  const remaining = useRef(item.duration ?? 0);
  const ref = useRef<HTMLDivElement>(null);

  // a new version (same key, updated content) restarts the countdown
  useEffect(() => {
    remaining.current = item.duration ?? 0;
  }, [item.version, item.duration]);

  useEffect(() => {
    if (item.exiting || paused || !item.duration) return;
    const started = Date.now();
    const t = setTimeout(() => startExit(item.key), remaining.current);
    return () => {
      clearTimeout(t);
      remaining.current -= Date.now() - started;
    };
  }, [item.exiting, paused, item.duration, item.key, item.version]);

  // after the exit animation, leave the store (immediately with reduced motion)
  useEffect(() => {
    if (!item.exiting) return;
    const el = ref.current;
    const done = () => remove(item.key);
    const animated = el && getComputedStyle(el).animationName !== "none";
    if (!animated) return done();
    el.addEventListener("animationend", done, { once: true });
    const fallback = setTimeout(done, 400);
    return () => {
      el.removeEventListener("animationend", done);
      clearTimeout(fallback);
    };
  }, [item.exiting, item.key]);

  const type = item.type ?? "info";
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (type !== "error") announce(toastText(content.current));
  }, [type, item.version]);
  const left = item.placement?.endsWith("left");
  const centered = item.placement === "top" || item.placement === "bottom";

  return (
    <div
      ref={ref}
      role={type === "error" ? "alert" : "status"}
      // errors are alerts, read as they appear; the rest goes through announce()
      aria-live={type === "error" ? undefined : "off"}
      data-exiting={item.exiting || undefined}
      data-from={centered ? (item.placement === "top" ? "top" : "bottom") : left ? "left" : "right"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={merge(
        "sb-notification pointer-events-auto flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 rounded-xl border border-default-200 bg-content1 p-4 text-small text-foreground shadow-lg",
        item.className,
        item.classNames?.base,
      )}
      style={item.styles?.base}
    >
      {item.icon !== null && (
        <span
          className={merge(
            cx("mt-px flex shrink-0", type === "success" ? "sb-pop" : "sb-ring", iconColor[type]),
            item.classNames?.icon,
          )}
          style={item.styles?.icon}
        >
          {item.icon ?? (
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden>
              {icons[type]}
            </svg>
          )}
        </span>
      )}
      <div
        ref={content}
        className={merge("min-w-0 flex-1", item.classNames?.content)}
        style={item.styles?.content}
      >
        <div
          className={merge("font-semibold leading-5", item.classNames?.title)}
          style={item.styles?.title}
        >
          {item.title}
        </div>
        {item.description && (
          <div
            className={merge("mt-1 leading-5 text-default-600", item.classNames?.description)}
            style={item.styles?.description}
          >
            {item.description}
          </div>
        )}
        {item.action && (
          <div
            className={merge("mt-3 flex flex-wrap justify-end gap-2", item.classNames?.actions)}
            style={item.styles?.actions}
          >
            {item.action}
          </div>
        )}
      </div>
      {item.closable && (
        <button
          type="button"
          aria-label={t("Close notification")}
          onClick={() => startExit(item.key)}
          className={merge(
            "sb sb-press sb-press-sm -me-1 -mt-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-default-500 transition-colors hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus",
            item.classNames?.closeButton,
          )}
          style={item.styles?.closeButton}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden>
            <path d="M4.5 4.5l7 7m0-7l-7 7" {...stroke} />
          </svg>
        </button>
      )}
    </div>
  );
};

const stackPosition: Record<NotificationPlacement, string> = {
  "top-right": "top-4 right-4 items-end flex-col",
  "top-left": "top-4 left-4 items-start flex-col",
  "bottom-right": "bottom-4 right-4 items-end flex-col-reverse",
  "bottom-left": "bottom-4 left-4 items-start flex-col-reverse",
  top: "top-4 left-1/2 -translate-x-1/2 items-center flex-col",
  bottom: "bottom-4 left-1/2 -translate-x-1/2 items-center flex-col-reverse",
};

function Viewport() {
  useWords();
  const all = useSyncExternalStore(subscribe, getItems, getItems);
  const placements = [...new Set(all.map((i) => i.placement!))];
  if (!placements.length) return null;
  return (
    <section aria-label={t("Notifications")} className="sb">
      {placements.map((p) => (
        <div
          key={p}
          className={cx(
            "pointer-events-none fixed z-[1070] flex gap-2 motion-safe:transition-transform motion-safe:duration-200",
            stackPosition[p],
          )}
          // clear of the messages in the same corner
          style={{
            transform: `translateY(calc(${p.startsWith("top") ? 1 : -1} * var(--sb-message-${p}, 0px)))`,
          }}
        >
          {all
            .filter((i) => i.placement === p)
            .map((i) => (
              <Card key={i.key} item={i} />
            ))}
        </div>
      ))}
    </section>
  );
}

/** Test helper: remove every notification at once. */
export const __resetNotifications = () => {
  items = [];
  emit();
};
