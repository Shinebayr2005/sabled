import "../../styles/base.css";
import "../field-base/styles.css";
import "../picker-base/styles.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useControllable } from "../../hooks/useControllable";
import { useFieldError } from "../form/context";
import { PickerField } from "../../utils/picker";
import type { FieldBaseProps } from "../../utils/field";
import Tree, { type TreeNode } from "../tree/Tree";
import { fold } from "../../utils/options";
import { t, useWords } from "../../utils/locale";

interface Common extends FieldBaseProps {
  classNames?: Partial<
    Record<
      | "wrapper"
      | "search"
      | "label"
      | "input"
      | "tree"
      | "empty"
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
      | "search"
      | "label"
      | "input"
      | "tree"
      | "empty"
      | "base"
      | "helper"
      | "trigger"
      | "panel",
      React.CSSProperties
    >
  >;

  data: TreeNode[];
  placeholder?: string;
  /** Show a search field that filters the tree. */
  searchable?: boolean;
  defaultExpandedKeys?: string[];
  /** Expand every branch when the panel opens. */
  expandAll?: boolean;
  /** Single mode: let parents be picked too. By default pressing a parent opens it. */
  selectableParents?: boolean;
  clearable?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  name?: string;
  id?: string;
  className?: string;
  emptyText?: React.ReactNode;
}
export interface TreeSelectSingleProps extends Common {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
}
export interface TreeSelectMultipleProps extends Common {
  /** Pick several with checkboxes; the value holds checked leaves. */
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
export type TreeSelectProps = TreeSelectSingleProps | TreeSelectMultipleProps;

const text = (n: TreeNode) =>
  n.textValue ??
  (typeof n.label === "string" || typeof n.label === "number" ? String(n.label) : "");

function index(nodes: TreeNode[], map = new Map<string, TreeNode>()) {
  for (const n of nodes) {
    map.set(n.key, n);
    if (n.children) index(n.children, map);
  }
  return map;
}
function branchKeys(nodes: TreeNode[], out: string[] = []) {
  for (const n of nodes)
    if (n.children?.length) {
      out.push(n.key);
      branchKeys(n.children, out);
    }
  return out;
}
/** Keep nodes that match (with their ancestors), and everything under a matching branch. */
function prune(nodes: TreeNode[], q: string): TreeNode[] {
  const out: TreeNode[] = [];
  for (const n of nodes) {
    if (fold(text(n)).includes(q)) out.push(n);
    else if (n.children) {
      const kids = prune(n.children, q);
      if (kids.length) out.push({ ...n, children: kids });
    }
  }
  return out;
}

/** A select whose options are a tree (categories, folders, org units). */
const TreeSelect = forwardRef<HTMLDivElement, TreeSelectProps>((props, ref) => {
  useWords();
  const {
    classNames,
    styles,
    data,
    multiple = false,
    value,
    defaultValue,
    onValueChange,
    placeholder,
    searchable = false,
    defaultExpandedKeys,
    expandAll = false,
    selectableParents = false,
    clearable = true,
    open: openProp,
    onOpenChange,
    name,
    emptyText = t("No results"),
    ...field
  } = props as TreeSelectSingleProps & { multiple?: boolean };
  const initial = (defaultValue ?? (multiple ? [] : null)) as string | string[] | null;
  const [val, setVal] = useControllable<string | string[] | null>(
    value as string | string[] | null | undefined,
    initial,
    onValueChange as (v: string | string[] | null) => void,
  );
  const [innerOpen, setInnerOpen] = useState(false);
  const open = openProp ?? innerOpen;
  const setOpen = (o: boolean) => {
    setInnerOpen(o);
    onOpenChange?.(o);
    if (!o) setQuery("");
  };
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const form = useFieldError(name, field.errorMessage, undefined, value);
  const nodes = useMemo(() => index(data), [data]);
  const list = Array.isArray(val) ? val : val == null ? [] : [val];
  const leaves = list.filter((k) => !nodes.get(k)?.children?.length);
  const shownKeys = multiple ? leaves : list;
  const q = fold(query.trim());
  const tree = q ? prune(data, q) : data;
  const allBranches = useMemo(() => branchKeys(data), [data]);
  const [expanded, setExpanded] = useState<string[]>(
    defaultExpandedKeys ?? (expandAll ? allBranches : []),
  );

  const display =
    shownKeys.length <= 2
      ? shownKeys.map((k) => text(nodes.get(k) ?? { key: k, label: k })).join(", ")
      : `${text(nodes.get(shownKeys[0])!)}, ${text(nodes.get(shownKeys[1])!)} +${shownKeys.length - 2}`;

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
        onFormReset={() => setVal(initial)}
        {...field}
        invalid={field.invalid || !!form.error}
        errorMessage={form.error ?? field.errorMessage}
        open={open}
        onOpenChange={setOpen}
        popup="tree"
        matchWidth
        display={display}
        hasValue={shownKeys.length > 0}
        placeholder={placeholder}
        onClear={clearable ? () => setVal(multiple ? [] : null) : undefined}
        name={name}
        formValue={multiple ? shownKeys : (shownKeys[0] ?? "")}
        panelClassName="min-w-56"
        initialFocus={searchable ? () => search.current : undefined}
        classNames={classNames}
        styles={styles}
      >
        {searchable && (
          <div
            className={merge("border-b border-default-200 p-2", classNames?.search)}
            style={styles?.search}
          >
            <label
              className={merge(
                "flex items-center gap-2 rounded-lg bg-default-100 px-2.5",
                classNames?.label,
              )}
              style={styles?.label}
            >
              <Icon name="search" size={14} className="text-default-500" />
              <input
                ref={search}
                aria-label={t("Search")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={merge(
                  "sb h-8 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-default-500",
                  classNames?.input,
                )}
                style={styles?.input}
                placeholder={t("Search…")}
              />
            </label>
          </div>
        )}
        <div className={merge("max-h-72 overflow-auto p-1", classNames?.tree)} style={styles?.tree}>
          {tree.length === 0 ? (
            <p
              className={merge("px-3 py-2 text-default-500", classNames?.empty)}
              style={styles?.empty}
            >
              {emptyText}
            </p>
          ) : (
            <Tree
              aria-label={typeof field.label === "string" ? field.label : t("Options")}
              data={tree}
              expandedKeys={q ? branchKeys(tree) : expanded}
              onExpandedChange={q ? undefined : setExpanded}
              selectionMode={multiple ? "none" : "single"}
              selectedKeys={multiple ? [] : list}
              onSelectionChange={(keys) => {
                if (multiple) return;
                form.clear();
                setVal(keys[0] ?? null);
                setOpen(false);
              }}
              checkable={multiple}
              selectBranches={multiple || selectableParents}
              checkedKeys={multiple ? list : undefined}
              onCheckedChange={
                multiple
                  ? (keys) => {
                      form.clear();
                      setVal(keys);
                    }
                  : undefined
              }
            />
          )}
        </div>
      </PickerField>
    </div>
  );
});
TreeSelect.displayName = "TreeSelect";
export default TreeSelect;
