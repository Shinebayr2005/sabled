import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useId, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { itemDisabled, renamed, renamedValue } from "../../utils/deprecate";
import { OUTLINED_RENAMES } from "../../utils/renames";

export type AccordionVariant = "light" | "outlined" | "splitted" | "shadow";
/** Old AccordionVariant values, accepted until 1.0. */
type LegacyAccordionVariant = "bordered";
export type AccordionSelectionMode = "single" | "multiple";

/** Inner parts of Accordion that `classNames` can style. */
export type AccordionSlot =
  "base" | "item" | "heading" | "trigger" | "title" | "subtitle" | "indicator" | "content";

export interface AccordionItemProps {
  /** Unique key of the item, used by `expandedKeys`. */
  id: string;
  title: React.ReactNode;
  /** Smaller text under the title. */
  subtitle?: React.ReactNode;
  /** Shown before the title, e.g. an icon or avatar. */
  startContent?: React.ReactNode;
  /** Panel content. */
  children?: React.ReactNode;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
}

/** One section. Used only inside `<Accordion>`, which renders it. */
export const AccordionItem: React.FC<AccordionItemProps> = () => null;
AccordionItem.displayName = "AccordionItem";

export interface AccordionProps {
  /** `<AccordionItem>` elements. */
  children: React.ReactNode;
  /** `single`: opening one closes the others. `multiple`: any number open. */
  selectionMode?: AccordionSelectionMode;
  /** Controlled open item ids. */
  expandedKeys?: string[];
  /** Initially open item ids when uncontrolled. */
  defaultExpandedKeys?: string[];
  onExpandedChange?: (keys: string[]) => void;
  variant?: AccordionVariant | LegacyAccordionVariant;
  /** Less padding, for dense layouts. */
  compact?: boolean;
  /** @deprecated Use `compact`. Removed in 1.0. */
  isCompact?: boolean;
  disabled?: boolean;
  /** @deprecated Use `disabled`. Removed in 1.0. */
  isDisabled?: boolean;
  /** Mount every panel up front (by default a panel mounts the first time it opens). */
  keepContentMounted?: boolean;
  /** Heading level of each item's title, to fit the page outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Hide the chevron. */
  hideIndicator?: boolean;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<AccordionSlot, string>>;
}

const Chevron = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden className={className}>
    <path
      d="M6 4l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const baseVariant: Record<AccordionVariant, string> = {
  light: "",
  outlined: "rounded-xl border border-divider px-4",
  splitted: "flex flex-col gap-2",
  shadow: "rounded-xl bg-content1 px-4 shadow-md",
};
const itemVariant: Record<AccordionVariant, string> = {
  light: "",
  outlined: "",
  splitted: "rounded-xl bg-content1 px-4 shadow-sm ring-1 ring-divider",
  shadow: "",
};

/** Show and hide sections of related content, one or several at a time. */
const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    children,
    selectionMode = "single",
    expandedKeys,
    defaultExpandedKeys = [],
    onExpandedChange,
    variant: rawVariant = "light",
    compact: rawIsCompact = false,
    isCompact: legacyIsCompact,
    disabled: rawIsDisabled = false,
    isDisabled: legacyIsDisabled,
    keepContentMounted = false,
    headingLevel = 3,
    hideIndicator = false,
    className,
    classNames,
  },
  ref,
) {
  const variant = renamedValue<AccordionVariant, LegacyAccordionVariant>(
    "Accordion",
    "variant",
    rawVariant,
    OUTLINED_RENAMES,
  );
  const isCompact = renamed("Accordion", "isCompact", "compact", legacyIsCompact, rawIsCompact);
  const isDisabled = renamed(
    "Accordion",
    "isDisabled",
    "disabled",
    legacyIsDisabled,
    rawIsDisabled,
  );
  const items = React.Children.toArray(children)
    .filter(
      (c): c is React.ReactElement<AccordionItemProps> =>
        React.isValidElement(c) && c.type === AccordionItem,
    )
    .map((c) => c.props);
  const [open, setOpen] = useControllable(expandedKeys, defaultExpandedKeys, onExpandedChange);
  const baseId = useId();
  const triggers = useRef(new Map<string, HTMLButtonElement>());
  const H = `h${headingLevel}` as "h3";
  // content mounts on first open and stays, so closing can animate
  const [seen, setSeen] = useState<string[]>(open);
  if (open.some((k) => !seen.includes(k))) setSeen([...new Set([...seen, ...open])]);

  const toggle = (key: string) => {
    const isOpen = open.includes(key);
    if (selectionMode === "single") setOpen(isOpen ? [] : [key]);
    else setOpen(isOpen ? open.filter((k) => k !== key) : [...open, key]);
  };

  // Up/Down/Home/End move between headers (WAI-ARIA accordion pattern)
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const usable = items
      .map((it, i) => (!isDisabled && !itemDisabled("AccordionItem", it) ? i : -1))
      .filter((i) => i >= 0);
    const pos = usable.indexOf(index);
    const target =
      e.key === "ArrowDown"
        ? usable[(pos + 1) % usable.length]
        : e.key === "ArrowUp"
          ? usable[(pos - 1 + usable.length) % usable.length]
          : e.key === "Home"
            ? usable[0]
            : e.key === "End"
              ? usable[usable.length - 1]
              : undefined;
    if (target === undefined) return;
    e.preventDefault();
    triggers.current.get(items[target].id)?.focus();
  };

  const divided = variant === "light" || variant === "outlined" || variant === "shadow";

  return (
    <div
      ref={ref}
      className={cx(
        "sb w-full",
        baseVariant[variant],
        divided && "divide-y divide-divider",
        className,
        classNames?.base,
      )}
    >
      {items.map((it, i) => {
        const isOpen = open.includes(it.id);
        const disabled = isDisabled || itemDisabled("AccordionItem", it);
        const triggerId = `${baseId}-trigger-${it.id}`;
        const panelId = `${baseId}-panel-${it.id}`;
        return (
          <div
            key={it.id}
            data-open={isOpen || undefined}
            className={cx(itemVariant[variant], classNames?.item)}
          >
            <H className={cx("m-0", classNames?.heading)}>
              <button
                ref={(el) => {
                  if (el) triggers.current.set(it.id, el);
                  else triggers.current.delete(it.id);
                }}
                type="button"
                id={triggerId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={disabled}
                onClick={() => toggle(it.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cx(
                  "flex w-full items-center gap-3 text-left outline-none",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus rounded-md",
                  isCompact ? "py-2" : "py-4",
                  disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                  classNames?.trigger,
                )}
              >
                {it.startContent && <span className="flex shrink-0">{it.startContent}</span>}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cx(
                      "font-medium text-foreground",
                      isCompact ? "text-small" : "text-medium",
                      classNames?.title,
                    )}
                  >
                    {it.title}
                  </span>
                  {it.subtitle && (
                    <span className={cx("text-small text-default-500", classNames?.subtitle)}>
                      {it.subtitle}
                    </span>
                  )}
                </span>
                {!hideIndicator && (
                  <Chevron
                    className={cx(
                      "shrink-0 text-default-400 transition-transform duration-200 motion-reduce:transition-none",
                      isOpen && "rotate-90",
                      classNames?.indicator,
                    )}
                  />
                )}
              </button>
            </H>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={cx(
                "sb-accordion-panel grid",
                isOpen ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
              )}
            >
              <div className="min-h-0 overflow-hidden">
                {(isOpen || keepContentMounted || seen.includes(it.id)) && (
                  <div
                    className={cx(
                      "text-small text-default-600",
                      isCompact ? "pb-2" : "pb-4",
                      classNames?.content,
                    )}
                  >
                    {it.children}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
});

Accordion.displayName = "Accordion";

export default Accordion;
