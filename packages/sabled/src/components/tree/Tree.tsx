import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";

export interface TreeNode {
  key: string;
  label: React.ReactNode;
  children?: TreeNode[];
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Plain text for type-ahead when `label` isn't a string. */
  textValue?: string;
}

/** Inner parts of Tree that `classNames` can style. */
export type TreeSlot = "base" | "item" | "label" | "checkbox";

export interface TreeProps {
  data: TreeNode[];
  /** Controlled list of expanded node keys. */
  expandedKeys?: string[];
  defaultExpandedKeys?: string[];
  onExpandedChange?: (keys: string[]) => void;
  /** How many nodes can be selected. */
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Show checkboxes; checking a parent checks everything under it. */
  checkable?: boolean;
  /** Whether nodes with children can be selected. When false, pressing one opens or closes it. Default true. */
  selectBranches?: boolean;
  /**
   * What opens a node with children: a press on the row (`"click"`, default),
   * a double click (`"doubleClick"`), or only the arrow (`false`). In a
   * checkable tree without selection a press checks, so only the arrow opens.
   */
  expandAction?: "click" | "doubleClick" | false;
  /** Fully checked nodes, parents included. */
  checkedKeys?: string[];
  defaultCheckedKeys?: string[];
  onCheckedChange?: (keys: string[]) => void;
  /** Enter or double click on a node, e.g. to open a file. */
  onAction?: (key: string) => void;
  /** Names the tree for screen readers. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<TreeSlot, string>>;
  styles?: Partial<Record<TreeSlot, React.CSSProperties>>;
}

interface Row {
  node: TreeNode;
  level: number;
  posinset: number;
  setsize: number;
  parent?: string;
}

type Checked = true | false | "mixed";

const textOf = (n: TreeNode) =>
  n.textValue ??
  (typeof n.label === "string" || typeof n.label === "number" ? String(n.label) : "");

const Chevron = ({ open }: { open: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    width="14"
    height="14"
    fill="none"
    aria-hidden
    // closed points to the inline end (left in right-to-left), open points down
    className={cx("transition-transform duration-150", open ? "rotate-90" : "rtl:rotate-180")}
  >
    <path
      d="M6 4l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** A nested list that opens and closes, for folders, categories or an org chart. */
const Tree = forwardRef<HTMLDivElement, TreeProps>(function Tree(
  {
    data,
    expandedKeys,
    defaultExpandedKeys = [],
    onExpandedChange,
    selectionMode = "single",
    selectedKeys,
    defaultSelectedKeys = [],
    selectBranches = true,
    expandAction = "click",
    onSelectionChange,
    checkable = false,
    checkedKeys,
    defaultCheckedKeys = [],
    onCheckedChange,
    onAction,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    className,
    classNames,
    styles,
  },
  ref,
) {
  const [expanded, setExpanded] = useControllable(
    expandedKeys,
    defaultExpandedKeys,
    onExpandedChange,
  );
  const [selected, setSelected] = useControllable(
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
  );
  const [checked, setChecked] = useControllable(checkedKeys, defaultCheckedKeys, onCheckedChange);
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const itemRefs = useRef(new Map<string, HTMLDivElement>());
  const typed = useRef({ text: "", at: 0 });

  const open = useMemo(() => new Set(expanded), [expanded]);

  // every node by key, with its parent, for checking and Left-arrow navigation
  const index = useMemo(() => {
    const byKey = new Map<string, { node: TreeNode; parent?: string }>();
    const walk = (nodes: TreeNode[], parent?: string) =>
      nodes.forEach((n) => {
        byKey.set(n.key, { node: n, parent });
        if (n.children) walk(n.children, n.key);
      });
    walk(data);
    return byKey;
  }, [data]);

  // the rows on screen: expanded branches only
  const rows = useMemo(() => {
    const out: Row[] = [];
    const walk = (nodes: TreeNode[], level: number, parent?: string) =>
      nodes.forEach((node, i) => {
        out.push({ node, level, posinset: i + 1, setsize: nodes.length, parent });
        if (node.children?.length && open.has(node.key)) walk(node.children, level + 1, node.key);
      });
    walk(data, 1);
    return out;
  }, [data, open]);

  // Collapsing branches stay on screen for a moment so their rows can fold
  // away (styles.css); opened rows grow in through @starting-style. Both are
  // derived from `open`, so a controlled expandedKeys animates too.
  const [prevOpen, setPrevOpen] = useState(open);
  const [closing, setClosing] = useState<Set<string>>(() => new Set());
  if (prevOpen !== open) {
    const gone = [...prevOpen].filter((k) => !open.has(k));
    setPrevOpen(open);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (gone.length && !reduced) setClosing((c) => new Set([...c, ...gone]));
  }
  useEffect(() => {
    if (!closing.size) return;
    const t = window.setTimeout(() => setClosing(new Set()), 180);
    return () => window.clearTimeout(t);
  }, [closing]);
  // no grow-in for the rows of the first render
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // what is drawn: the real rows plus the ones folding away
  const drawn = useMemo(() => {
    const out: (Row & { leaving: boolean })[] = [];
    const walk = (nodes: TreeNode[], level: number, leaving: boolean, parent?: string) =>
      nodes.forEach((node, i) => {
        out.push({ node, level, posinset: i + 1, setsize: nodes.length, parent, leaving });
        if (!node.children?.length) return;
        if (open.has(node.key)) walk(node.children, level + 1, leaving, node.key);
        else if (closing.has(node.key)) walk(node.children, level + 1, true, node.key);
      });
    walk(data, 1, false);
    return out;
  }, [data, open, closing]);
  const indexOf = useMemo(() => new Map(rows.map((r, i) => [r.node.key, i])), [rows]);

  /* ---------- checking (derived from the leaves) ---------- */

  const checkedSet = useMemo(() => new Set(checked), [checked]);
  const checkState = useMemo(() => {
    const state = new Map<string, Checked>();
    const visit = (n: TreeNode): Checked => {
      if (!n.children?.length) {
        const s = checkedSet.has(n.key);
        state.set(n.key, s);
        return s;
      }
      const kids = n.children.map(visit);
      const s: Checked = kids.every((k) => k === true)
        ? true
        : kids.some((k) => k !== false)
          ? "mixed"
          : false;
      state.set(n.key, s);
      return s;
    };
    data.forEach(visit);
    return state;
  }, [data, checkedSet]);

  const toggleCheck = (node: TreeNode) => {
    const on = checkState.get(node.key) !== true;
    const leaves = new Set([...checkedSet].filter((k) => !index.get(k)?.node.children?.length));
    const mark = (n: TreeNode) => {
      if (!!n.disabled && n !== node) return; // disabled branches keep their state
      if (n.children?.length) n.children.forEach(mark);
      else if (on) leaves.add(n.key);
      else leaves.delete(n.key);
    };
    mark(node);
    // report every fully checked node, parents included
    const out: string[] = [];
    const visit = (n: TreeNode): boolean => {
      const full = n.children?.length
        ? n.children.map(visit).every(Boolean) // visit all children, not just until one fails
        : leaves.has(n.key);
      if (full) out.push(n.key);
      return full;
    };
    data.forEach(visit);
    setChecked(out);
  };

  /* ---------- expanding, selecting, focus ---------- */

  const setOpen = (key: string, value: boolean) => {
    if (open.has(key) === value) return;
    setExpanded(value ? [...expanded, key] : expanded.filter((k) => k !== key));
  };

  // single: pick one; multiple: each press toggles that node
  const select = (node: TreeNode) => {
    if (node.disabled) return;
    if (!selectBranches && node.children?.length) {
      setOpen(node.key, !open.has(node.key));
      return;
    }
    if (selectionMode === "none") return;
    if (selectionMode === "single") {
      if (!(selected.length === 1 && selected[0] === node.key)) setSelected([node.key]);
    } else {
      setSelected(
        selected.includes(node.key)
          ? selected.filter((k) => k !== node.key)
          : [...selected, node.key],
      );
    }
  };

  const focus = (key: string) => {
    setFocusKey(key);
    itemRefs.current.get(key)?.focus();
  };

  const chosen = new Set(selected);
  // the one row in the Tab order: the focused one, else the first selected, else the first
  const tabKey =
    (focusKey && rows.some((r) => r.node.key === focusKey) && focusKey) ||
    rows.find((r) => chosen.has(r.node.key))?.node.key ||
    rows[0]?.node.key;

  const onKeyDown = (e: React.KeyboardEvent, row: Row, i: number) => {
    const { node } = row;
    const hasKids = !!node.children?.length;
    const isOpen = open.has(node.key);
    // right-to-left trees open with ← and close with →
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const key =
      rtl && e.key === "ArrowLeft"
        ? "ArrowRight"
        : rtl && e.key === "ArrowRight"
          ? "ArrowLeft"
          : e.key;
    switch (key) {
      case "ArrowDown":
        if (rows[i + 1]) focus(rows[i + 1].node.key);
        break;
      case "ArrowUp":
        if (rows[i - 1]) focus(rows[i - 1].node.key);
        break;
      case "ArrowRight":
        if (hasKids && !isOpen) setOpen(node.key, true);
        else if (hasKids) focus(node.children![0].key);
        break;
      case "ArrowLeft":
        if (hasKids && isOpen) setOpen(node.key, false);
        else if (row.parent) focus(row.parent);
        break;
      case "Home":
        focus(rows[0].node.key);
        break;
      case "End":
        focus(rows[rows.length - 1].node.key);
        break;
      case "Enter":
        if (node.disabled) break;
        select(node);
        onAction?.(node.key);
        break;
      case " ":
        if (node.disabled) break;
        if (checkable) toggleCheck(node);
        else select(node);
        break;
      default: {
        // type-ahead: jump to the next row starting with the typed letters
        if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
        const now = e.timeStamp;
        const t = typed.current;
        t.text = now - t.at > 600 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
        t.at = now;
        const order = [...rows.slice(i + 1), ...rows.slice(0, i + 1)];
        const hit = order.find((r) => textOf(r.node).toLowerCase().startsWith(t.text));
        if (hit) focus(hit.node.key);
        break;
      }
    }
    e.preventDefault();
  };

  return (
    <div
      ref={ref}
      role="tree"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-multiselectable={selectionMode === "multiple" || undefined}
      data-ready={ready || undefined}
      className={merge("sb sb-tree flex flex-col text-small", className, classNames?.base)}
      style={styles?.base}
    >
      {drawn.map((row) => {
        const { node, level } = row;
        const i = indexOf.get(node.key) ?? -1;
        if (row.leaving)
          // a copy of the row while it folds away: not focusable, not announced
          return (
            <div
              key={node.key}
              aria-hidden
              data-leaving
              style={{ paddingInlineStart: `${(level - 1) * 1.25 + 0.25}rem` }}
              className="sb-tree-row pointer-events-none flex select-none items-center gap-1.5 pe-2 text-foreground"
            >
              <span className="size-5 shrink-0" />
              {node.icon && <span className="flex shrink-0 text-default-500">{node.icon}</span>}
              <span className="truncate">{node.label}</span>
            </div>
          );
        const hasKids = !!node.children?.length;
        const isOpen = open.has(node.key);
        const isSelected = chosen.has(node.key);
        const state = checkState.get(node.key) ?? false;
        return (
          <div
            key={node.key}
            ref={(el) => {
              if (el) itemRefs.current.set(node.key, el);
              else itemRefs.current.delete(node.key);
            }}
            role="treeitem"
            tabIndex={node.key === tabKey ? 0 : -1}
            aria-level={level}
            aria-posinset={row.posinset}
            aria-setsize={row.setsize}
            aria-expanded={hasKids ? isOpen : undefined}
            aria-selected={selectionMode === "none" ? undefined : isSelected}
            aria-checked={checkable ? state : undefined}
            aria-disabled={!!node.disabled || undefined}
            onKeyDown={(e) => onKeyDown(e, row, i)}
            onFocus={() => setFocusKey(node.key)}
            onClick={() => {
              setFocusKey(node.key);
              if (node.disabled) return;
              const checks = checkable && selectionMode === "none";
              if (checks) toggleCheck(node);
              else select(node);
              // a press that checks stays a check; select() already opens
              // branches that can't be selected
              if (hasKids && expandAction === "click" && !checks && selectBranches)
                setOpen(node.key, !isOpen);
            }}
            onDoubleClick={() => {
              if (node.disabled) return;
              if (hasKids && expandAction === "doubleClick") setOpen(node.key, !isOpen);
              onAction?.(node.key);
            }}
            style={{
              paddingInlineStart: `${(level - 1) * 1.25 + 0.25}rem`,
              ...styles?.item,
            }}
            className={merge(
              cx(
                "sb-tree-row flex cursor-pointer select-none items-center gap-1.5 rounded-md pe-2 outline-none",
                "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus",
                isSelected
                  ? "bg-primary/10 text-primary-700"
                  : "text-foreground hover:bg-default-100",
                !!node.disabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
              ),
              classNames?.item,
            )}
          >
            {hasKids ? (
              <span
                aria-hidden
                className="sb-touch [--sb-touch:32px] flex size-5 shrink-0 items-center justify-center rounded text-default-500 hover:bg-default-200"
                onClick={(e) => {
                  e.stopPropagation();
                  setFocusKey(node.key);
                  setOpen(node.key, !isOpen);
                }}
              >
                <Chevron open={isOpen} />
              </span>
            ) : (
              <span aria-hidden className="size-5 shrink-0" />
            )}
            {checkable && (
              <span
                aria-hidden
                onClick={(e) => {
                  e.stopPropagation();
                  setFocusKey(node.key);
                  if (!node.disabled) toggleCheck(node);
                }}
                className={merge(
                  cx(
                    "flex size-4 shrink-0 items-center justify-center rounded border-2 transition-colors",
                    state === false
                      ? "border-default-400 bg-content1"
                      : "border-primary bg-primary text-primary-foreground",
                  ),
                  classNames?.checkbox,
                )}
                style={styles?.checkbox}
              >
                {state === true && (
                  <svg viewBox="0 0 16 16" width="12" height="12" fill="none">
                    <path
                      d="M3.5 8.5l3 3 6-7"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                {state === "mixed" && <span className="h-0.5 w-2 rounded-full bg-current" />}
              </span>
            )}
            {node.icon && (
              <span aria-hidden className="flex shrink-0 text-default-500">
                {node.icon}
              </span>
            )}
            <span className={merge("truncate", classNames?.label)} style={styles?.label}>
              {node.label}
            </span>
          </div>
        );
      })}
    </div>
  );
});

Tree.displayName = "Tree";

export default Tree;
