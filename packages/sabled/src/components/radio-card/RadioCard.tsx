import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId } from "react";
import { cx, merge } from "../../utils/cx";
import { useOptionalRadioGroup } from "../radio/context";
import type { SbColor } from "../../utils/props";
import { cardBase, cardIdle, cardOn, indicatorOn } from "../../utils/choiceCard";

export interface RadioCardProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "color" | "title"
> {
  value: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  addon?: React.ReactNode;
  color?: SbColor;
  indicator?: "start" | "end" | "none";
  classNames?: Partial<Record<"base" | "title" | "description" | "indicator", string>>;
  styles?: Partial<Record<"base" | "title" | "description" | "indicator", React.CSSProperties>>;
}

/**
 * A large selectable card backed by a real radio. Put several inside a
 * RadioGroup; arrow keys move between them like normal radios.
 */
const RadioCard = forwardRef<HTMLInputElement, RadioCardProps>(
  (
    {
      value,
      title,
      description,
      icon,
      addon,
      color: colorProp,
      indicator = "end",
      checked: checkedProp,
      onChange,
      disabled: disabledProp,
      name,
      className,
      classNames,
      styles,
      id: idProp,
      ...props
    },
    ref,
  ) => {
    const group = useOptionalRadioGroup();
    const auto = useId();
    const id = idProp ?? auto;
    const on = group ? group.value === value : !!checkedProp;
    const disabled = disabledProp ?? group?.disabled ?? false;
    const color = colorProp ?? (group?.color as SbColor | undefined) ?? "primary";
    const dot = (
      <span
        aria-hidden
        className={merge(
          cx(
            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            on ? indicatorOn[color] : "border-default-300 bg-content1",
          ),
          classNames?.indicator,
        )}
        style={styles?.indicator}
      >
        <span
          className={cx(
            "size-2 rounded-full bg-current transition-transform duration-150",
            on ? "scale-100" : "scale-0",
          )}
        />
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
          type="radio"
          className="sr-only"
          value={value}
          checked={on}
          disabled={disabled}
          name={name ?? group?.name}
          required={group?.isRequired}
          onChange={(e) => {
            onChange?.(e);
            if (e.target.checked) group?.onChange?.(value);
          }}
          {...props}
        />
        {indicator === "start" && dot}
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
        {indicator === "end" && dot}
      </label>
    );
  },
);
RadioCard.displayName = "RadioCard";
export default RadioCard;
