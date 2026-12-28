import { merge } from "../../utils/cx";
import "../../styles/base.css";
import "./styles.css";
import React from "react";
import { t, useWords } from "../../utils/locale";

export interface ErrorFallbackProps {
  classNames?: Partial<Record<"base" | "title" | "message" | "retry", string>>;
  styles?: Partial<Record<"base" | "title" | "message" | "retry", React.CSSProperties>>;

  error: Error;
  /** Clear the error and render the children again. */
  reset: () => void;
}

export interface ErrorBoundaryProps extends Pick<ErrorFallbackProps, "styles" | "classNames"> {
  children: React.ReactNode;
  /** What to show instead. A node, or a function that gets the error and `reset`. Default: a small card with a retry button. */
  fallback?: React.ReactNode | ((p: ErrorFallbackProps) => React.ReactNode);
  /** Report the error (Sentry, logs). */
  onError?: (error: Error, info: React.ErrorInfo) => void;
  /** Called by `reset`, before rendering again. */
  onReset?: () => void;
  /** Reset automatically when any of these change (e.g. the route). */
  resetKeys?: unknown[];
}

interface State {
  error: Error | null;
}

/** The default fallback card. */
export function ErrorFallback({ error, reset, classNames, styles }: ErrorFallbackProps) {
  useWords();
  return (
    <div
      role="alert"
      className={merge(
        "sb flex flex-col items-start gap-2 rounded-xl border border-danger/30 bg-danger-50 p-4 text-sm text-danger-800",
        classNames?.base,
      )}
      style={styles?.base}
    >
      <strong className={merge("font-semibold", classNames?.title)} style={styles?.title}>
        {t("Something went wrong")}
      </strong>
      <code
        className={merge("max-w-full overflow-auto text-xs opacity-80", classNames?.message)}
        style={styles?.message}
      >
        {error.message}
      </code>
      <button
        type="button"
        onClick={reset}
        className={merge(
          "sb sb-press mt-1 rounded-lg bg-danger px-3 py-1.5 text-xs font-semibold text-danger-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          classNames?.retry,
        )}
        style={styles?.retry}
      >
        {t("Try again")}
      </button>
    </div>
  );
}

/** Catches render errors below it and shows a fallback instead of a blank page. */
class ErrorBoundary extends React.Component<ErrorBoundaryProps, State> {
  static displayName = "ErrorBoundary";
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State {
    return { error };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.props.onError?.(error, info);
  }
  componentDidUpdate(prev: ErrorBoundaryProps) {
    const a = prev.resetKeys ?? [];
    const b = this.props.resetKeys ?? [];
    if (this.state.error && (a.length !== b.length || a.some((k, i) => !Object.is(k, b[i]))))
      this.reset();
  }
  reset = () => {
    this.props.onReset?.();
    this.setState({ error: null });
  };
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const { fallback } = this.props;
    if (typeof fallback === "function") return fallback({ error, reset: this.reset });
    return (
      fallback ?? (
        <ErrorFallback
          styles={this.props.styles}
          classNames={this.props.classNames}
          error={error}
          reset={this.reset}
        />
      )
    );
  }
}
export default ErrorBoundary;
