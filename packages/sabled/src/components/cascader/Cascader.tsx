import "../../styles/base.css";
import "../field-base/styles.css";
import "../picker-base/styles.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { useFieldError } from "../form/context";
import { PickerField } from "../../utils/picker";
import type { FieldBaseProps } from "../../utils/field";
import { t, useWords } from "../../utils/locale";

export interface CascaderOption {
  value: string;
  label: string;
  children?: CascaderOption[];
  disabled?: boolean;
}

export interface CascaderProps extends FieldBaseProps {
  classNames?: Partial<
    Record<
      | "wrapper"
      | "content"
      | "column"
      | "option"
      | "label"
      | "base"
      | "helper"
      | "trigger"
      | "panel",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "wrapper"
      | "content"
      | "column"
      | "option"
      | "label"
      | "base"
      | "helper"
      | "trigger"
      | "panel",
      React.CSSProperties
    >
  >;

  options: CascaderOption[];
  /** Path of values from the top level, e.g. ["asia", "mn", "ub"]. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[], options: CascaderOption[]) => void;
  /** Open the next column on hover instead of click. */
  expandTrigger?: "click" | "hover";
  /** Allow picking a parent, not only a leaf. */
  changeOnSelect?: boolean;
  /** Text between levels in the field. Default " / ". */
  separator?: string;
  placeholder?: string;
  clearable?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  name?: string;
  id?: string;
  className?: string;
}

function walk(options: CascaderOption[], path: string[]) {
  const out: CascaderOption[] = [];
  let level = options;
  for (const v of path) {
    const o = level.find((x) => x.value === v);
    if (!o) break;
    out.push(o);
    level = o.children ?? [];
  }
  return out;
}

/** Pick a path through nested options, one column per level (region → city → district). */
const Cascader = forwardRef<HTMLDivElement, CascaderProps>(
  (
    {
      classNames,
      styles,
      options,
      value,
      defaultValue = [],
      onValueChange,
      expandTrigger = "click",
      changeOnSelect = false,
      separator = " / ",
      placeholder,
      clearable = true,
      open: openProp,
      onOpenChange,
      name,
      ...field
    },
    ref,
  ) => {
    useWords();
    const [val, setValState] = useControllable(value, defaultValue, (v: string[]) =>
      onValueChange?.(v, walk(options, v)),
    );
    const [innerOpen, setInnerOpen] = useState(false);
    const open = openProp ?? innerOpen;
    const [path, setPath] = useState<string[]>(val);
    const root = useRef<HTMLDivElement>(null);
    const cols = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const form = useFieldError(name, field.errorMessage, undefined, value);

    const setOpen = (o: boolean) => {
      if (o) setPath(val);
      setInnerOpen(o);
      onOpenChange?.(o);
    };
    const chosen = walk(options, path);
    const columns: CascaderOption[][] = [options];
    chosen.forEach((o) => o.children?.length && columns.push(o.children));
    const commit = (p: string[]) => {
      form.clear();
      setValState(p);
    };
    const choose = (level: number, o: CascaderOption, viaKeyboard = false) => {
      if (o.disabled) return;
      const next = [...path.slice(0, level), o.value];
      setPath(next);
      if (!o.children?.length) {
        commit(next);
        setOpen(false);
      } else {
        if (changeOnSelect) commit(next);
        if (viaKeyboard)
          requestAnimationFrame(() =>
            listAt(level + 1)
              ?.querySelector<HTMLElement>("[role=option]:not([aria-disabled])")
              ?.focus(),
          );
      }
    };
    const listAt = (level: number) =>
      cols.current?.querySelectorAll<HTMLElement>("[role=listbox]").item(level) ?? null;
    const focusIn = (el: Element | null | undefined) => (el as HTMLElement | null)?.focus();

    const labels = walk(options, val).map((o) => o.label);
    return (
      <div
        ref={root}
        className={merge(
          cx(field.fullWidth === false ? "inline-block" : "w-full"),
          classNames?.wrapper,
        )}
        style={styles?.wrapper}
      >
        <PickerField
          onFormReset={() => setValState(defaultValue)}
          {...field}
          invalid={field.invalid || !!form.error}
          errorMessage={form.error ?? field.errorMessage}
          open={open}
          onOpenChange={setOpen}
          popup="listbox"
          display={labels.join(separator)}
          hasValue={labels.length > 0}
          placeholder={placeholder}
          onClear={clearable ? () => commit([]) : undefined}
          name={name}
          formValue={val.length ? val.join("/") : undefined}
          initialFocus={() =>
            cols.current?.querySelector<HTMLElement>('[aria-selected="true"]') ??
            cols.current?.querySelector<HTMLElement>("[role=option]:not([aria-disabled])")
          }
          classNames={classNames}
          styles={styles}
        >
          <div
            ref={cols}
            className={merge("flex max-w-[calc(100vw-2rem)] overflow-x-auto", classNames?.content)}
            style={styles?.content}
          >
            {columns.map((col, level) => (
              <ul
                key={level}
                role="listbox"
                aria-label={t("Level {1}", level + 1)}
                className={merge(
                  "max-h-72 min-w-40 overflow-auto border-default-200 p-1 [&+&]:border-s",
                  classNames?.column,
                )}
                style={styles?.column}
              >
                {col.map((o) => {
                  const on = path[level] === o.value;
                  const isParent = !!o.children?.length;
                  return (
                    <li
                      key={o.value}
                      role="option"
                      aria-selected={on}
                      aria-disabled={o.disabled || undefined}
                      tabIndex={-1}
                      onClick={() => choose(level, o)}
                      onMouseEnter={() =>
                        expandTrigger === "hover" &&
                        isParent &&
                        !o.disabled &&
                        setPath([...path.slice(0, level), o.value])
                      }
                      onKeyDown={(e) => {
                        const li = e.currentTarget;
                        const opts = [
                          ...li.parentElement!.querySelectorAll<HTMLElement>(
                            "[role=option]:not([aria-disabled])",
                          ),
                        ];
                        const i = opts.indexOf(li);
                        const rtl = getComputedStyle(li).direction === "rtl";
                        const into = rtl ? "ArrowLeft" : "ArrowRight";
                        const back = rtl ? "ArrowRight" : "ArrowLeft";
                        if (e.key === "ArrowDown") focusIn(opts[(i + 1) % opts.length]);
                        else if (e.key === "ArrowUp")
                          focusIn(opts[(i - 1 + opts.length) % opts.length]);
                        else if (e.key === "Home") focusIn(opts[0]);
                        else if (e.key === "End") focusIn(opts[opts.length - 1]);
                        else if ((e.key === into && isParent) || e.key === "Enter" || e.key === " ")
                          choose(level, o, true);
                        else if (e.key === back && level > 0) {
                          setPath(path.slice(0, level));
                          focusIn(listAt(level - 1)?.querySelector('[aria-selected="true"]'));
                        } else return;
                        e.preventDefault();
                      }}
                      className={merge(
                        cx(
                          "transition-colors flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 outline-none select-none hover:bg-default-100 focus-visible:bg-default-100 focus-visible:ring-2 focus-visible:ring-focus",
                          on && "bg-primary/10 font-medium text-primary-700 hover:bg-primary/15",
                          o.disabled && "cursor-not-allowed opacity-50",
                        ),
                        classNames?.option,
                      )}
                      style={styles?.option}
                    >
                      <span
                        className={merge("flex-1 truncate", classNames?.label)}
                        style={styles?.label}
                      >
                        {o.label}
                      </span>
                      {isParent && (
                        <Icon
                          name="chevronRight"
                          size={14}
                          className="shrink-0 text-default-400 rtl:rotate-180"
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </PickerField>
      </div>
    );
  },
);
Cascader.displayName = "Cascader";
export default Cascader;
