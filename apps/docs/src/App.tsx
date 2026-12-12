import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import Hero from "./components/Hero";
import { useClient } from "./useClient";
import Header from "./components/Header";
import Search from "./components/Search";
import Sidebar from "./components/Sidebar";
import Toc from "./components/Toc";
import { PageFooter, PageHeader } from "./components/PageChrome";
import { findPage, legacyPath } from "./nav";
import { scrollToHash, useLegacyHashRedirect, usePath } from "./router";
import { Link } from "./components/Link";
import { SabledMark } from "./brand/SabledMark";
import { useT } from "./i18n";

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
  const client = useClient();
  const path = usePath();
  const page = findPage(path);
  const [menuOpen, setMenuOpen] = useState(false);
  const articleRef = useRef<HTMLElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useLegacyHashRedirect(legacyPath);

  // New page: close the drawer (during render, not in an effect)...
  const [menuPath, setMenuPath] = useState(path);
  if (menuPath !== path) {
    setMenuPath(path);
    setMenuOpen(false);
  }
  // ...update the title, and honour a #section on first load.
  const landing = path === "/";
  useEffect(() => {
    document.title = landing
      ? "sabled · React components that style themselves"
      : page
        ? `${page.title} · sabled`
        : "Not found · sabled";
    const description =
      page?.description ??
      (landing
        ? "React components with automatic styles, accessible controls and no provider."
        : "Page not found.");
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]']) {
      document.querySelector(selector)?.setAttribute("content", description);
    }
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", new URL(path, location.origin).href);
  }, [page, landing, path]);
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
          {client && (
            <Suspense fallback={<div className="min-h-dvh" />}>
              <Landing />
            </Suspense>
          )}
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
            <article ref={articleRef} key={path} className="page-enter mx-auto max-w-[50rem]">
              {page ? (
                <>
                  <PageHeader page={page} />
                  <Suspense fallback={<PageSkeleton />}>
                    <page.Page />
                  </Suspense>
                  <PageFooter page={page} />
                </>
              ) : (
                <NotFound />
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
