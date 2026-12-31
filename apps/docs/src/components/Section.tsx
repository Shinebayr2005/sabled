import type { ReactNode } from "react";
import { heading, useLang, useT } from "../i18n";
import { HashIcon } from "./icons";
import { Link } from "./Link";

/** URL-safe id from a heading ("Icon Only" -> "icon-only"). */
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Heading with an id (for the table of contents) and a "#" link on hover. */
const AnchorHeading = ({
  level,
  title,
  className,
}: {
  level: 2 | 3;
  title: string;
  className: string;
}) => {
  const id = slug(title);
  const Tag = level === 2 ? "h2" : "h3";
  const lang = useLang();
  const t = useT();
  const label = heading(lang, title);
  return (
    <Tag id={id} data-toc-label={label} className={`group ${className}`}>
      <Link
        href={`#${id}`}
        className="relative inline-flex items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {label}
        <HashIcon
          size={level === 2 ? 16 : 14}
          className="text-ink-faint opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
        />
        <span className="sr-only">{t("heading.link")}</span>
      </Link>
    </Tag>
  );
};

interface SectionProps {
  title: string;
  children: ReactNode;
}

export const Section = ({ title, children }: SectionProps) => (
  <section className="mb-14">
    <AnchorHeading
      level={2}
      title={title}
      className="mb-3 text-xl font-semibold tracking-tight text-ink"
    />
    {children}
  </section>
);

export const SubSection = ({ title, children }: SectionProps) => (
  <div className="mb-8">
    <AnchorHeading level={3} title={title} className="mb-2 text-base font-semibold text-ink" />
    {children}
  </div>
);
