import { fieldHint } from "./describedBy";
/**
 * The field-plus-popup frame of the pickers (TreeSelect, Cascader,
 * ColorPicker, TimePicker, range and month pickers): a button-like box that
 * shows the value, opens a floating panel, moves focus into it and back.
 * Internal.
 */
import React, { useEffect, useId, useRef } from "react";
import { cx, merge } from "./cx";
import { Icon } from "./icons";
import { FieldFrame, fieldBox, type FieldBaseProps } from "./field";
import { FloatingPanel } from "./FloatingPanel";
import { FormValue } from "./FormValue";
import { useLatest } from "../hooks/useLatest";
import type { FloatingPlacement } from "../hooks/useFloating";
import { t, useWords } from "./locale";

export interface PickerFieldProps extends FieldBaseProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What the box shows; falls back to the placeholder when empty. */
  display?: React.ReactNode;
  placeholder?: React.ReactNode;
  /** Shows the clear button when given and there is a value. */
  onClear?: () => void;
  hasValue?: boolean;
  /** aria-haspopup of the trigger. */
  popup?: "listbox" | "tree" | "dialog" | "grid";
  icon?: React.ReactNode;
  placement?: FloatingPlacement;
  matchWidth?: boolean;
  /** Element inside the panel to focus when it opens (default: first focusable). */
  initialFocus?: () => HTMLElement | null | undefined;
  panelClassName?: string;
  panelLabel?: string;
  /** Name of the button that empties the field. */
  clearLabel?: string;
  id?: string;
  name?: string;
  /** Hidden inputs for forms. */
  formValue?: string | string[];
  /** Put the value back to its default when the surrounding form is reset. */
  onFormReset?: () => void;
  className?: string;
  classNames?: Partial<Record<"base" | "label" | "trigger" | "panel" | "helper", string>>;
  styles?: Partial<Record<"base" | "label" | "trigger" | "panel" | "helper", React.CSSProperties>>;
  children: React.ReactNode;
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function PickerField({
  open,
  onOpenChange,
  display,
  placeholder = t("Select…"),
  onClear,
  hasValue = false,
  popup = "dialog",
  icon,
  placement = "bottom-start",
  matchWidth = false,
  initialFocus,
  panelClassName,
  panelLabel,
  clearLabel = t("Clear"),
  label,
  "aria-label": ariaLabel,
  description,
  errorMessage,
  invalid = false,
  required = false,
  disabled = false,
  size = "md",
  variant = "filled",
  color = "default",
  radius = "md",
  fullWidth = true,
  id: idProp,
  name,
  formValue,
  onFormReset,
  className,
  classNames,
  styles,
  children,
}: PickerFieldProps) {
  useWords();
  const auto = useId();
  const id = idProp ?? auto;
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const focusTarget = useLatest(initialFocus);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      const raf = requestAnimationFrame(() => {
        // the current item of the grid, list or tree (its roving tab stop),
        // else the first control in the panel
        const el =
          focusTarget.current?.() ??
          panel.current?.querySelector<HTMLElement>(`[role="${popup}"] [tabindex="0"]`) ??
          panel.current?.querySelector<HTMLElement>(FOCUSABLE) ??
          panel.current;
        el?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(raf);
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      if (!box.current?.contains(document.activeElement)) trigger.current?.focus();
    }
  }, [open, focusTarget, popup]);

  const panelId = `${id}-panel`;
  return (
    <FieldFrame
      label={label}
      description={description}
      errorMessage={errorMessage}
      invalid={invalid}
      required={required}
      size={size}
      htmlFor={id}
      helperId={`${id}-h`}
      fullWidth={fullWidth}
      className={className}
      classNames={classNames}
      styles={styles}
    >
      <div
        ref={box}
        className={cx(
          fieldBox({
            size,
            variant,
            color,
            radius,
            focused: open,
            invalid,
            disabled,
            padded: false,
          }),
          "relative",
        )}
      >
        <button
          ref={trigger}
          id={id}
          type="button"
          role="combobox"
          aria-label={ariaLabel}
          aria-haspopup={popup}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-invalid={invalid || undefined}
          aria-required={required || undefined}
          aria-describedby={fieldHint(id, description, invalid && errorMessage)}
          disabled={disabled}
          onClick={() => onOpenChange(!open)}
          onKeyDown={(e) => {
            if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open) {
              e.preventDefault();
              onOpenChange(true);
            }
          }}
          className={merge(
            "sb flex w-full self-stretch min-w-0 items-center gap-2 bg-transparent ps-3 pe-16 text-start outline-none disabled:cursor-not-allowed",
            classNames?.trigger,
          )}
          style={styles?.trigger}
        >
          {icon && <span className="shrink-0 text-default-500">{icon}</span>}
          <span className={cx("min-w-0 flex-1 truncate", !hasValue && "text-default-600")}>
            {hasValue ? display : placeholder}
          </span>
          {/* Safari leaves the last one to three characters of a combobox button out
              of its value: VoiceOver read "Tokyo" as "To". These go instead. */}
          <span className="sr-only">{"\u00a0\u00a0\u00a0\u00a0"}</span>
        </button>
        <span className="pointer-events-none absolute end-3 flex items-center gap-1">
          {onClear && hasValue && !disabled && (
            <button
              type="button"
              aria-label={clearLabel}
              onClick={(e) => {
                e.stopPropagation();
                onClear();
                trigger.current?.focus();
              }}
              className="sb sb-press sb-press-sm pointer-events-auto -m-0.5 inline-flex size-6 items-center justify-center rounded text-default-400 hover:text-default-700"
            >
              <Icon name="close" size={14} />
            </button>
          )}
          <Icon
            name="chevronDown"
            size={16}
            className={cx(
              "text-default-500 transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </span>
        <FormValue
          name={name}
          value={formValue}
          required={required}
          disabled={disabled}
          onReset={onFormReset}
        />
      </div>
      <FloatingPanel
        ref={panel}
        id={panelId}
        role={popup === "dialog" ? "dialog" : undefined}
        aria-label={panelLabel ?? (typeof label === "string" ? label : ariaLabel)}
        tabIndex={-1}
        open={open}
        anchor={box}
        placement={placement}
        matchWidth={matchWidth}
        onDismiss={() => onOpenChange(false)}
        className={merge("outline-none", panelClassName, classNames?.panel)}
        style={styles?.panel}
      >
        {children}
      </FloatingPanel>
    </FieldFrame>
  );
}
