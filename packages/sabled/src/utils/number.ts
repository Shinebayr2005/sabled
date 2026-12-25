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

/**
 * Like Intl.NumberFormat, right in Mongolian too. Chrome and Edge have no
 * Mongolian data and fall back to the browser's own language ("MNT 5,000" and
 * "1.2M"), so the English parts are rewritten: "₮ 5,000", "1.2 сая".
 */
export const numberFormatter = (locale?: string, options: Intl.NumberFormatOptions = {}) => {
  if (!isMongolian(locale) || options.style === "unit" || options.currencyDisplay === "name")
    return new Intl.NumberFormat(locale, options);
  const intl = new Intl.NumberFormat("en", { ...options, currencySign: "standard" });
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
