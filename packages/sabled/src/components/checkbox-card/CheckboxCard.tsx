import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { useCheckboxGroup } from "../checkbox/context";
import type { SbColor } from "../../utils/props";
import { cardBase, cardIdle, cardOn, indicatorOn } from "../../utils/choiceCard";

export interface CheckboxCardProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "color" | "title"
> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Shown on the left, e.g. an icon or logo. */
  icon?: React.ReactNode;
  /** Shown on the right, e.g. a price. */
  addon?: React.ReactNode;
  color?: SbColor;
  /** Where the check box sits. `none` hides it (the border alone shows the state). */
  indicator?: "start" | "end" | "none";
  onCheckedChange?: (checked: boolean) => void;
  classNames?: Partial<Record<"base" | "title" | "description" | "indicator", string>>;
  styles?: Partial<Record<"base" | "title" | "description" | "indicator", React.CSSProperties>>;
}

/**
 * A large selectable card backed by a real checkbox. Works alone or inside a
 * CheckboxGroup (pass `value`).
 */
const CheckboxCard = forwardRef<HTMLInputElement, CheckboxCardProps>(
  (
    {
      title,
      description,
      icon,
      addon,
      color: colorProp,
      indicator = "end",
      checked,
      defaultChecked = false,
      onChange,
      onCheckedChange,
      disabled: disabledProp,
      value,
      name,
      className,
      classNames,
      styles,
      id: idProp,
      ...props
    },
    ref,
  ) => {
    const group = useCheckboxGroup();
    const auto = useId();
    const id = idProp ?? auto;
    const [own, setOwn] = useControllable(checked, defaultChecked, onCheckedChange);
    const inGroup = !!group && value !== undefined;
    const on = inGroup ? group.value.includes(String(value)) : own;
    const disabled = disabledProp ?? group?.isDisabled ?? false;
    const color = colorProp ?? group?.color ?? "primary";
    const box = (
      <span
        aria-hidden
        className={merge(
          cx(
            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
            on ? indicatorOn[color] : "border-default-300 bg-content1",
          ),
          classNames?.indicator,
        )}
        style={styles?.indicator}
      >
        {on && <Icon name="check" size={14} strokeWidth={3} />}
      </span>
    );
    return (
      <label
        htmlFor={id}
        data-checked={on || undefined}
        data-disabled={disabled || undefined}
        className={merge(
          cx(cardBase, on ? cardOn[color] : cardIdle, disabled && "cursor-not-allowed opacity-50"),
          className,
          classNames?.base,
        )}
        style={styles?.base}
      >
        <input
          ref={ref}
          id={id}
          type="checkbox"
          className="sr-only"
          checked={on}
          disabled={disabled}
          name={name ?? group?.name}
          value={value}
          aria-describedby={group?.describedBy}
          onChange={(e) => {
            onChange?.(e);
            if (inGroup) group.toggle(String(value), e.target.checked);
            else setOwn(e.target.checked);
          }}
          {...props}
        />
        {indicator === "start" && box}
        {icon && <span className="flex shrink-0 items-start text-default-600">{icon}</span>}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            className={merge("font-medium text-foreground", classNames?.title)}
            style={styles?.title}
          >
            {title}
          </span>
          {description && (
            <span
              className={merge("text-sm text-default-500", classNames?.description)}
              style={styles?.description}
            >
              {description}
            </span>
          )}
        </span>
        {addon && <span className="shrink-0 text-sm font-medium text-foreground">{addon}</span>}
        {indicator === "end" && box}
      </label>
    );
  },
);
CheckboxCard.displayName = "CheckboxCard";
export default CheckboxCard;
