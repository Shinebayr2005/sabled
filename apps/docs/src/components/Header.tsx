import { useEffect, useState, type ReactNode } from "react";
import { Tooltip } from "sabled";
import { version } from "sabled/package.json";
import { Link } from "./Link";
import { REPO } from "../nav";
import { setLang, useLang, useT } from "../i18n";
import { CloseIcon, GitHubIcon, MenuIcon, MoonIcon, NpmIcon, SunIcon } from "./icons";

const THEME_KEY = "sabled-docs-theme";

/** Docs light/dark switch. Toggles `class="dark"` on <html>, which is all a
 *  sabled app needs to do. The initial class is set in index.html. */
const useDocsTheme = () => {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      /* storage unavailable: theme just won't persist */
    }
  }, [dark]);
  return [dark, () => setDark((d) => !d)] as const;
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
    <span className="flex size-7 items-center justify-center rounded-[0.55rem] bg-ink text-[0.95rem] font-bold leading-none text-canvas">
      s
    </span>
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
  const [dark, toggleDark] = useDocsTheme();
  const t = useT();
  const lang = useLang();
  return (
    <header className="sticky top-0 z-40 h-(--header-h) border-b border-line bg-canvas/85 backdrop-blur-md supports-[backdrop-filter]:bg-canvas/70">
      <div
        className={`mx-auto flex h-full items-center gap-3 ${landing ? "max-w-[80rem] px-5 sm:px-8" : "max-w-[96rem] px-4 sm:px-6"}`}
      >
        {!landing && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label={menuOpen ? t("nav.close") : t("nav.open")}
            aria-expanded={menuOpen}
            aria-controls="docs-sidebar"
            className={`${iconButton} -ml-2 lg:hidden`}
          >
            {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
          </button>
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
          <nav aria-label={t("nav.docs")} className="ml-4 hidden items-center gap-1 md:flex">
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
          </nav>
        )}
        <div className="flex flex-1 justify-end md:justify-center">{children}</div>

        <nav aria-label="Site" className="flex items-center gap-0.5">
          <HeaderIcon label={t("lang.switch")}>
            <button
              type="button"
              onClick={() => setLang(lang === "mn" ? "en" : "mn")}
              aria-label={`${lang === "mn" ? "EN" : "МН"}: ${t("lang.switch")}`}
              className={`${iconButton} w-auto px-2 font-mono text-xs font-semibold`}
            >
              {lang === "mn" ? "EN" : "МН"}
            </button>
          </HeaderIcon>
          <HeaderIcon label={dark ? t("theme.light") : t("theme.dark")}>
            <button
              type="button"
              onClick={toggleDark}
              aria-label={dark ? t("theme.light") : t("theme.dark")}
              aria-pressed={dark}
              className={iconButton}
            >
              {dark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            </button>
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
