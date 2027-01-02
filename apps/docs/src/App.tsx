import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import Hero from "./components/Hero";
import { applyMetadata } from "./seo";
import Header from "./components/Header";
import Search from "./components/Search";
import Sidebar from "./components/Sidebar";
import Toc from "./components/Toc";
import { KeyboardSection } from "./components/KeyboardTable";
import { PageFooter, PageHeader } from "./components/PageChrome";
import { findPage, legacyPath, movedPath } from "./nav";
import { navigate, scrollToHash, useLegacyHashRedirect, usePath } from "./router";
import { Link } from "./components/Link";
import { SabledMark } from "./brand/SabledMark";
import { useLang, useT } from "./i18n";

const NotFound = () => {
  const t = useT();
  return (
    <div className="py-24 text-center">
      <SabledMark sleeping className="mx-auto size-20" />
      <p className="mt-6 font-mono text-sm text-ink-faint">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">{t("404.title")}</h1>
      <p className="mt-2 text-ink-muted">{t("404.body")}</p>
      <Link
        href="/"
        className="mt-6 inline-flex h-9 items-center rounded-lg bg-ink px-4 text-sm font-medium text-canvas"
      >
        {t("404.home")}
      </Link>
    </div>
  );
};

const Landing = lazy(() => import("./pages/Landing"));

/** Placeholder while a page's code loads (keeps the layout from jumping). */
const PageSkeleton = () => (
  <div aria-hidden="true" className="animate-pulse space-y-4 motion-reduce:animate-none">
    <div className="h-48 rounded-xl bg-sunken" />
    <div className="h-24 rounded-xl bg-sunken" />
  </div>
);

function App() {
  const lang = useLang();
  const path = usePath();
  const page = findPage(path);
  const [menuOpen, setMenuOpen] = useState(false);
  const articleRef = useRef<HTMLElement>(null);
  // the first page is already on screen: only pages gone to from it enter
  const [firstPath] = useState(path);
  const [moving, setMoving] = useState(false);
  if (!moving && path !== firstPath) setMoving(true);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useLegacyHashRedirect(legacyPath);
  // vercel.json redirects these too; this covers other hosts and local runs
  const moved = movedPath(path);
  useEffect(() => {
    if (moved) navigate(moved, { replace: true });
  }, [moved]);

  // New page: close the drawer (during render, not in an effect)...
  const [menuPath, setMenuPath] = useState(path);
  if (menuPath !== path) {
    setMenuPath(path);
    setMenuOpen(false);
  }
  // ...update the title, and honour a #section on first load.
  const landing = path === "/";
  useEffect(() => {
    applyMetadata(path, lang);
  }, [path, lang]);
  useEffect(() => {
    if (window.location.hash) scrollToHash(window.location.hash);
  }, []);

  if (landing) {
    return (
      <div className="min-h-dvh">
        <a
          href="#content"
          className="fixed left-3 top-3 z-[60] -translate-y-16 rounded-lg bg-ink px-3 py-2 text-sm font-medium text-canvas transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <Header landing>
          <Search />
        </Header>
        <main id="content" tabIndex={-1} className="outline-none">
          <Hero />

          <Suspense fallback={<div className="min-h-dvh" />}>
            <Landing />
          </Suspense>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <a
        href="#content"
        className="fixed left-3 top-3 z-[60] -translate-y-16 rounded-lg bg-ink px-3 py-2 text-sm font-medium text-canvas transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header menuOpen={menuOpen} onMenuClick={() => setMenuOpen((o) => !o)}>
        <Search />
      </Header>

      <div className="mx-auto flex max-w-[96rem] px-4 sm:px-6">
        <Sidebar path={path} open={menuOpen} onClose={closeMenu} />

        <div className="flex min-w-0 flex-1 gap-12 lg:pl-8 xl:pl-12">
          <main
            id="content"
            tabIndex={-1}
            className="min-w-0 flex-1 outline-none py-8 sm:py-10 lg:py-12"
          >
            <article
              ref={articleRef}
              key={path}
              className={`${moving ? "page-enter " : ""}mx-auto max-w-[50rem]`}
            >
              {page ? (
                <>
                  <PageHeader page={page} />
                  <Suspense fallback={<PageSkeleton />}>
                    <page.Page />
                    <KeyboardSection id={page.id} />
                  </Suspense>
                  <PageFooter page={page} />
                </>
              ) : (
                !moved && <NotFound />
              )}
            </article>
          </main>

          <aside
            aria-label="On this page"
            className="sticky top-(--header-h) hidden h-[calc(100dvh-var(--header-h))] w-52 shrink-0 overflow-y-auto py-12 scroll-quiet xl:block"
          >
            <Toc root={articleRef} pageKey={path} />
          </aside>
        </div>
      </div>
    </div>
  );
}

export default App;
