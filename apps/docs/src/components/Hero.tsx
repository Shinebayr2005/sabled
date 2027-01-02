import { Button } from "sabled";
import { useEffect, useRef, useState } from "react";
import pkg from "sabled/package.json";
import HeroField from "./HeroField";
import { Link } from "./Link";
import { CheckIcon, CopyIcon } from "./icons";
import { primaryCta, componentPages } from "../landing";
import { useTx } from "../i18n";
const INSTALL = "npm i sabled";
/** `npm i sabled` with a copy button. */
export const InstallPill = ({ className = "" }: { className?: string }) => {
  const tx = useTx();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <Button
      variant="ghost"
      radius="full"
      disableAnimation
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(INSTALL);
          setCopied(true);
        } catch {
          setCopied(false);
        }
      }}
      aria-label={copied ? tx("Copied", "Хууллаа") : tx(`Copy “${INSTALL}”`, `“${INSTALL}” хуулах`)}
      className={`group inline-flex h-12 items-center gap-3 rounded-full border border-line bg-panel/80! pl-5! pr-2! py-0! font-mono! font-normal! text-sm text-ink! backdrop-blur transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
    >
      <span className="text-ink-faint">$</span>
      {INSTALL}
      <span className="inline-flex size-8 items-center justify-center rounded-full bg-sunken text-ink-muted transition-colors group-hover:text-ink">
        {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
      </span>
    </Button>
  );
};

const ghostCta =
  "inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * The last word arrives as unstyled HTML (serif, blue, underlined) and then
 * styles itself, which is the whole pitch in one animation.
 */
const SelfStyling = ({ children }: { children: string }) => (
  <span className="self-style relative inline-block">
    {/* drawn by CSS (::before), so the word is in the text only once */}
    <span aria-hidden="true" className="self-style-raw" data-text={children} />
    <span className="self-style-done">{children}</span>
  </span>
);

export default function Hero() {
  const tx = useTx();
  const area = useRef<HTMLElement>(null);
  return (
    <section ref={area} className="relative overflow-hidden">
      <HeroField area={area} />
      <div
        aria-hidden="true"
        className="landing-glow pointer-events-none absolute inset-x-0 top-0 h-[40rem]"
      />
      <div className="relative mx-auto max-w-[80rem] px-5 pb-16 pt-16 sm:px-8 sm:pt-24 lg:pb-24 lg:pt-32">
        <Link
          href="/docs"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 py-1 pl-1 pr-3 text-xs text-ink-muted backdrop-blur transition-colors hover:border-line-strong hover:text-ink"
        >
          <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[0.68rem] font-semibold text-canvas">
            v{pkg.version}
          </span>
          {tx(
            `${componentPages.length} component guides`,
            `${componentPages.length} компонентын заавар`,
          )}
          <span aria-hidden="true">→</span>
        </Link>

        {/* em, not ch: a ch changes when the web font arrives, and the lines with it */}
        <h1 className="mt-8 max-w-[9.24em] text-[clamp(2.9rem,9vw,7.6rem)] font-semibold leading-[0.92] tracking-[-0.055em] text-ink">
          {/* The brand next to the headline, for readers and search engines; the
              logo already shows it on screen. */}
          <span className="sr-only">{"Sabled UI: "}</span>
          {tx("A React UI library with built-in ", "Загвар нь ")}
          <SelfStyling>{tx("styles.", "бэлэн")}</SelfStyling>
          {tx("", " React UI сан.")}
        </h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,34rem)_1fr] lg:items-end">
          <p className="text-lg leading-relaxed text-ink-muted sm:text-xl">
            {tx(
              "Build forms, data tables and dashboards with Sabled UI. Import the TypeScript components you need with keyboard support and dark mode built in. No provider or CSS import required.",
              "Sabled UI ашиглан маягт, өгөгдлийн хүснэгт, хяналтын самбар бүтээгээрэй. TypeScript компонентууд гарын удирдлага, бараан горимтой. CSS файл, Provider тусад нь тохируулах шаардлагагүй.",
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <InstallPill />
            <Link href="/docs" className={primaryCta}>
              {tx("Get started", "Эхлэх")}
              <span aria-hidden="true">→</span>
            </Link>
            <Link href="/docs#components" className={ghostCta}>
              {tx("Browse components", "Компонентууд")}
            </Link>
          </div>
        </div>
        <p
          aria-hidden="true"
          className="hero-hint mt-14 hidden font-mono text-[0.7rem] uppercase tracking-[0.18em] text-ink-faint sm:block"
        >
          {tx("Move the cursor · click to send a wave", "Курсороо хөдөлгө · товшоод долгион илгээ")}
        </p>
      </div>
    </section>
  );
}
