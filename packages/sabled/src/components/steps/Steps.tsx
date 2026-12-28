import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { t, useWords } from "../../utils/locale";

export type StepStatus = "wait" | "process" | "finish" | "error";

export interface StepItem {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Replaces the number in the circle. */
  icon?: React.ReactNode;
  /** Can't be clicked, even when the steps are navigable. */
  disabled?: boolean;
}

/** Inner parts of Steps that `classNames` can style. */
export type StepsSlot = "base" | "item" | "indicator" | "title" | "description" | "connector";

export interface StepsProps {
  items: StepItem[];
  /** Index of the current step (controlled). */
  current?: number;
  defaultCurrent?: number;
  /** Makes steps clickable: called with the index of the step chosen. */
  onChange?: (index: number) => void;
  /** State of the current step: `error` marks it red, `finish` marks it done. */
  status?: "process" | "error" | "finish";
  /** Explicit orientation is preserved. Omit it to stack on narrow screens. */
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md";
  /** Names the list for screen readers. */
  "aria-label"?: string;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<StepsSlot, string>>;
  styles?: Partial<Record<StepsSlot, React.CSSProperties>>;
}

const statusText: Record<StepStatus, string> = {
  finish: "completed",
  process: "current",
  error: "error",
  wait: "not started",
};

const indicatorTone: Record<StepStatus, string> = {
  finish: "border-primary bg-primary-50 text-primary-700",
  process: "border-primary bg-primary text-primary-foreground",
  error: "border-danger bg-danger text-danger-foreground",
  wait: "border-default-300 bg-content1 text-default-500",
};

const check = (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
    <path
      d="M3.5 8.5l3 3 6-7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const cross = (
  <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden>
    <path d="M4 4l8 8m0-8l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Show where someone is in a sequence of steps, such as a checkout or a setup wizard. */
const Steps = forwardRef<HTMLElement, StepsProps>(function Steps(
  {
    items,
    current: currentProp,
    defaultCurrent = 0,
    onChange,
    status = "process",
    orientation,
    size = "md",
    "aria-label": ariaLabel = t("Progress"),
    className,
    classNames,
    styles,
  },
  ref,
) {
  useWords();
  const [current, setCurrent] = useControllable(currentProp, defaultCurrent, onChange);
  const vertical = orientation === "vertical";
  const dot = size === "sm" ? "size-6 text-tiny" : "size-8 text-small";

  const stateOf = (i: number): StepStatus =>
    i < current ? "finish" : i > current ? "wait" : status;

  return (
    <nav
      ref={ref}
      data-orientation={orientation}
      data-size={size}
      aria-label={ariaLabel}
      className={merge(
        cx(
          "sb w-full",
          !vertical && "@container/steps",
          orientation === "horizontal" && "sb-steps-row",
        ),
        className,
        classNames?.base,
      )}
      style={styles?.base}
    >
      <ol
        className={cx(
          "m-0 flex list-none p-0",
          vertical
            ? "flex-col"
            : "@max-[40rem]/steps:flex-col @[40rem]/steps:flex-row @[40rem]/steps:gap-3",
        )}
      >
        {items.map((item, i) => {
          const state = stateOf(i);
          const last = i === items.length - 1;
          const clickable = !!onChange && !item.disabled && i !== current;
          const Tag = onChange ? "button" : "div";
          return (
            <li
              key={i}
              className={merge(
                cx(
                  "relative flex",
                  vertical
                    ? "flex-col"
                    : "@max-[40rem]/steps:flex-col @[40rem]/steps:min-w-0 @[40rem]/steps:flex-row @[40rem]/steps:items-start @[40rem]/steps:gap-3",
                  !last && !vertical && "@[40rem]/steps:flex-1",
                ),
                classNames?.item,
              )}
              style={styles?.item}
            >
              <Tag
                {...(onChange
                  ? {
                      type: "button" as const,
                      disabled: !!item.disabled,
                      onClick: () => clickable && setCurrent(i),
                    }
                  : {})}
                aria-current={i === current ? "step" : undefined}
                className={cx(
                  "sb-step-content group flex min-w-0 items-start gap-3 rounded-lg text-start outline-none",
                  onChange &&
                    "sb-press [--sb-press:0.98] focus-visible:ring-2 focus-visible:ring-focus",
                  clickable && "cursor-pointer",
                  !!item.disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <span
                  className={merge(
                    cx(
                      "flex shrink-0 items-center justify-center rounded-full border-2 font-semibold transition-colors",
                      dot,
                      indicatorTone[state],
                      clickable && state === "wait" && "group-hover:border-primary",
                    ),
                    classNames?.indicator,
                  )}
                  style={styles?.indicator}
                >
                  {item.icon ?? (state === "finish" ? check : state === "error" ? cross : i + 1)}
                </span>
                <span className={cx("flex min-w-0 flex-col", size === "sm" ? "pt-0.5" : "pt-1")}>
                  <span
                    className={merge(
                      cx(
                        "sb-step-title font-medium leading-5",
                        size === "sm" ? "text-tiny" : "text-small",
                        state === "error"
                          ? "text-danger-600"
                          : state === "wait"
                            ? "text-default-500"
                            : "text-foreground",
                        clickable && "group-hover:text-primary-600",
                      ),
                      classNames?.title,
                    )}
                    style={styles?.title}
                  >
                    {item.title}
                    <span className="sr-only">{`, ${statusText[state]}`}</span>
                  </span>
                  {item.description && (
                    <span
                      className={merge(
                        "mt-0.5 text-tiny leading-4 text-default-500",
                        classNames?.description,
                      )}
                      style={styles?.description}
                    >
                      {item.description}
                    </span>
                  )}
                </span>
              </Tag>
              {!last && (
                <span
                  aria-hidden
                  className={merge(
                    cx(
                      "sb-step-line shrink-0 rounded-full transition-colors",
                      i < current ? "bg-primary" : "bg-default-200",
                      vertical
                        ? cx("my-1 min-h-6 w-0.5", size === "sm" ? "ms-[11px]" : "ms-[15px]")
                        : cx(
                            "@max-[40rem]/steps:my-1 @max-[40rem]/steps:min-h-6 @max-[40rem]/steps:w-0.5 @[40rem]/steps:h-0.5 @[40rem]/steps:min-w-6 @[40rem]/steps:flex-1",
                            size === "sm"
                              ? "@max-[40rem]/steps:ms-[11px] @[40rem]/steps:mt-[11px]"
                              : "@max-[40rem]/steps:ms-[15px] @[40rem]/steps:mt-[15px]",
                          ),
                    ),
                    classNames?.connector,
                  )}
                  style={styles?.connector}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

Steps.displayName = "Steps";

export default Steps;
