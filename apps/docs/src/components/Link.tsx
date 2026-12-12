import type { AnchorHTMLAttributes } from "react";
import { useLang } from "../i18n";
import { localize, navigate } from "../router";

const isModified = (e: React.MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/** <a> that navigates in-app for internal links and opens external ones normally. */
export function Link({ href = "", onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const localized = localize(href, useLang());
  return (
    <a
      href={localized}
      onClick={(e) => {
        onClick?.(e);
        const internal = href.startsWith("/") || href.startsWith("#");
        if (e.defaultPrevented || !internal || isModified(e) || rest.target) return;
        e.preventDefault();
        navigate(href.startsWith("#") ? window.location.pathname + href : href);
      }}
      {...rest}
    />
  );
}
