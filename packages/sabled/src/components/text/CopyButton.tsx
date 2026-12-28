import React from "react";
import { cx, merge } from "../../utils/cx";
import { Icon } from "../../utils/icons";
import { useClipboard } from "../../hooks/useClipboard";
import { t, useWords } from "../../utils/locale";

/** The small copy icon button Text and CodeBlock show (internal). */
export const InlineCopy = ({
  value,
  className,
  style,
  label = t("Copy"),
  size = "sm",
}: {
  value: () => string;
  className?: string;
  style?: React.CSSProperties;
  label?: string;
  size?: "sm" | "md";
}) => {
  useWords();
  const { copy, copied } = useClipboard();
  return (
    <button
      type="button"
      onClick={() => copy(value())}
      aria-label={copied ? t("Copied") : label}
      style={style}
      className={merge(
        cx(
          "sb sb-press sb-press-sm inline-flex shrink-0 items-center justify-center rounded-md align-middle transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
          size === "md" ? "size-7" : "size-6",
          copied
            ? "text-success-600"
            : "text-default-500 hover:bg-default-100 hover:text-foreground",
        ),
        className,
      )}
    >
      <Icon name={copied ? "check" : "copy"} size={14} />
      <span aria-live="polite" className="sr-only">
        {copied ? t("Copied") : ""}
      </span>
    </button>
  );
};
