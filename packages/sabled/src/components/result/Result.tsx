import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef } from "react";
import { cx, merge } from "../../utils/cx";
import { t, type LocaleWord, useWords } from "../../utils/locale";

export type ResultStatus = "success" | "error" | "info" | "warning" | "404" | "403" | "500";

/** Inner parts of Result that `classNames` can style. */
export type ResultSlot = "base" | "icon" | "title" | "description" | "extra";

export interface ResultProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  status?: ResultStatus;
  title?: React.ReactNode;
  /** Text under the title. */
  description?: React.ReactNode;
  /** Replace the status icon. */
  icon?: React.ReactNode;
  /** Actions, e.g. "Back home". */
  extra?: React.ReactNode;
  /** More content under the actions. */
  children?: React.ReactNode;
  classNames?: Partial<Record<ResultSlot, string>>;
  styles?: Partial<Record<ResultSlot, React.CSSProperties>>;
}

const tone: Record<string, string> = {
  success: "bg-success/15 text-success-600",
  error: "bg-danger/15 text-danger-600",
  info: "bg-primary/15 text-primary-600",
  warning: "bg-warning/20 text-warning-700",
};
const glyph: Record<string, React.ReactNode> = {
  success: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  error: <path d="M7 7l10 10M17 7 7 17" />,
  info: <path d="M12 11v6M12 7.5v.5" />,
  warning: <path d="M12 7v6M12 16.5v.5" />,
};
const code: Record<string, { title: LocaleWord; text: LocaleWord }> = {
  "404": {
    title: "Page not found",
    text: "The page you are looking for doesn't exist or has moved.",
  },
  "403": { title: "No access", text: "You don't have permission to see this page." },
  "500": {
    title: "Something went wrong",
    text: "The server had a problem. Please try again in a moment.",
  },
};

/** The outcome of an action or a whole-page state: success, error, 404, 403, 500. */
const Result = forwardRef<HTMLDivElement, ResultProps>(
  (
    {
      status = "info",
      title,
      description,
      icon,
      extra,
      children,
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => {
    useWords();
    const isCode = status in code;
    return (
      <div
        ref={ref}
        className={merge(
          "sb flex flex-col items-center px-6 py-12 text-center",
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <div className={merge("mb-6", classNames?.icon)} style={styles?.icon}>
          {icon ??
            (isCode ? (
              <span
                aria-hidden
                className="block bg-gradient-to-b from-default-400 to-default-200 bg-clip-text text-7xl font-black tracking-tighter text-transparent sm:text-8xl"
              >
                {status}
              </span>
            ) : (
              <span
                aria-hidden
                className={cx(
                  "flex size-16 items-center justify-center rounded-full",
                  tone[status],
                )}
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {glyph[status]}
                </svg>
              </span>
            ))}
        </div>
        <h2
          className={merge(
            "m-0 max-w-full text-xl font-semibold text-foreground sm:text-2xl",
            classNames?.title,
          )}
          style={styles?.title}
        >
          {title ?? (isCode ? t(code[status].title) : null)}
        </h2>
        {(description ?? isCode) && (
          <p
            className={merge(
              "mt-2 mb-0 max-w-[min(28rem,100%)] text-default-600",
              classNames?.description,
            )}
            style={styles?.description}
          >
            {description ?? t(code[status].text)}
          </p>
        )}
        {extra && (
          <div
            className={merge("mt-6 flex flex-wrap justify-center gap-3", classNames?.extra)}
            style={styles?.extra}
          >
            {extra}
          </div>
        )}
        {children && <div className="mt-8 w-full max-w-lg">{children}</div>}
      </div>
    );
  },
);
Result.displayName = "Result";
export default Result;
