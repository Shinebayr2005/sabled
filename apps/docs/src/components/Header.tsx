import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Button, Tooltip } from "sabled";
import { useClient } from "../useClient";
import { version } from "sabled/package.json";
import { Link } from "./Link";
import { SabledMark } from "../brand/SabledMark";
import { REPO } from "../nav";
import { usePath, localize } from "../router";
import { useLang, useT } from "../i18n";
import { CloseIcon, GitHubIcon, MenuIcon, MoonIcon, NpmIcon, SunIcon } from "./icons";

const THEME_KEY = "sabled-docs-theme";

/** Docs light/dark switch. Toggles `class="dark"` on <html>, which is all a
 *  sabled app needs to do. The initial class is set in index.html. */
const useDocsTheme = () => {
  const [dark, setDark] = useState(
    () => typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  );
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      /* storage unavailable: theme just won't persist */
    }
  }, [dark]);
  // the new theme spreads out from the button as a circle (View Transitions);
  // browsers without them, and reduced motion, just switch
  const toggle = (e: MouseEvent<Element>) => {
    const next = !document.documentElement.classList.contains("dark");
    const apply = () => {
      document.documentElement.classList.toggle("dark", next);
      flushSync(() => setDark(next));
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) return apply();
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.documentElement.dataset.themeSwitch = "";
    const vt = document.startViewTransition(apply);
    vt.ready
      .then(() =>
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 560,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        ),
      )
      .catch(() => {});
    vt.finished.finally(() => delete document.documentElement.dataset.themeSwitch);
  };
  return [dark, toggle] as const;
};

export const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const HeaderIcon = ({ label, children }: { label: string; children: ReactNode }) => (
  <Tooltip content={label} placement="bottom" delay={300} size="sm">
    {children}
  </Tooltip>
);

export const Logo = () => (
  <Link
    href="/"
    className="flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
  >
    <SabledMark className="size-7" />
    <span className="text-[0.95rem] font-semibold tracking-tight text-ink">sabled</span>
  </Link>
);

interface HeaderProps {
  menuOpen?: boolean;
  onMenuClick?: () => void;
  /** The front page: no sidebar to open, and links into the docs instead. */
  landing?: boolean;
  /** Extra controls between the logo and the icons (e.g. search). */
  children?: ReactNode;
}

const Header = ({ menuOpen = false, onMenuClick, landing = false, children }: HeaderProps) => {
  const [activeDark, toggleDark] = useDocsTheme();
  const dark = useClient() && activeDark;
  const t = useT();
  const lang = useLang();
  const path = usePath();
  const other = lang === "mn" ? "en" : "mn";
  return (
    <header className="sticky top-0 z-40 h-(--header-h) border-b border-line bg-canvas/85 backdrop-blur-md supports-[backdrop-filter]:bg-canvas/70">
      <div
        className={`mx-auto flex h-full items-center gap-3 ${landing ? "max-w-[80rem] px-5 sm:px-8" : "max-w-[96rem] px-4 sm:px-6"}`}
      >
        {!landing && (
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={onMenuClick}
            aria-label={menuOpen ? t("nav.close") : t("nav.open")}
            aria-expanded={menuOpen}
            aria-controls="docs-sidebar"
            className={`${iconButton} -ml-2 lg:hidden!`}
          >
            {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
          </Button>
        )}

        <Logo />
        <a
          href={`${REPO}/releases`}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden rounded-full border border-line px-2 py-0.5 font-mono text-[0.7rem] text-ink-muted transition-colors hover:border-line-strong hover:text-ink sm:inline-block"
        >
          v{version}
        </a>

        {landing && (
          <nav aria-label={t("nav.docs")} className="ml-4 hidden items-center gap-1 lg:flex">
            <Link
              href="/docs"
              className="rounded-md px-3 py-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
            >
              {t("landing.docs")}
            </Link>
            <Link
              href="/components/button"
              className="rounded-md px-3 py-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
            >
              {t("landing.components")}
            </Link>
            <Link
              href="/blocks"
              className="rounded-md px-3 py-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
            >
              {lang === "mn" ? "Загварууд" : "Blocks"}
            </Link>
          </nav>
        )}
        <div className="flex flex-1 justify-end md:justify-center">{children}</div>

        <nav aria-label="Site" className="flex items-center gap-0.5">
          <HeaderIcon label={t("lang.switch")}>
            <Button
              variant="ghost"
              size="sm"
              href={localize(path, other)}
              onClick={(event) => {
                event.currentTarget.setAttribute(
                  "href",
                  localize(path, other) + location.search + location.hash,
                );
              }}
              aria-label={`${lang === "mn" ? "EN" : "МН"}: ${t("lang.switch")}`}
              className={`${iconButton} w-auto px-2 font-mono text-xs font-semibold`}
            >
              {lang === "mn" ? "EN" : "МН"}
            </Button>
          </HeaderIcon>
          <HeaderIcon label={dark ? t("theme.light") : t("theme.dark")}>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={toggleDark}
              aria-label={dark ? t("theme.light") : t("theme.dark")}
              aria-pressed={dark}
              className={iconButton}
            >
              {dark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            </Button>
          </HeaderIcon>
          <HeaderIcon label="GitHub">
            <a
              href={REPO}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="sabled on GitHub"
              className={iconButton}
            >
              <GitHubIcon size={17} />
            </a>
          </HeaderIcon>
          <HeaderIcon label="npm">
            <a
              href="https://www.npmjs.com/package/sabled"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="sabled on npm"
              className={`${iconButton} hidden sm:inline-flex`}
            >
              <NpmIcon size={20} />
            </a>
          </HeaderIcon>
        </nav>
      </div>
    </header>
  );
};

export default Header;
