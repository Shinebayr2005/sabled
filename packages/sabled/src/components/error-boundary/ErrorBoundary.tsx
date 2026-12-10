import "../../styles/base.css";
import "./styles.css";
import React from "react";

export interface ErrorFallbackProps {
  error: Error;
  /** Clear the error and render the children again. */
  reset: () => void;
}

export interface ErrorBoundaryProps {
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
export function ErrorFallback({ error, reset }: ErrorFallbackProps) {
  return (
    <div
      role="alert"
      className="sb flex flex-col items-start gap-2 rounded-xl border border-danger/30 bg-danger-50 p-4 text-sm text-danger-800 dark:bg-danger/10 dark:text-danger-200"
    >
      <strong className="font-semibold">Something went wrong</strong>
      <code className="max-w-full overflow-auto text-xs opacity-80">{error.message}</code>
      <button
        type="button"
        onClick={reset}
        className="mt-1 rounded-lg bg-danger px-3 py-1.5 text-xs font-semibold text-danger-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        Try again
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
    return fallback ?? <ErrorFallback error={error} reset={this.reset} />;
  }
}
export default ErrorBoundary;
