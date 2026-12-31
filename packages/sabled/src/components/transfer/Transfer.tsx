import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useImperativeHandle, useMemo, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { FormValue } from "../../utils/FormValue";
import Checkbox from "../checkbox/Checkbox";
import {
  defaultFilter,
  toOption,
  type ListOption,
  type ListOptionInput,
} from "../../utils/options";
import { useKeepFocus } from "../../hooks/useKeepFocus";
import { announce } from "../../utils/announce";
import { t, useWords } from "../../utils/locale";

export interface TransferProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue"
> {
  classNames?: Partial<Record<"base" | "actions" | "action", string>>;
  styles?: Partial<Record<"base" | "actions" | "action", React.CSSProperties>>;

  /** Every item, on either side. */
  options: ListOptionInput[];
  /** Values on the right (the chosen side). */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Titles of the two lists. Default ["Available", "Selected"]. */
  titles?: [React.ReactNode, React.ReactNode];
  /** Search fields above each list. */
  searchable?: boolean;
  filter?: (option: ListOption, query: string) => boolean;
  /** List height in px. Default 240. Capped at 10rem in narrow containers. */
  height?: number;
  disabled?: boolean;
  renderItem?: (option: ListOption) => React.ReactNode;
  /** Form field name: one hidden input per chosen value. */
  name?: string;
}

interface PaneProps {
  title: React.ReactNode;
  items: ListOption[];
  checked: Set<string>;
  setChecked: (s: Set<string>) => void;
  searchable: boolean;
  filter: (o: ListOption, q: string) => boolean;
  height: number;
  disabled: boolean;
  renderItem?: (o: ListOption) => React.ReactNode;
  onMoveOne: (v: string) => void;
}

function Pane({
  title,
  items,
  checked,
  setChecked,
  searchable,
  filter,
  height,
  disabled,
  renderItem,
  onMoveOne,
}: PaneProps) {
  useWords();
  const [q, setQ] = useState("");
  const id = useId();
  const shown = q ? items.filter((o) => filter(o, q)) : items;
  const pickable = shown.filter((o) => !o.disabled);
  const n = pickable.filter((o) => checked.has(o.value)).length;
  const all = n > 0 && n === pickable.length;
  return (
    <section
      aria-labelledby={`${id}-t`}
      className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-default-200 bg-content1"
    >
      <header className="flex items-center gap-2 border-b border-default-200 px-3 py-2">
        <Checkbox
          size="sm"
          aria-label={t("Select all")}
          checked={all}
          indeterminate={n > 0 && !all}
          disabled={disabled || pickable.length === 0}
          onValueChange={(on) => {
            const next = new Set(checked);
            for (const o of pickable) {
              if (on) next.add(o.value);
              else next.delete(o.value);
            }
            setChecked(next);
          }}
        />
        <span id={`${id}-t`} className="flex-1 text-sm font-medium text-foreground">
          {title}
        </span>
        <span className="text-xs text-default-500 tabular-nums">
          {n ? `${n}/` : ""}
          {items.length}
        </span>
      </header>
      {searchable && (
        <div className="border-b border-default-200 p-2">
          <label className="flex items-center gap-2 rounded-lg bg-default-100 px-2.5">
            <Icon name="search" size={14} className="text-default-500" />
            <input
              type="search"
              aria-label={t("Search {1}", typeof title === "string" ? title : t("list"))}
              value={q}
              disabled={disabled}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("Search…")}
              className="sb h-8 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-default-500"
            />
          </label>
        </div>
      )}
      <ul
        className="sb-transfer-list overflow-auto p-1"
        style={{ "--sb-transfer-height": height + "px" } as React.CSSProperties}
      >
        {shown.length === 0 && (
          <li className="flex h-full items-center justify-center text-sm text-default-400">
            {q ? t("No results") : t("Empty")}
          </li>
        )}
        {shown.map((o) => (
          <li
            key={o.value}
            onDoubleClick={() => !disabled && !o.disabled && onMoveOne(o.value)}
            className="rounded-lg px-2 py-1.5 hover:bg-default-100"
          >
            <Checkbox
              size="sm"
              checked={checked.has(o.value)}
              disabled={disabled || o.disabled}
              onValueChange={(on) => {
                const next = new Set(checked);
                if (on) next.add(o.value);
                else next.delete(o.value);
                setChecked(next);
              }}
            >
              {renderItem ? (
                renderItem(o)
              ) : (
                <span className="flex flex-col">
                  <span>{o.label}</span>
                  {o.description && (
                    <span className="text-xs text-default-500">{o.description}</span>
                  )}
                </span>
              )}
            </Checkbox>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Two lists that stack in narrow containers: tick items and move them across. For picking
 * permissions, columns or team members from a long list.
 */
const Transfer = forwardRef<HTMLDivElement, TransferProps>(
  (
    {
      classNames,
      styles,
      options: raw,
      value,
      defaultValue = [],
      onValueChange,
      titles = [t("Available"), t("Selected")],
      searchable = false,
      filter,
      height = 240,
      disabled = false,
      renderItem,
      name,
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const options = useMemo(() => raw.map(toOption), [raw]);
    const [chosen, setChosen] = useControllable(value, defaultValue, onValueChange);
    const [left, setLeft] = useState<Set<string>>(new Set());
    const [right, setRight] = useState<Set<string>>(new Set());
    const inRight = new Set(chosen);
    const source = options.filter((o) => !inRight.has(o.value));
    // keep the order the caller chose for the right side
    const target = chosen
      .map((v) => options.find((o) => o.value === v))
      .filter((o): o is ListOption => !!o);

    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => box.current!, []);
    // The arrow is off once its items have moved: back to the list they left,
    // or to the other one when that is empty.
    useKeepFocus(box, (lost) => {
      const all = [...(box.current?.querySelectorAll<HTMLElement>("header input") ?? [])];
      if (lost.previousElementSibling) all.reverse();
      return all.find((el) => !el.matches(":disabled"));
    });
    const say = (vals: string[], to: number) => {
      const names = vals.map((v) => options.find((o) => o.value === v)?.label ?? v);
      announce(
        t(
          "Moved {1} to {2}",
          names.length === 1 && typeof names[0] === "string" ? names[0] : names.length,
          typeof titles[to] === "string" ? titles[to] : t(to ? "selected" : "available"),
        ),
      );
    };
    const toRight = (vals: string[]) => {
      say(vals, 1);
      setChosen([...chosen, ...vals.filter((v) => !inRight.has(v))]);
      setLeft(new Set());
    };
    const toLeft = (vals: string[]) => {
      say(vals, 0);
      const out = new Set(vals);
      setChosen(chosen.filter((v) => !out.has(v)));
      setRight(new Set());
    };
    const leftPick = [...left].filter((v) => !inRight.has(v));
    const rightPick = [...right].filter((v) => inRight.has(v));
    const btn =
      "sb inline-flex size-8 items-center justify-center rounded-lg border border-default-200 bg-content1 text-default-700 transition-colors hover:bg-default-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-40";

    return (
      <div
        ref={box}
        className={merge(
          "sb sb-transfer flex w-full flex-wrap items-stretch gap-3",
          className,
          classNames?.base,
        )}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <Pane
          title={titles[0]}
          items={source}
          checked={left}
          setChecked={setLeft}
          searchable={searchable}
          filter={filter ?? defaultFilter}
          height={height}
          disabled={disabled}
          renderItem={renderItem}
          onMoveOne={(v) => toRight([v])}
        />
        <div
          className={merge(
            "sb-transfer-actions flex flex-col items-center justify-center gap-2",
            classNames?.actions,
          )}
          style={styles?.actions}
        >
          <button
            type="button"
            className={merge(cx(btn), classNames?.action)}
            style={styles?.action}
            aria-label={t(
              "Move {1} to {2}",
              leftPick.length || "",
              typeof titles[1] === "string" ? titles[1] : t("selected"),
            ).replace("  ", " ")}
            disabled={disabled || leftPick.length === 0}
            onClick={() => toRight(leftPick)}
          >
            <Icon name="chevronRight" size={16} />
          </button>
          <button
            type="button"
            className={merge(cx(btn), classNames?.action)}
            style={styles?.action}
            aria-label={t(
              "Move {1} to {2}",
              rightPick.length || "",
              typeof titles[0] === "string" ? titles[0] : t("available"),
            ).replace("  ", " ")}
            disabled={disabled || rightPick.length === 0}
            onClick={() => toLeft(rightPick)}
          >
            <Icon name="chevronLeft" size={16} />
          </button>
        </div>
        <Pane
          title={titles[1]}
          items={target}
          checked={right}
          setChecked={setRight}
          searchable={searchable}
          filter={filter ?? defaultFilter}
          height={height}
          disabled={disabled}
          renderItem={renderItem}
          onMoveOne={(v) => toLeft([v])}
        />
        <FormValue name={name} value={chosen} onReset={() => setChosen(defaultValue)} />
      </div>
    );
  },
);
Transfer.displayName = "Transfer";
export default Transfer;
