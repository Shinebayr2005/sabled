import React, { useEffect, useId, useRef } from "react";
import { cx, merge } from "../../utils/cx";
import { stepOf } from "../../utils/finite";
import { t, useWords, type LocaleWord } from "../../utils/locale";

export interface TimeValue {
  hours: number;
  minutes: number;
  seconds: number;
}

export interface TimePanelProps {
  value: TimeValue | null;
  onChange: (t: TimeValue) => void;
  withSeconds?: boolean;
  /** 12-hour clock with AM/PM. */
  hour12?: boolean;
  /** Minute (and second) step, e.g. 15. */
  minuteStep?: number;
  /** Return true for times that can't be picked. */
  isTimeUnavailable?: (t: TimeValue) => boolean;
  /** Translates the column names. */
  translate?: (text: string) => string;
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

interface ColumnProps {
  label: string;
  items: { value: number; text: string; disabled?: boolean }[];
  current: number | null;
  onPick: (v: number) => void;
}

/** One scrolling column of a time panel: a listbox you move with arrows. */
function Column({ label, items, current, onPick }: ColumnProps) {
  const list = useRef<HTMLUListElement>(null);
  const uid = useId();
  // keep the chosen row in view, without animating on open
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (el && list.current) list.current.scrollTop = el.offsetTop - 4;
  }, [current]);
  const idx = items.findIndex((i) => i.value === current);
  const pickFirst = (from: typeof items) => {
    const it = from.find((i) => !i.disabled); // none when every time is off
    if (it) onPick(it.value);
  };
  const move = (dir: number) => {
    const n = items.length;
    for (let k = 1; k <= n; k++) {
      const it = items[((((idx < 0 ? -1 : idx) + dir * k) % n) + n) % n];
      if (!it.disabled) return onPick(it.value);
    }
  };
  return (
    <ul
      ref={list}
      role="listbox"
      aria-label={label}
      tabIndex={0}
      aria-activedescendant={idx >= 0 ? `${uid}-${items[idx].value}` : undefined}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") move(1);
        else if (e.key === "ArrowUp") move(-1);
        else if (e.key === "Home") pickFirst(items);
        else if (e.key === "End") pickFirst([...items].reverse());
        else return;
        e.preventDefault();
      }}
      className="sb relative h-56 w-14 snap-y overflow-y-auto scroll-py-1 rounded-lg p-1 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-focus"
    >
      {items.map((it) => {
        const on = it.value === current;
        return (
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events
          <li
            key={it.value}
            id={`${uid}-${it.value}`}
            role="option"
            aria-selected={on}
            aria-disabled={it.disabled || undefined}
            onClick={() => !it.disabled && onPick(it.value)}
            className={cx(
              "flex h-8 cursor-pointer snap-start items-center justify-center rounded-md text-sm tabular-nums transition-colors select-none",
              on
                ? "bg-primary font-semibold text-primary-foreground"
                : it.disabled
                  ? "cursor-not-allowed text-default-300"
                  : "text-foreground hover:bg-default-100",
            )}
          >
            {it.text}
          </li>
        );
      })}
    </ul>
  );
}

/** Hour / minute / second columns. Internal; used by TimePicker and DateTimePicker. */
export function TimePanel({
  value,
  onChange,
  withSeconds = false,
  hour12 = false,
  minuteStep: stepProp = 1,
  isTimeUnavailable,
  translate = (text) => t(text as LocaleWord),
  className,
}: TimePanelProps) {
  useWords();
  const minuteStep = Math.ceil(stepOf(stepProp));
  // not `t`: terser mixed it up with the imported t() above and TimePicker crashed
  const time = value ?? { hours: 0, minutes: 0, seconds: 0 };
  const set = (patch: Partial<TimeValue>) => onChange({ ...time, ...patch });
  const off = (patch: Partial<TimeValue>) => !!isTimeUnavailable?.({ ...time, ...patch });
  const pm = time.hours >= 12;
  const hours = hour12
    ? Array.from({ length: 12 }, (_, i) => {
        const h12 = i === 0 ? 12 : i;
        const h = (i % 12) + (pm ? 12 : 0);
        return { value: h, text: pad(h12), disabled: off({ hours: h }) };
      })
    : Array.from({ length: 24 }, (_, h) => ({
        value: h,
        text: pad(h),
        disabled: off({ hours: h }),
      }));
  const steps = (n: number, key: "minutes" | "seconds") =>
    Array.from({ length: Math.ceil(n / minuteStep) }, (_, i) => {
      const v = i * minuteStep;
      return { value: v, text: pad(v), disabled: off({ [key]: v }) };
    });
  return (
    <div className={merge("flex gap-1 p-1", className)}>
      <Column
        label={translate("Hours")}
        items={hours}
        current={value ? time.hours : null}
        onPick={(h) => set({ hours: h })}
      />
      <Column
        label={translate("Minutes")}
        items={steps(60, "minutes")}
        current={value ? time.minutes : null}
        onPick={(m) => set({ minutes: m })}
      />
      {withSeconds && (
        <Column
          label={translate("Seconds")}
          items={steps(60, "seconds")}
          current={value ? time.seconds : null}
          onPick={(s) => set({ seconds: s })}
        />
      )}
      {hour12 && (
        <Column
          label={translate("AM/PM")}
          items={[
            { value: 0, text: translate("AM") },
            { value: 1, text: translate("PM") },
          ]}
          current={value ? (pm ? 1 : 0) : null}
          onPick={(p) => set({ hours: (time.hours % 12) + (p ? 12 : 0) })}
        />
      )}
    </div>
  );
}

export const formatTime = (t: TimeValue, withSeconds: boolean, hour12: boolean) => {
  const h = hour12 ? t.hours % 12 || 12 : t.hours;
  return `${pad(h)}:${pad(t.minutes)}${withSeconds ? `:${pad(t.seconds)}` : ""}${
    hour12 ? (t.hours >= 12 ? " PM" : " AM") : ""
  }`;
};

/** "14:30" or "14:30:15" → TimeValue. */
export const parseTime = (s: string | null | undefined): TimeValue | null => {
  if (!s) return null;
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s.trim());
  if (!m) return null;
  return { hours: +m[1] % 24, minutes: +m[2] % 60, seconds: +(m[3] ?? 0) % 60 };
};
export const timeString = (t: TimeValue, withSeconds: boolean) =>
  `${pad(t.hours)}:${pad(t.minutes)}${withSeconds ? `:${pad(t.seconds)}` : ""}`;
