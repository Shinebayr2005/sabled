import { Button } from "sabled";
import { useState } from "react";
import { groupOf, neighbours, REPO, type DocPage } from "../nav";
import { Link } from "./Link";
import sizes from "../generated/sizes.json";
import { groupTitle, pageDescription, pageTitle, useLang, useT } from "../i18n";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  GitHubIcon,
  PencilIcon,
} from "./icons";

const docsFile = (page: DocPage) =>
  page.component
    ? `apps/docs/src/pages/components/${page.title}Docs.tsx`
    : `apps/docs/src/pages/${page.id[0].toUpperCase()}${page.id.slice(1)}.tsx`;

/** `import { Button } from "sabled"` with a copy button. */
const ImportLine = ({ name }: { name: string }) => {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const code = `import { ${name} } from "sabled";`;
  return (
    <Button
      variant="ghost"
      size="sm"
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* clipboard blocked: nothing to do */
        }
      }}
      aria-label={copied ? t("page.copiedImport") : `${t("code.copy")}: ${code}`}
      className="group inline-flex h-8 items-center gap-2 rounded-lg border border-line bg-sunken px-3 font-mono text-xs text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
    >
      <span>
        <span className="text-ink-faint">import</span> {"{ "}
        <span className="text-ink">{name}</span>
        {" }"} <span className="text-ink-faint">from</span> "sabled"
      </span>
      {copied ? (
        <CheckIcon size={14} className="text-emerald-500" />
      ) : (
        <CopyIcon size={14} className="opacity-50 group-hover:opacity-100" />
      )}
    </Button>
  );
};

export const PageHeader = ({ page }: { page: DocPage }) => {
  const group = groupOf(page);
  const lang = useLang();
  const t = useT();
  const size = (sizes as Record<string, number>)[page.importName ?? page.title];
  return (
    <header className="mb-10 border-b border-line pb-8">
      <p className="mb-2 text-sm font-medium text-accent-ink">{groupTitle(lang, group.title)}</p>
      <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-[2.25rem] sm:leading-tight">
        {pageTitle(lang, page.id, page.title)}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
        {pageDescription(lang, page.id, page.description)}
      </p>
      {page.component && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <ImportLine
            name={page.importName ?? (page.id === "radio" ? "RadioGroup, Radio" : page.title)}
          />
          <a
            href={`${REPO}/tree/main/${page.source}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-medium text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <GitHubIcon size={13} /> {t("page.source")}
          </a>
          {size && (
            <span className="px-1 text-xs text-ink-muted">
              {t("page.size", { n: size.toFixed(1) })}
            </span>
          )}
        </div>
      )}
    </header>
  );
};

export const PageFooter = ({ page }: { page: DocPage }) => {
  const { prev, next } = neighbours(page);
  const related = groupOf(page)
    .pages.filter((p) => p.component && p.id !== page.id && p !== prev && p !== next)
    .slice(0, 3);
  const lang = useLang();
  const t = useT();
  return (
    <footer className="mt-16 border-t border-line pt-8">
      {page.component && related.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-ink-muted">
            {lang === "mn" ? "Төстэй компонентууд" : "Related components"}
          </span>
          {related.map((p) => (
            <Link
              key={p.id}
              href={p.path}
              className="rounded-full border border-line px-3 py-1 motion-safe:transition-colors hover:bg-sunken"
            >
              {p.title}
            </Link>
          ))}
        </div>
      )}
      <nav aria-label={t("page.pagination")} className="grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link
            href={prev.path}
            className="group flex flex-col rounded-xl border border-line px-4 py-3 transition-colors hover:border-line-strong hover:bg-sunken"
          >
            <span className="flex items-center gap-1 text-xs text-ink-faint">
              <ChevronLeftIcon size={14} /> {t("page.prev")}
            </span>
            <span className="mt-0.5 font-medium text-ink">
              {pageTitle(lang, prev.id, prev.title)}
            </span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && (
          <Link
            href={next.path}
            className="group flex flex-col items-end rounded-xl border border-line px-4 py-3 text-right transition-colors hover:border-line-strong hover:bg-sunken"
          >
            <span className="flex items-center gap-1 text-xs text-ink-faint">
              {t("page.next")} <ChevronRightIcon size={14} />
            </span>
            <span className="mt-0.5 font-medium text-ink">
              {pageTitle(lang, next.id, next.title)}
            </span>
          </Link>
        )}
      </nav>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-faint">
        <a
          href={`${REPO}/edit/main/${docsFile(page)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
        >
          <PencilIcon size={13} /> {t("page.edit")}
        </a>
        <span>MIT License</span>
      </div>
    </footer>
  );
};
