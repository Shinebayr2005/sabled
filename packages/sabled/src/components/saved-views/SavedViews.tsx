import "../../styles/base.css";
import "../business/styles.css";
import React, { useState } from "react";
import { Input } from "../input";
import { Button } from "../button";
import { Chip } from "../chip";
import type { ColumnLayout, DataFilters } from "../data-table";
export interface TableView {
  filters: DataFilters;
  layout?: ColumnLayout;
}
export interface SavedViewsProps {
  views: Record<string, TableView>;
  current: TableView;
  onChange: (views: Record<string, TableView>) => void;
  onApply: (view: TableView) => void;
  label?: string;
  saveLabel?: string;
  className?: string;
}
export function SavedViews({
  views,
  current,
  onApply,
  onChange,
  label = "View name",
  saveLabel = "Save view",
  className,
}: SavedViewsProps) {
  const [name, setName] = useState("");
  const key = name.trim();
  return (
    <div className={"sb sb-business " + (className ?? "")}>
      <div className="sb-business-row" style={{ alignItems: "end" }}>
        <div style={{ flex: "1 1 9rem", minWidth: 0 }}>
          <Input fullWidth label={label} value={name} onValueChange={setName} />
        </div>
        <Button
          disabled={!key || Object.prototype.hasOwnProperty.call(views, key)}
          onClick={() => {
            onChange({ ...views, [key]: current });
            setName("");
          }}
        >
          {saveLabel}
        </Button>
      </div>
      <div className="sb-business-row">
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
            <button type="button" onClick={() => onApply(v)}>
              {k}
            </button>
          </Chip>
        ))}
      </div>
    </div>
  );
}
