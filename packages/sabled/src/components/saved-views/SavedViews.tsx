import { cx, merge } from "../../utils/cx";
import "../../styles/base.css";
import "../business/styles.css";
import React, { useState } from "react";
import { Input } from "../input";
import { Button } from "../button";
import { Chip } from "../chip";
import type { ColumnLayout, DataFilters } from "../data-table";
import { t, useWords } from "../../utils/locale";
export interface TableView {
  filters: DataFilters;
  layout?: ColumnLayout;
}
export interface SavedViewsProps {
  classNames?: Partial<Record<"base" | "items" | "actions", string>>;
  styles?: Partial<Record<"base" | "items" | "actions", React.CSSProperties>>;

  views: Record<string, TableView>;
  current: TableView;
  onChange: (views: Record<string, TableView>) => void;
  onApply: (view: TableView) => void;
  label?: string;
  saveLabel?: string;
  className?: string;
}
export function SavedViews({
  classNames,
  styles,
  views,
  current,
  onApply,
  onChange,
  label = t("View name"),
  saveLabel = t("Save view"),
  className,
}: SavedViewsProps) {
  useWords();
  const [name, setName] = useState("");
  const key = name.trim();
  return (
    <div
      className={merge(cx("sb sb-business sb-saved-views", className), classNames?.base)}
      style={styles?.base}
    >
      <div className={cx("sb-business-row", classNames?.items)} style={styles?.items}>
        <div style={{ flex: "1 1 9rem", minWidth: 0 }}>
          <Input
            fullWidth
            aria-label={label}
            placeholder={label}
            value={name}
            onValueChange={setName}
          />
        </div>
        <Button
          variant="flat"
          disabled={!key || Object.prototype.hasOwnProperty.call(views, key)}
          onClick={() => {
            onChange({ ...views, [key]: current });
            setName("");
          }}
        >
          {saveLabel}
        </Button>
      </div>
      {Object.keys(views).length > 0 && (
        <div className={cx("sb-business-row", classNames?.actions)} style={styles?.actions}>
          {Object.entries(views).map(([k, v]) => (
            <Chip
              key={k}
              style={{ maxWidth: "100%" }}
              onClose={() => {
                const next = { ...views };
                delete next[k];
                onChange(next);
              }}
            >
              <button type="button" className="sb-press" onClick={() => onApply(v)}>
                {k}
              </button>
            </Chip>
          ))}
        </div>
      )}
    </div>
  );
}
