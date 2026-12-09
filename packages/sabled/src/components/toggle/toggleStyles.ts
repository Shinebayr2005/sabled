import type { SbColor, SbSize } from "../../utils/props";

export type ToggleVariant = "flat" | "outlined" | "ghost";

/** Shared by Toggle and ToggleGroup items. */
export const toggleSize: Record<SbSize, string> = {
  sm: "h-8 min-w-8 gap-1.5 text-xs",
  md: "h-10 min-w-10 gap-2 text-sm",
  lg: "h-12 min-w-12 gap-2 text-base",
};

export const togglePad: Record<SbSize, string> = { sm: "px-2", md: "px-3", lg: "px-4" };

export const toggleBase =
  "sb inline-flex shrink-0 items-center justify-center rounded-lg font-medium transition-[background-color,color,border-color,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

export const toggleVariant: Record<ToggleVariant, string> = {
  flat: "border-2 border-transparent bg-default-100 text-default-700 hover:bg-default-200",
  outlined: "border-2 border-default-200 bg-transparent text-default-700 hover:bg-default-100",
  ghost: "border-2 border-transparent bg-transparent text-default-700 hover:bg-default-100",
};

/** Look when pressed. */
export const togglePressed: Record<SbColor, string> = {
  default:
    "aria-pressed:bg-default-800 aria-pressed:text-default-50 aria-pressed:border-transparent aria-checked:bg-default-800 aria-checked:text-default-50 aria-checked:border-transparent",
  primary:
    "aria-pressed:bg-primary-100 aria-pressed:text-primary-700 aria-pressed:border-primary-200 aria-checked:bg-primary-100 aria-checked:text-primary-700 aria-checked:border-primary-200",
  secondary:
    "aria-pressed:bg-secondary-100 aria-pressed:text-secondary-700 aria-pressed:border-secondary-200 aria-checked:bg-secondary-100 aria-checked:text-secondary-700 aria-checked:border-secondary-200",
  success:
    "aria-pressed:bg-success-100 aria-pressed:text-success-700 aria-pressed:border-success-200 aria-checked:bg-success-100 aria-checked:text-success-700 aria-checked:border-success-200",
  warning:
    "aria-pressed:bg-warning-100 aria-pressed:text-warning-800 aria-pressed:border-warning-200 aria-checked:bg-warning-100 aria-checked:text-warning-800 aria-checked:border-warning-200",
  danger:
    "aria-pressed:bg-danger-100 aria-pressed:text-danger-700 aria-pressed:border-danger-200 aria-checked:bg-danger-100 aria-checked:text-danger-700 aria-checked:border-danger-200",
};
