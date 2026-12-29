import { cx, merge } from "../../utils/cx";
import "../../styles/base.css";
import "../business/styles.css";
import React, { useState } from "react";
import type { DataFilters } from "../data-table";
import { useResizeObserver } from "../../hooks/useObservers";
import { Button } from "../button";
import { Chip } from "../chip";
import { Select } from "../select";
import { NumberInput } from "../number-input";
import { DateRangePicker } from "../date-range-picker";
import { Sheet } from "../sheet";
import { t, useWords } from "../../utils/locale";
export type FilterField = { key: string; label: string } & (
  | { type: "select"; options: { label: string; value: string }[] }
  | { type: "number" }
  | { type: "dates"; endKey: string }
);
export interface FilterBarProps {
  classNames?: Partial<Record<"field" | "base" | "filters" | "actions", string>>;
  styles?: Partial<Record<"field" | "base" | "filters" | "actions", React.CSSProperties>>;

  fields: readonly FilterField[];
  value: DataFilters;
  onChange: (next: DataFilters) => void;
  labels?: Partial<Record<"filters" | "apply" | "cancel" | "clear", string>>;
  className?: string;
}
function day(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function FilterBar({
  classNames,
  styles,
  fields,
  value,
  onChange,
  labels,
  className,
}: FilterBarProps) {
  useWords();
  const { ref, width } = useResizeObserver<HTMLDivElement>();
  const [draft, setDraft] = useState<DataFilters | null>(null);
  const mobile = width > 0 && width < 480;
  const text = {
    filters: t("Filters"),
    apply: t("Apply"),
    cancel: t("Cancel"),
    clear: t("Clear all"),
    ...labels,
  };
  function controls(v: DataFilters, update: (x: DataFilters) => void) {
    return (
      <div className={cx("sb-business-grid", classNames?.field)} style={styles?.field}>
        {fields.map((f) => {
          const x = v[f.key];

          if (f.type === "select")
            return (
              <Select
                key={f.key}
                label={f.label}
                options={f.options}
                value={String(x ?? "")}
                clearable
                onChange={(s) => {
                  const next = { ...v };
                  if (s === "") delete next[f.key];
                  else next[f.key] = String(s);
                  update(next);
                }}
              />
            );
          if (f.type === "dates") {
            const end = v[f.endKey];
            return (
              <DateRangePicker
                key={f.key}
                label={f.label}
                value={
                  x && end ? { start: new Date(x + "T00:00"), end: new Date(end + "T00:00") } : null
                }
                onValueChange={(r) => {
                  const next = { ...v };
                  if (r) {
                    next[f.key] = day(r.start);
                    next[f.endKey] = day(r.end);
                  } else {
                    delete next[f.key];
                    delete next[f.endKey];
                  }
                  update(next);
                }}
              />
            );
          }
          return (
            <NumberInput
              key={f.key}
              label={f.label}
              value={typeof x === "number" ? x : null}
              onValueChange={(n) => {
                const next = { ...v };
                if (n === null) delete next[f.key];
                else next[f.key] = n;
                update(next);
              }}
            />
          );
        })}
      </div>
    );
  }
  return (
    <div
      ref={ref}
      className={merge(cx("sb sb-business " + (className ?? "")), classNames?.base)}
      style={styles?.base}
    >
      {mobile ? (
        <Button variant="outlined" onClick={() => setDraft({ ...value })}>
          {text.filters}
        </Button>
      ) : (
        controls(value, onChange)
      )}
      <Sheet
        open={draft !== null}
        title={text.filters}
        onOpenChange={(open) => {
          if (!open) setDraft(null);
        }}
      >
        <div style={{ marginBottom: 16 }}>{controls(draft ?? value, setDraft)}</div>
        <div className={cx("sb-business-row", classNames?.filters)} style={styles?.filters}>
          <Button variant="flat" onClick={() => setDraft(null)}>
            {text.cancel}
          </Button>
          <Button
            color="primary"
            onClick={() => {
              if (draft) onChange(draft);
              setDraft(null);
            }}
          >
            {text.apply}
          </Button>
        </div>
      </Sheet>
      {Object.keys(value).length > 0 && (
        <div className={cx("sb-business-row", classNames?.actions)} style={styles?.actions}>
          {fields.map((f) => {
            if (value[f.key] === undefined) return null;
            const label =
              f.type === "dates"
                ? value[f.key] + " – " + value[f.endKey]
                : f.type === "select"
                  ? (f.options.find((o) => o.value === value[f.key])?.label ?? String(value[f.key]))
                  : String(value[f.key]);
            return (
              <Chip
                key={f.key}
                style={{ maxWidth: "100%" }}
                variant="flat"
                onClose={() => {
                  const next = { ...value };
                  delete next[f.key];
                  if (f.type === "dates") delete next[f.endKey];
                  onChange(next);
                }}
              >
                {f.label} · {label}
              </Chip>
            );
          })}
          <Button size="sm" variant="ghost" onClick={() => onChange({})}>
            {text.clear}
          </Button>
        </div>
      )}
    </div>
  );
}
