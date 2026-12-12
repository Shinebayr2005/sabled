import { Button } from "sabled";
import { useEffect, lazy, Suspense, useState } from "react";
import { useClient } from "../useClient";
import { createPortal } from "react-dom";
import { useT } from "../i18n";
import { SearchIcon } from "./icons";
const SearchDialog = lazy(() => import("./SearchDialog"));
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** Header button + ⌘K / Ctrl+K / "/" shortcut that opens the search dialog. */
const Search = () => {
  const t = useT();
  const [open, setOpen] = useState(false);
  // stays mounted while the close animation plays
  const [mounted, setMounted] = useState(false);
  if (open && !mounted) setMounted(true);
  const shortcut = useClient() && isMac() ? "⌘K" : "Ctrl K";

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
      <Button
        variant="ghost"
        size="sm"
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        className="group flex h-9 min-w-0 w-full max-w-xs items-center gap-2 rounded-lg border border-line bg-sunken pl-3 pr-1.5 text-sm text-ink-faint transition-colors hover:border-line-strong hover:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:size-9 max-md:justify-center max-md:border-transparent max-md:bg-transparent max-md:p-0"
      >
        <SearchIcon size={16} className="shrink-0" />
        <span className="flex-1 text-left max-md:sr-only">{t("search.button")}</span>
        <kbd className="rounded-md border border-line bg-canvas px-1.5 py-0.5 font-sans text-[0.7rem] font-medium text-ink-faint max-md:hidden">
          {shortcut}
        </kbd>
      </Button>
      {mounted &&
        createPortal(
          <Suspense
            fallback={
              <span role="status" className="sr-only">
                {t("search.button")}...
              </span>
            }
          >
            <SearchDialog
              open={open}
              onClose={() => setOpen(false)}
              onExited={() => setMounted(false)}
            />
          </Suspense>,
          document.body,
        )}
    </>
  );
};

export default Search;
