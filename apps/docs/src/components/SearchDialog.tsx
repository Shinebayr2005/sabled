import { Input } from "sabled";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  groupTitle,
  heading,
  pageDescription,
  pageTitle,
  useLang,
  useT,
  type Lang,
  type UiKey,
} from "../i18n";
import searchIndex from "../generated/search.json";
import searchProps from "../generated/search-props.json";
import { pages, groupOf } from "../nav";
import { navigate } from "../router";
import { searchWords } from "./searchWords";
import { CornerDownLeftIcon, FileIcon, HashIcon, SearchIcon } from "./icons";

interface Entry {
  kind: "page" | "section" | "prop";
  title: string;
  /** Shown before the title, e.g. "Button ›". */
  context?: string;
  hint?: string;
  href: string;
  /** The title in every language, folded: a match here ranks higher. */
  titles: string[];
  /** Folded text the query is matched against, in every language. */
  haystack: string;
}

const sections = searchIndex as Record<string, { title: string; id: string; parent?: string }[]>;
const props = searchProps as Record<string, Record<string, Record<string, string>>>;

/** Lowercase, and ө ү ё as о у е: many people type Mongolian without them. */
const fold = (s: string) =>
  s.toLowerCase().replaceAll("ө", "о").replaceAll("ү", "у").replaceAll("ё", "е");

/** Everything searchable, shown in the page's language and found in both. */
const buildEntries = (lang: Lang): Entry[] => {
  const entries: Entry[] = [];
  for (const page of pages) {
    const title = pageTitle(lang, page.id, page.title);
    const names = title === page.title ? title : `${title} ${page.title}`;
    const words = searchWords[page.id] ?? "";
    entries.push({
      kind: "page",
      title,
      hint: groupTitle(lang, groupOf(page).title),
      href: page.path,
      titles: [title, page.title, ...words.split(" ")].map(fold),
      haystack: fold(
        `${names} ${words} ${pageDescription(lang, page.id, page.description)} ${page.description}`,
      ),
    });
    for (const s of sections[page.id] ?? []) {
      if (s.id === "api-reference") continue;
      const plain = (text: string) => text.replace(/^[^\p{L}\p{N}]+/u, "");
      const own = plain(heading(lang, s.title));
      const parent = s.parent && heading(lang, s.parent);
      entries.push({
        kind: "section",
        title: own,
        context: [title, parent].filter(Boolean).join(" › "),
        href: `${page.path}#${s.id}`,
        titles: [fold(own), fold(plain(s.title))],
        haystack: fold(`${names} ${parent ?? ""} ${s.parent ?? ""} ${own} ${s.title}`),
      });
    }
    // props of the page's component(s)
    for (const [name, list] of Object.entries(props[page.id] ?? {})) {
      for (const [prop, type] of Object.entries(list)) {
        entries.push({
          kind: "prop",
          title: prop,
          context: name,
          hint: type,
          href: `${page.path}#api-reference`,
          titles: [fold(prop)],
          haystack: fold(`${name} ${prop}`),
        });
      }
    }
  }
  return entries;
};

/** Score: every word must appear; title prefix and word starts rank higher. */
const score = (entry: Entry, words: string[]) => {
  let total = 0;
  for (const w of words) {
    const at = entry.haystack.indexOf(w);
    if (at < 0) return 0;
    // the name itself: in either language, or the first of its other words
    if (entry.titles.slice(0, 3).includes(w)) total += 10;
    else if (entry.titles.some((t) => t.startsWith(w))) total += 8;
    else if (entry.titles.some((t) => t.includes(w))) total += 4;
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
  const lang = useLang();
  const entries = useMemo(() => buildEntries(lang), [lang]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const listId = useId();

  const results = useMemo(() => {
    const words = fold(query).trim().split(/\s+/).filter(Boolean);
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
          <Input
            variant="borderless"
            startContent={<SearchIcon size={18} className="text-ink-faint" />}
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
            className="min-w-0 flex-1 py-2"
            classNames={{ input: "text-[0.95rem] text-ink placeholder:text-ink-faint" }}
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

export default SearchDialog;
