// Small placeholder blocks for layout demos.
import type { ReactNode } from "react";

export const DemoBox = ({
  children,
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) => (
  <div
    className={`flex min-h-10 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm font-medium text-ink ${className}`}
  >
    {children}
  </div>
);
