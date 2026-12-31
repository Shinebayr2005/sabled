import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { finite } from "../../utils/finite";
import Steps from "../steps/Steps";
import Button from "../button/Button";
import { t, useWords } from "../../utils/locale";

export interface StepperStep {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** The panel for this step (a form section, a summary). */
  content: React.ReactNode;
}

export interface StepperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  classNames?: Partial<Record<"base" | "steps" | "content" | "panel" | "actions", string>>;
  styles?: Partial<Record<"base" | "steps" | "content" | "panel" | "actions", React.CSSProperties>>;

  steps: StepperStep[];
  /** Index of the open step (controlled). */
  active?: number;
  defaultActive?: number;
  onActiveChange?: (index: number) => void;
  /**
   * Runs before moving forward from step `index`. Return false (or a promise
   * of false) to stay, e.g. when the form part is invalid.
   */
  validate?: (index: number) => boolean | Promise<boolean>;
  /** Called by the last step's button. */
  onFinish?: () => unknown;
  /** Shown after finishing, in place of the panels. */
  completed?: React.ReactNode;
  orientation?: "horizontal" | "vertical";
  /** Let users jump back to finished steps by clicking them. Default true. */
  allowStepSelect?: boolean;
  backText?: string;
  nextText?: string;
  finishText?: string;
}

/**
 * A multi-step flow (sign-up, checkout): step headers, one panel at a time,
 * Back/Next buttons and per-step validation. Focus moves to the new panel so
 * screen readers hear where they are.
 */
const Stepper = forwardRef<HTMLDivElement, StepperProps>(
  (
    {
      classNames,
      styles,
      steps,
      active: activeProp,
      defaultActive = 0,
      onActiveChange,
      validate,
      onFinish,
      completed,
      orientation = "horizontal",
      allowStepSelect = true,
      backText = t("Back"),
      nextText = t("Next"),
      finishText = t("Finish"),
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const id = useId();
    const [inner, setInner] = useState(defaultActive);
    // a saved step can be past the end once the list gets shorter
    const active = Math.max(0, Math.min(steps.length - 1, finite(activeProp ?? inner)));
    const [done, setDone] = useState(false);
    const [busy, setBusy] = useState(false);
    const panel = useRef<HTMLDivElement>(null);
    const moved = useRef(false);
    const go = (i: number) => {
      moved.current = true;
      setInner(i);
      onActiveChange?.(i);
    };
    useEffect(() => {
      if (!moved.current) return;
      moved.current = false;
      // Firefox tells screen readers of new text a moment later; focused at
      // once, the panel is read with the step before it
      const soon = setTimeout(() => panel.current?.focus(), 50);
      return () => clearTimeout(soon);
    }, [active, done]);
    const last = active === steps.length - 1;
    const next = async () => {
      setBusy(true);
      try {
        if (validate && !(await validate(active))) return;
        if (last) {
          await onFinish?.();
          moved.current = true;
          setDone(true);
        } else go(active + 1);
      } finally {
        setBusy(false);
      }
    };
    const vertical = orientation === "vertical";
    return (
      <div
        ref={ref}
        className={merge(
          cx("sb flex gap-6", vertical ? "max-sm:flex-col" : "flex-col"),
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <div
          className={merge(cx(vertical ? "shrink-0" : undefined), classNames?.steps)}
          style={styles?.steps}
        >
          <Steps
            aria-label={t("Progress")}
            orientation={orientation}
            current={done ? steps.length : active}
            status={done ? "finish" : "process"}
            onChange={allowStepSelect && !done ? (i) => i < active && go(i) : undefined}
            items={steps.map((s, i) => ({
              title: s.title,
              description: s.description,
              disabled: allowStepSelect && i > active,
            }))}
          />
        </div>
        <div
          className={merge("flex min-w-0 flex-1 flex-col gap-6", classNames?.content)}
          style={styles?.content}
        >
          <div
            ref={panel}
            tabIndex={-1}
            role="group"
            aria-labelledby={`${id}-t`}
            className={merge(
              "rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus",
              classNames?.panel,
            )}
            style={styles?.panel}
          >
            <span id={`${id}-t`} className="sr-only">
              {done ? t("Completed") : t("Step {1} of {2}", active + 1, steps.length)}
              {!done && steps[active] && <span>: {steps[active].title}</span>}
            </span>
            {done ? completed : steps[active]?.content}
          </div>
          {!done && (
            <div
              className={merge("flex justify-between gap-3", classNames?.actions)}
              style={styles?.actions}
            >
              <Button
                variant="flat"
                onClick={() => go(active - 1)}
                disabled={active === 0 || busy}
                className={active === 0 ? "invisible" : undefined}
              >
                {backText}
              </Button>
              <Button color="primary" onClick={next} loading={busy}>
                {last ? finishText : nextText}
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  },
);
Stepper.displayName = "Stepper";
export default Stepper;
