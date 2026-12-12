import { Button } from "sabled";
import { useEffect, useState, type RefObject } from "react";
import { useLang, useT } from "../i18n";
import { Link } from "./Link";
import { ArrowUpIcon } from "./icons";

interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

/** Read the page's h2/h3 headings (with ids), re-reading when content changes. */
function useHeadings(root: RefObject<HTMLElement | null>, key: string) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const read = () =>
      setHeadings(
        Array.from(el.querySelectorAll<HTMLElement>("h2[id], h3[id]")).map((h) => ({
          id: h.id,
          text: h.dataset.tocLabel ?? h.textContent ?? "",
          level: h.tagName === "H2" ? 2 : 3,
        })),
      );
    read();
    // lazy pages render after the first pass; demos may add headings later
    const mo = new MutationObserver(read);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [root, key]);
  return headings;
}

/** The heading nearest above the reading line (just under the header). */
function useActiveId(headings: Heading[]) {
  const [active, setActive] = useState<string>();
  useEffect(() => {
    if (!headings.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 140; // px below the top: just under the header + scroll padding
      let current = headings[0].id;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top <= line) current = h.id;
      }
      // at the very bottom, the last heading may never reach the line
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = headings[headings.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);
  return active;
}

const Toc = ({ root, pageKey }: { root: RefObject<HTMLElement | null>; pageKey: string }) => {
  const t = useT();
  const lang = useLang();
  const headings = useHeadings(root, `${pageKey}:${lang}`);
  const active = useActiveId(headings);
  if (headings.length < 2) return null;

  return (
    <nav aria-label={t("toc.title")} className="text-[0.8125rem]">
      <h2 className="mb-3 text-xs font-semibold text-ink">{t("toc.title")}</h2>
      <ul className="flex flex-col border-l border-line">
        {headings.map((h) => {
          const isActive = h.id === active;
          return (
            <li key={h.id}>
              <Link
                href={`#${h.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`-ml-px block border-l py-1 transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                  h.level === 3 ? "pl-6" : "pl-3"
                } ${
                  isActive
                    ? "border-accent font-medium text-accent-ink"
                    : "border-transparent text-ink-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {h.text}
              </Link>
            </li>
          );
        })}
      </ul>
      <Button
        variant="ghost"
        size="sm"
        type="button"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          })
        }
        className="mt-5 inline-flex items-center gap-1.5 text-ink-faint transition-colors hover:text-ink"
      >
        <ArrowUpIcon size={14} /> {t("toc.top")}
      </Button>
    </nav>
  );
};

export default Toc;
