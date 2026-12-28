import "../../styles/base.css";
import "../listbox-base/styles.css";
import "./styles.css";
import React, {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import Portal from "../../utils/Portal";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import {
  Highlight,
  OptionList,
  defaultFilter,
  optionId,
  step,
  type ListOption,
} from "../../utils/listbox";
import { useControllable } from "../../hooks/useControllable";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { useLatest } from "../../hooks/useLatest";
import { usePresence } from "../../hooks/usePresence";
import { lockScroll, unlockScroll } from "../../utils/scrollLock";
import { formatHotkey, hasModifier, isTyping, matchHotkey, parseHotkey } from "../../utils/hotkey";
import { t, useWords } from "../../utils/locale";

export interface Command {
  key: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  /** Heading the command is listed under. */
  group?: string;
  /**
   * Keyboard shortcut that runs the command without opening the palette, e.g.
   * "mod+n" (⌘N / Ctrl+N), "shift+d" or "?". Shown at the end of the row in
   * the reader's platform style. Turn running off with `commandShortcuts={false}`.
   */
  shortcut?: string;
  /** Extra words that should match, e.g. synonyms. */
  keywords?: string[];
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  classNames?: Partial<
    Record<
      | "base"
      | "backdrop"
      | "panel"
      | "header"
      | "input"
      | "shortcut"
      | "icon"
      | "content"
      | "label"
      | "description"
      | "footer",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "base"
      | "backdrop"
      | "panel"
      | "header"
      | "input"
      | "shortcut"
      | "icon"
      | "content"
      | "label"
      | "description"
      | "footer",
      React.CSSProperties
    >
  >;

  commands: Command[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called with the chosen command (after its own onSelect). */
  onSelect?: (command: Command) => void;
  /** Keyboard shortcut that opens it: "mod+k" (⌘K / Ctrl+K) by default; `false` for none. */
  hotkey?: string | false;
  /** Run a command when its `shortcut` is pressed, palette open or not. Default true. */
  commandShortcuts?: boolean;
  /**
   * Where the shortcuts listen: the whole page (default) or only while focus is
   * inside this element, e.g. an editor area. Plain keys ("n", "?") never fire
   * while typing in a text field; combos with Ctrl, ⌘ or Alt always do.
   */
  shortcutScope?: React.RefObject<HTMLElement | null>;
  placeholder?: string;
  emptyText?: React.ReactNode;
  /** Keep the text after closing. */
  keepQuery?: boolean;
  /** Shown under the list, e.g. key hints. */
  footer?: React.ReactNode;
  className?: string;
}

/**
 * A searchable list of commands in a dialog (⌘K / Ctrl+K). Type to filter,
 * arrows to move, Enter to run, Esc to close.
 */
const CommandPalette = forwardRef<HTMLDivElement, CommandPaletteProps>(
  (
    {
      classNames,
      styles,
      commands,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      onSelect,
      hotkey = "mod+k",
      commandShortcuts = true,
      shortcutScope,
      placeholder = t("Type a command or search…"),
      emptyText = t("No results"),
      keepQuery = false,
      footer,
      className,
    },
    ref,
  ) => {
    useWords();
    const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => box.current!, []);
    const presence = usePresence(open, 140);
    useFocusTrap(box, open);
    const id = useId();
    const toggle = useLatest(() => setOpen(!open));
    const runShortcut = useLatest((c: Command) => {
      setOpen(false);
      c.onSelect?.();
      onSelect?.(c);
    });
    // parsed once per change of the list, not on every key press
    const shortcuts = useMemo(
      () =>
        commandShortcuts
          ? commands.filter((c) => c.shortcut).map((c) => [parseHotkey(c.shortcut!), c] as const)
          : [],
      [commands, commandShortcuts],
    );
    useEffect(() => {
      const open = hotkey ? parseHotkey(hotkey) : null;
      if (!open && !shortcuts.length) return;
      const on = (e: KeyboardEvent) => {
        if (e.defaultPrevented || e.isComposing) return;
        const scope = shortcutScope?.current;
        const inPalette = !!box.current?.contains(e.target as Node);
        if (scope && !inPalette && !scope.contains(e.target as Node)) return;
        const typing = isTyping(e.target);
        if (open && matchHotkey(e, open) && (!typing || hasModifier(open))) {
          e.preventDefault();
          toggle.current();
          return;
        }
        for (const [h, c] of shortcuts) {
          if (c.disabled || !matchHotkey(e, h)) continue;
          // plain keys type into fields, the palette's search box included
          if (typing && !hasModifier(h)) return;
          e.preventDefault();
          runShortcut.current(c);
          return;
        }
      };
      document.addEventListener("keydown", on);
      return () => document.removeEventListener("keydown", on);
    }, [hotkey, shortcuts, shortcutScope, toggle, runShortcut]);
    useEffect(() => {
      if (!open) return;
      lockScroll();
      return unlockScroll;
    }, [open]);
    const [wasOpen, setWasOpen] = useState(open);
    if (wasOpen !== open) {
      setWasOpen(open);
      if (open) {
        setActive(0);
        if (!keepQuery) setQuery("");
      }
    }

    const byKey = useMemo(() => new Map(commands.map((c) => [c.key, c])), [commands]);
    const options: ListOption[] = useMemo(() => {
      const opts = commands.map((c) => ({
        value: c.key,
        label: c.label,
        description: c.description,
        icon: c.icon,
        group: c.group,
        disabled: c.disabled,
      }));
      if (!query) return opts;
      return opts.filter((o) => {
        const c = byKey.get(o.value)!;
        return (
          defaultFilter(o, query) ||
          (c.keywords ?? []).some((k) => defaultFilter({ value: k, label: k }, query))
        );
      });
    }, [commands, byKey, query]);
    const idx = Math.min(active, options.length - 1);
    const run = (o: ListOption) => {
      const c = byKey.get(o.value);
      if (!c || c.disabled) return;
      setOpen(false);
      c.onSelect?.();
      onSelect?.(c);
    };
    if (!presence.mounted) return null;
    return (
      <Portal>
        <div
          data-state={presence.state}
          className={merge(
            "sb sb-cmdk fixed inset-0 z-[1100] flex items-start justify-center px-4 pt-[12vh] pb-4",
            classNames?.base,
          )}
          style={styles?.base}
        >
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
          <div
            className={merge(
              "absolute inset-0 bg-overlay/50 backdrop-blur-sm",
              classNames?.backdrop,
            )}
            style={styles?.backdrop}
            onClick={() => setOpen(false)}
          />
          <div
            ref={box}
            role="dialog"
            aria-modal="true"
            aria-label={t("Command palette")}
            className={merge(
              "sb-cmdk-panel relative flex max-h-[min(32rem,76vh)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-default-200 bg-content1 text-sm shadow-2xl",
              className,
              classNames?.panel,
            )}
            style={styles?.panel}
          >
            <div
              className={merge(
                "flex items-center gap-2 border-b border-default-200 px-4",
                classNames?.header,
              )}
              style={styles?.header}
            >
              <Icon name="search" size={18} className="shrink-0 text-default-500" />
              <input
                data-autofocus
                role="combobox"
                aria-expanded="true"
                aria-controls={id}
                aria-autocomplete="list"
                aria-activedescendant={idx >= 0 ? optionId(id, idx) : undefined}
                aria-label={t("Search commands")}
                placeholder={placeholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") setActive(step(options, idx, 1));
                  else if (e.key === "ArrowUp") setActive(step(options, idx, -1));
                  else if (e.key === "Home" && e.ctrlKey) setActive(step(options, -1, 1));
                  else if (e.key === "Enter") {
                    if (idx >= 0) run(options[idx]);
                  } else if (e.key === "Escape") setOpen(false);
                  else return;
                  e.preventDefault();
                }}
                className={merge(
                  "sb h-14 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-default-500",
                  classNames?.input,
                )}
                style={styles?.input}
              />
              <kbd
                className={merge(
                  "hidden rounded-md border border-default-200 px-1.5 py-0.5 font-sans text-xs text-default-600 sm:block",
                  classNames?.shortcut,
                )}
                style={styles?.shortcut}
              >
                Esc
              </kbd>
            </div>
            <OptionList
              id={id}
              label={t("Commands")}
              options={options}
              active={idx}
              query={query}
              onPick={run}
              onHover={setActive}
              emptyText={emptyText}
              fill
              renderOption={(o, { active: on }) => {
                const c = byKey.get(o.value)!;
                return (
                  <>
                    {c.icon && (
                      <span
                        className={merge(
                          cx("flex shrink-0", on ? "text-foreground" : "text-default-500"),
                          classNames?.icon,
                        )}
                        style={styles?.icon}
                      >
                        {c.icon}
                      </span>
                    )}
                    <span
                      className={merge("flex min-w-0 flex-1 flex-col", classNames?.content)}
                      style={styles?.content}
                    >
                      <span className={merge("truncate", classNames?.label)} style={styles?.label}>
                        <Highlight text={c.label} query={query} />
                      </span>
                      {c.description && (
                        <span
                          className={merge(
                            "truncate text-xs text-default-600",
                            classNames?.description,
                          )}
                          style={styles?.description}
                        >
                          {c.description}
                        </span>
                      )}
                    </span>
                    {c.shortcut && (
                      <kbd
                        className={merge(
                          "shrink-0 rounded-md border border-default-200 bg-default-100 px-1.5 py-0.5 font-sans text-xs text-default-600",
                          classNames?.shortcut,
                        )}
                        style={styles?.shortcut}
                      >
                        {formatHotkey(c.shortcut)}
                      </kbd>
                    )}
                  </>
                );
              }}
            />
            {footer !== null && (
              <div
                className={merge(
                  "flex items-center gap-4 border-t border-default-200 px-4 py-2 text-xs text-default-600",
                  classNames?.footer,
                )}
                style={styles?.footer}
              >
                {footer ?? (
                  <>
                    <span>{t("↑↓ to move")}</span>
                    <span>{t("↵ to run")}</span>
                    <span>{t("Esc to close")}</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </Portal>
    );
  },
);
CommandPalette.displayName = "CommandPalette";
export default CommandPalette;
