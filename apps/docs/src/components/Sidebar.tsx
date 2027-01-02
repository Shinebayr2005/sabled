import { Button, useFocusTrap } from "sabled";
import { useEffect, useRef, useState } from "react";
import { groups } from "../nav";
import { Link } from "./Link";
import { iconButton, Logo } from "./Header";
import { CloseIcon } from "./icons";
import { groupTitle, pageTitle, useLang, useT } from "../i18n";

interface SidebarProps {
  path: string;
  /** Mobile drawer state (the sidebar is always visible from lg up). */
  open: boolean;
  onClose: () => void;
}

const NavList = ({ path, onNavigate }: { path: string; onNavigate?: () => void }) => {
  const lang = useLang();
  const t = useT();
  return (
    <nav aria-label={t("nav.docs")} className="flex flex-col gap-6 pb-10">
      {groups.map((group) => (
        <div key={group.title}>
          <h2 className="mb-1.5 px-3 text-xs font-semibold text-ink">
            {groupTitle(lang, group.title)}
          </h2>
          <ul className="flex flex-col gap-px">
            {group.pages.map((page) => {
              const active = page.path === path;
              return (
                <li key={page.id}>
                  <Link
                    href={page.path}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    data-autofocus={active || undefined}
                    className={`relative flex items-center rounded-md px-3 py-1.5 text-[0.8125rem] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                      active
                        ? "bg-accent-soft font-medium text-accent-ink"
                        : "text-ink-muted hover:bg-sunken hover:text-ink"
                    }`}
                  >
                    {pageTitle(lang, page.id, page.title)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
};

const Sidebar = ({ path, open, onClose }: SidebarProps) => {
  const t = useT();
  const drawerRef = useRef<HTMLDivElement>(null);

  // the drawer's links are drawn when it first opens: most visits never do
  const [seen, setSeen] = useState(open);
  if (open && !seen) setSeen(true);

  // Focus goes to the current page's link, stays in the drawer, and returns to
  // the menu button. Escape closes it, and the page behind can't scroll.
  useFocusTrap(drawerRef, open);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current
      ?.querySelector("[aria-current=page]")
      ?.scrollIntoView({ block: "center", behavior: "instant" });
    // from lg up the sidebar is a column: a drawer left open would hold the page
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && onClose();
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <>
      {/* Desktop: sticky column */}
      <aside
        aria-label="Sidebar"
        className="sticky top-(--header-h) hidden h-[calc(100dvh-var(--header-h))] w-60 shrink-0 overflow-y-auto overscroll-contain py-8 pr-4 scroll-quiet lg:block"
      >
        <NavList path={path} />
      </aside>

      {/* Mobile: drawer */}
      <div className={`lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div
          className={`fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          ref={drawerRef}
          id="docs-sidebar"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          inert={!open}
          className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-line bg-canvas shadow-xl transition-transform duration-250 ease-out motion-reduce:transition-none ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-(--header-h) shrink-0 items-center justify-between border-b border-line px-4">
            <Logo />
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={onClose}
              aria-label={t("nav.close")}
              className={`${iconButton} -mr-2`}
            >
              <CloseIcon size={18} />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-3 pt-6">
            {seen && <NavList path={path} onNavigate={onClose} />}
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
