import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId } from "react";
import { cx } from "../../utils/cx";

export interface FieldsetProps extends Omit<
  React.FieldsetHTMLAttributes<HTMLFieldSetElement>,
  "title"
> {
  legend?: React.ReactNode;
  description?: React.ReactNode;
  /** `bordered` draws a box around the group; `plain` only spaces it. */
  variant?: "bordered" | "plain" | "filled";
  /** Space between the fields. Default md. */
  gap?: "sm" | "md" | "lg";
  classNames?: Partial<Record<"base" | "legend" | "description" | "content", string>>;
  styles?: Partial<Record<"base" | "legend" | "description" | "content", React.CSSProperties>>;
}

const gaps = { sm: "gap-3", md: "gap-4", lg: "gap-6" };
const looks = {
  bordered: "rounded-xl border border-default-200 p-5",
  filled: "rounded-xl border-0 bg-default-50 p-5 dark:bg-default-100/50",
  plain: "border-0 p-0",
};

/**
 * A titled group of related fields (a native fieldset + legend). `disabled`
 * disables every control inside at once.
 */
const Fieldset = forwardRef<HTMLFieldSetElement, FieldsetProps>(
  (
    {
      legend,
      description,
      variant = "bordered",
      gap = "md",
      className,
      classNames,
      styles,
      children,
      ...props
    },
    ref,
  ) => {
    const id = useId();
    return (
      <fieldset
        ref={ref}
        aria-describedby={description ? `${id}-d` : undefined}
        className={cx(
          "sb m-0 min-w-0 disabled:opacity-60",
          looks[variant],
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {legend && (
          <legend
            className={cx(
              "p-0 text-base font-semibold text-foreground",
              "float-start w-full",
              classNames?.legend,
            )}
            style={styles?.legend}
          >
            {legend}
          </legend>
        )}
        {description && (
          <p
            id={`${id}-d`}
            className={cx("clear-both pt-1 text-sm text-default-500", classNames?.description)}
            style={styles?.description}
          >
            {description}
          </p>
        )}
        <div
          className={cx(
            "clear-both flex flex-col",
            (legend || description) && "pt-4",
            gaps[gap],
            classNames?.content,
          )}
          style={styles?.content}
        >
          {children}
        </div>
      </fieldset>
    );
  },
);
Fieldset.displayName = "Fieldset";
export default Fieldset;
