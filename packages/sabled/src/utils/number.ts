import { numberFormat } from "./intl";
import { isMongolian } from "./isMongolian";

const powers: Record<string, string> = {
  K: "мянга",
  thousand: "мянга",
  M: "сая",
  million: "сая",
  B: "тэрбум",
  billion: "тэрбум",
  T: "их наяд",
  trillion: "их наяд",
};

const build = (locale?: string, options: Intl.NumberFormatOptions = {}) => {
  try {
    return numberFormat(locale, options);
  } catch {
    // A currency code or number of decimals Intl refuses must not take the page down.
    const { style, currency, minimumFractionDigits: lo, maximumFractionDigits: hi } = options;
    const known = /^[a-z]{3}$/i.test(currency ?? "");
    const digits = (n?: number) =>
      n === undefined ? n : Math.min(20, Math.max(0, Math.floor(n) || 0));
    return numberFormat(locale, {
      ...options,
      style: style === "currency" && !known ? "decimal" : style,
      currency: known ? currency : undefined,
      minimumFractionDigits: digits(lo),
      maximumFractionDigits: digits(hi),
    });
  }
};

/**
 * Like Intl.NumberFormat, right in Mongolian too. Chrome and Edge have no
 * Mongolian data and fall back to the browser's own language ("MNT 5,000" and
 * "1.2M"), so the English parts are rewritten: "₮ 5,000", "1.2 сая".
 */
export const numberFormatter = (locale?: string, options: Intl.NumberFormatOptions = {}) => {
  if (!isMongolian(locale) || options.style === "unit" || options.currencyDisplay === "name")
    return build(locale, options);
  const intl = build("en", { ...options, currencySign: "standard" });
  const code = options.currencyDisplay === "code";
  return {
    format: (n: number) =>
      intl
        .formatToParts(n)
        .map(({ type, value }, i, parts) => {
          if (type === "compact")
            return (parts[i - 1]?.type === "literal" ? "" : "\u00a0") + (powers[value] ?? value);
          if (type !== "currency") return value;
          const sign = value === "MNT" && !code ? "₮" : value;
          return sign + (parts[i + 1]?.type === "literal" ? "" : "\u00a0");
        })
        .join(""),
  };
};
