import type { SbColor } from "./props";

/** Shared look of CheckboxCard and RadioCard. */
export const cardBase =
  "sb group relative flex cursor-pointer gap-3 rounded-xl border-2 bg-content1 p-4 text-start transition-[border-color,background-color,box-shadow] duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus";

export const cardIdle = "border-default-200 hover:border-default-300";

export const cardOn: Record<SbColor, string> = {
  default: "border-default-800 bg-default-50",
  primary: "border-primary bg-primary/5",
  secondary: "border-secondary-500 bg-secondary-500/5",
  success: "border-success-500 bg-success-500/5",
  warning: "border-warning-500 bg-warning-500/5",
  danger: "border-danger-500 bg-danger-500/5",
};

export const indicatorOn: Record<SbColor, string> = {
  default: "border-default-800 bg-default-800 text-default-50",
  primary: "border-primary bg-primary text-primary-foreground",
  secondary: "border-secondary bg-secondary text-secondary-foreground",
  success: "border-success bg-success text-success-foreground",
  warning: "border-warning bg-warning text-warning-foreground",
  danger: "border-danger bg-danger text-danger-foreground",
};
