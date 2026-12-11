import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useT, type UiKey } from "../i18n";
import searchIndex from "../generated/search.json";
import generatedProps from "../generated/props.json";
import { pages, groupOf } from "../nav";
import { navigate } from "../router";
import { CornerDownLeftIcon, FileIcon, HashIcon, SearchIcon } from "./icons";

interface Entry {
  kind: "page" | "section" | "prop";
  title: string;
  /** Shown before the title, e.g. "Button ›". */
  context?: string;
  hint?: string;
  href: string;
  /** Lowercased text the query is matched against. */
  haystack: string;
}

const sections = searchIndex as Record<string, { title: string; id: string; parent?: string }[]>;
const props = generatedProps as Record<string, { name: string; type: string }[]>;

/** Everything searchable, built once. */
const buildEntries = (): Entry[] => {
  const entries: Entry[] = [];
  for (const page of pages) {
    entries.push({
      kind: "page",
      title: page.title,
      hint: groupOf(page).title,
      href: page.path,
      haystack: `${page.title} ${page.description}`.toLowerCase(),
    });
    for (const s of sections[page.id] ?? []) {
      if (s.id === "api-reference") continue;
      const title = s.title.replace(/^[^\w]+/u, "");
      entries.push({
        kind: "section",
        title,
        context: [page.title, s.parent].filter(Boolean).join(" › "),
        href: `${page.path}#${s.id}`,
        haystack: `${page.title} ${s.parent ?? ""} ${title}`.toLowerCase(),
      });
    }
    // props of the page's component(s)
    const names =
      page.id === "radio" ? ["RadioGroup", "Radio"] : page.component ? [page.component] : [];
    for (const name of names) {
      for (const p of props[name] ?? []) {
        entries.push({
          kind: "prop",
          title: p.name,
          context: name,
          hint: p.type.length > 32 ? `${p.type.slice(0, 32)}…` : p.type,
          href: `${page.path}#api-reference`,
          haystack: `${name} ${p.name}`.toLowerCase(),
        });
      }
    }
  }
  return entries;
};

/** Score: every word must appear; title prefix and word starts rank higher. */
const score = (entry: Entry, words: string[]) => {
  const title = entry.title.toLowerCase();
  let total = 0;
  for (const w of words) {
    const at = entry.haystack.indexOf(w);
    if (at < 0) return 0;
    if (title.startsWith(w)) total += 8;
    else if (title.includes(w)) total += 4;
    else if (at === 0 || entry.haystack[at - 1] === " ") total += 2;
    else total += 1;
  }
  return total + (entry.kind === "page" ? 3 : entry.kind === "section" ? 1 : 0);
};

const KIND_LABEL: Record<"page" | "section" | "prop", UiKey> = {
  page: "search.pages",
  section: "search.sections",
  prop: "search.props",
};
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** Header button + ⌘K / Ctrl+K / "/" shortcut that opens the search dialog. */
const Search = () => {
  const t = useT();
  const [open, setOpen] = useState(false);
  // stays mounted while the close animation plays
  const [mounted, setMounted] = useState(false);
  if (open && !mounted) setMounted(true);
  const shortcut = useMemo(() => (isMac() ? "⌘K" : "Ctrl K"), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if ((e.key.toLowerCase() === "k" || e.code === "KeyK") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        className="group flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-line bg-sunken pl-3 pr-1.5 text-sm text-ink-faint transition-colors hover:border-line-strong hover:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:size-9 max-md:justify-center max-md:border-transparent max-md:bg-transparent max-md:p-0"
      >
        <SearchIcon size={16} className="shrink-0" />
        <span className="flex-1 text-left max-md:sr-only">{t("search.button")}</span>
        <kbd className="rounded-md border border-line bg-canvas px-1.5 py-0.5 font-sans text-[0.7rem] font-medium text-ink-faint max-md:hidden">
          {shortcut}
        </kbd>
      </button>
      {mounted &&
        createPortal(
          <SearchDialog
            open={open}
            onClose={() => setOpen(false)}
            onExited={() => setMounted(false)}
          />,
          document.body,
        )}
    </>
  );
};

const SearchDialog = ({
  open,
  onClose,
  onExited,
}: {
  open: boolean;
  onClose: () => void;
  onExited: () => void;
}) => {
  const t = useT();
  const entries = useMemo(() => buildEntries(), []);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const listId = useId();

  const results = useMemo(() => {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return entries.filter((e) => e.kind === "page");
    return entries
      .map((e) => ({ e, s: score(e, words) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 40)
      .map((r) => r.e);
  }, [entries, query]);

  // Group in a fixed order; `flat` keeps one index for keyboard navigation.
  const grouped = (["page", "section", "prop"] as const)
    .map((kind) => ({ kind, items: results.filter((r) => r.kind === kind) }))
    .filter((g) => g.items.length);
  const flat = grouped.flatMap((g) => g.items);

  // while open: focus the input, lock page scroll (keeping the scrollbar's
  // space), and give focus back as soon as it starts closing
  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement;
    inputRef.current?.focus();
    const { overflow, paddingRight } = document.body.style;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (gap) document.body.style.paddingRight = `${gap}px`;
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      restoreRef.current?.focus?.({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  // a fresh open (Ctrl+K while closing) starts clean
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setActive(0);
    }
  }
  const go = (entry: Entry | undefined) => {
    if (!entry) return;
    onClose();
    navigate(entry.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Home") {
      setActive(0);
    } else if (e.key === "End") {
      setActive(flat.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(flat[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "Tab") {
      e.preventDefault(); // keep focus in the dialog
    }
  };

  const optionId = (i: number) => `${listId}-${i}`;

  // keys work wherever focus ended up in the dialog (a click on a heading or
  // the scrollbar takes it off the input): Esc closes, the rest go to the input
  const keyRef = useRef(onKeyDown);
  useEffect(() => {
    keyRef.current = onKeyDown;
  });
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const input = inputRef.current;
      if (!input || e.target === input || e.defaultPrevented) return;
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        input.focus(); // the typed letter lands in the input
        return;
      }
      keyRef.current(e as unknown as React.KeyboardEvent);
      if (e.key !== "Escape") input.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div
      className="search-root fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
      data-closing={open ? undefined : ""}
      onAnimationEnd={(e) => {
        if (!open && (e.target as HTMLElement).classList.contains("search-panel")) onExited();
      }}
    >
      <div
        className="search-backdrop absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("search.label")}
        // a press inside the panel keeps the input focused (options still get their click)
        onMouseDown={(e) => {
          if (e.target !== inputRef.current) e.preventDefault();
        }}
        className="search-panel relative flex max-h-[min(36rem,76vh)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <SearchIcon size={18} className="shrink-0 text-ink-faint" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={flat.length ? optionId(active) : undefined}
            aria-autocomplete="list"
            aria-label={t("search.label")}
            placeholder={t("search.placeholder")}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoComplete="off"
            className="h-14 flex-1 bg-transparent text-[0.95rem] text-ink outline-none placeholder:text-ink-faint"
          />
          <kbd className="rounded-md border border-line px-1.5 py-0.5 text-[0.7rem] text-ink-faint">
            Esc
          </kbd>
        </div>

        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={t("search.results")}
          className="flex-1 overflow-y-auto p-2"
        >
          {flat.length === 0 && (
            <li role="presentation" className="px-3 py-10 text-center text-sm text-ink-muted">
              {t("search.empty")} “{query}”
            </li>
          )}
          {grouped.map((group) => (
            <li key={group.kind} role="presentation">
              <div className="px-3 pb-1 pt-3 text-xs font-medium text-ink-faint">
                {t(KIND_LABEL[group.kind])}
              </div>
              <ul role="presentation">
                {group.items.map((entry) => {
                  const i = flat.indexOf(entry);
                  const selected = i === active;
                  const Icon = entry.kind === "page" ? FileIcon : HashIcon;
                  return (
                    <li
                      key={entry.href + entry.title + (entry.context ?? "")}
                      id={optionId(i)}
                      role="option"
                      aria-selected={selected}
                      data-index={i}
                      onMouseMove={() => setActive(i)}
                      onClick={() => go(entry)}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                        selected ? "bg-accent-soft text-ink" : "text-ink-muted"
                      }`}
                    >
                      {entry.kind === "prop" ? (
                        <span className="w-4 shrink-0 text-center font-mono text-[0.7rem] text-ink-faint">
                          P
                        </span>
                      ) : (
                        <Icon size={16} className="shrink-0 text-ink-faint" />
                      )}
                      <span className="min-w-0 flex-1 truncate">
                        {entry.context && (
                          <span className="text-ink-faint">{entry.context} › </span>
                        )}
                        <span
                          className={`${entry.kind === "prop" ? "font-mono text-[0.8rem]" : ""} font-medium text-ink`}
                        >
                          {entry.title}
                        </span>
                      </span>
                      {entry.hint && (
                        <span className="hidden shrink-0 truncate font-mono text-[0.7rem] text-ink-faint sm:block sm:max-w-[12rem]">
                          {entry.hint}
                        </span>
                      )}
                      {selected && (
                        <CornerDownLeftIcon size={14} className="shrink-0 text-ink-faint" />
                      )}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-[0.7rem] text-ink-faint">
          <span>
            <kbd className="font-sans">↑</kbd> <kbd className="font-sans">↓</kbd> {t("search.move")}
          </span>
          <span>
            <kbd className="font-sans">Enter</kbd> {t("search.open")}
          </span>
          <span className="ml-auto">{t("search.count", { n: flat.length })}</span>
        </div>
      </div>
    </div>
  );
};

export default Search;
