import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useState } from "react";
import { breakable } from "../../utils/breakable";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { t, useWords } from "../../utils/locale";

export interface BreadcrumbItem {
  key?: string;
  label: React.ReactNode;
  href?: string;
  icon?: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
}

/** Inner parts of Breadcrumbs that `classNames` can style. */
export type BreadcrumbsSlot = "base" | "list" | "item" | "link" | "separator" | "current";

export interface BreadcrumbsProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  /** Between items. Default a chevron. */
  separator?: React.ReactNode;
  /** Collapse the middle into "…" when there are more items than this. */
  maxItems?: number;
  /** Items kept before the "…". Default 1. */
  itemsBeforeCollapse?: number;
  /** Items kept after the "…". Default 1. */
  itemsAfterCollapse?: number;
  size?: "sm" | "md" | "lg";
  /** Render links with your router: `(props) => <RouterLink to={props.href} {...props} />`. */
  renderLink?: (
    props: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string },
  ) => React.ReactNode;
  /** Name of the nav landmark. Default "Breadcrumb". */
  "aria-label"?: string;
  classNames?: Partial<Record<BreadcrumbsSlot, string>>;
  styles?: Partial<Record<BreadcrumbsSlot, React.CSSProperties>>;
}

const sizes = { sm: "text-xs gap-1", md: "text-sm gap-1.5", lg: "text-base gap-2" };

/** Where the page sits in the site. The last item is the current page. */
const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  (
    {
      items,
      separator,
      maxItems,
      itemsBeforeCollapse = 1,
      itemsAfterCollapse = 1,
      size = "md",
      renderLink,
      "aria-label": ariaLabel = t("Breadcrumb"),
      className,
      classNames,
      styles,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [expanded, setExpanded] = useState(false);
    const collapse = !expanded && !!maxItems && items.length > maxItems;
    type Row = BreadcrumbItem | "ellipsis";
    const rows: Row[] = collapse
      ? [
          ...items.slice(0, itemsBeforeCollapse),
          "ellipsis",
          ...items.slice(items.length - itemsAfterCollapse),
        ]
      : items;
    const sep = (
      <li
        role="presentation"
        aria-hidden
        className={merge("flex text-default-400", classNames?.separator)}
        style={styles?.separator}
      >
        {separator ?? <Icon name="chevronRight" size={14} className="rtl:rotate-180" />}
      </li>
    );
    const linkCls = merge(
      "sb-touch [--sb-touch-width:0px] inline-flex max-w-full items-center gap-1 rounded-sm text-default-600 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
      classNames?.link,
    );
    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={cx("sb", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <ol
          className={merge(
            cx("m-0 flex list-none flex-wrap items-center p-0", sizes[size]),
            classNames?.list,
          )}
          style={styles?.list}
        >
          {rows.map((r, i) => {
            const last = i === rows.length - 1;
            if (r === "ellipsis")
              return (
                <React.Fragment key="ellipsis">
                  <li className={merge("flex", classNames?.item)} style={styles?.item}>
                    <button
                      type="button"
                      aria-label={t("Show all breadcrumbs")}
                      onClick={() => setExpanded(true)}
                      className={cx(linkCls, "px-1")}
                    >
                      …
                    </button>
                  </li>
                  {sep}
                </React.Fragment>
              );
            const content = (
              <>
                {r.icon && <span className="flex shrink-0 [&>svg]:size-[1.1em]">{r.icon}</span>}
                {last && r.icon ? (
                  <span className="min-w-0 truncate">{r.label}</span>
                ) : last ? (
                  r.label
                ) : (
                  breakable(r.label)
                )}
              </>
            );
            return (
              <React.Fragment key={r.key ?? i}>
                <li
                  className={merge("flex min-w-0 items-center", classNames?.item)}
                  style={styles?.item}
                >
                  {last ? (
                    <span
                      aria-current="page"
                      className={merge(
                        cx(
                          "truncate font-medium text-foreground",
                          r.icon && "inline-flex items-center gap-1",
                        ),
                        classNames?.current,
                      )}
                      style={styles?.current}
                    >
                      {content}
                    </span>
                  ) : r.href ? (
                    renderLink ? (
                      renderLink({
                        href: r.href,
                        className: linkCls,
                        onClick: r.onClick,
                        children: content,
                      })
                    ) : (
                      <a href={r.href} onClick={r.onClick} className={linkCls} style={styles?.link}>
                        {content}
                      </a>
                    )
                  ) : r.onClick ? (
                    <button
                      type="button"
                      onClick={r.onClick}
                      className={linkCls}
                      style={styles?.link}
                    >
                      {content}
                    </button>
                  ) : (
                    <span className="inline-flex max-w-full items-center gap-1 text-default-600">
                      {content}
                    </span>
                  )}
                </li>
                {!last && sep}
              </React.Fragment>
            );
          })}
        </ol>
      </nav>
    );
  },
);
Breadcrumbs.displayName = "Breadcrumbs";
export default Breadcrumbs;
