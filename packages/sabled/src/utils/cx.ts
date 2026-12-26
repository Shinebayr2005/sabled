/** Join class names; anything that isn't a non-empty string (false, 0, null) is skipped. */
export const cx = (...parts: unknown[]) =>
  parts.filter((p): p is string => typeof p === "string" && p !== "").join(" ");

/*
 * What a utility sets, read from its name. test/merge.test.ts compares all of
 * this with the CSS Tailwind writes for each class.
 */

/** Utilities whose first word does not tell what they set. The first match wins. */
const kinds: [RegExp, string][] = [
  [/^(block|flex|grid|table|hidden|contents|flow-root|inline(-block|-flex|-grid)?)$/, "display"],
  [/^(static|fixed|absolute|relative|sticky)$/, "position"],
  [/^(visible|invisible|collapse)$/, "visibility"],
  [/^(not-)?italic$/, "italic"],
  [/^((und|ov)erline|line-through|no-underline)$/, "line"],
  [/^((upp|low)ercase|capitalize|normal-case)$/, "case"],
  [/^text-(left|center|right|justify|start|end)$/, "text-align"],
  [/^text-(wrap|nowrap|balance|pretty)$/, "text-wrap"],
  [/^text-(ellipsis|clip)$/, "ellipsis"],
  [/^text-(tiny|small|medium|large|xs|sm|base|lg|\d*xl)$/, "text-size"],
  // an exact size, unlike a named one, brings no line height
  [/^text-[[(](length:|[\d.]|calc|clamp|min|max|var\(--text)/, "text-length"],
  [/^font-(sans|serif|mono|\[?['"]|\[family)/, "family"],
  [/^bg-(none$|gradient-to|linear|radial|conic|\[(url|image|[a-z-]*gradient))/, "bg-image"],
  [/^bg-(fixed|local|scroll)$/, "bg-attachment"],
  [/^bg-(no-)?repeat/, "bg-repeat"],
  [/^bg-((auto|cover|contain)$|size|\[length)/, "bg-size"],
  [/^bg-(top|bottom|left|right|center|position)/, "bg-position"],
  [/^bg-(clip|origin|blend)-/, "bg-other"],
  [/^border-(collapse|separate|spacing)/, "border-table"],
  [/^(border|outline)-(solid|dashed|dotted|double|hidden|none)$/, "$1-style"],
  [
    /^(border(?:-[xytrblse])?|divide-[xy]|outline|ring|ring-offset|stroke|decoration)(-(\d+|[[(]length:.*|\[[\d.].*))?$/,
    "$1-width",
  ],
  [/^(border-[xytrblse])-.*/, "$1-color"],
  [/^(border|outline|ring|stroke|decoration)-(?!offset|inset).*/, "$1-color"],
  [/^flex-(row|col).*/, "direction"],
  [/^flex-(wrap|nowrap).*/, "flex-wrap"],
  [/^object-(contain|cover|fill|none|scale-down)$/, "fit"],
  [/^shadow(-(\d?xs|sm|md|lg|\d?xl|none|small|medium|large|\[(?!#|color).*))?$/, "shadow-size"],
];

/** The words that name the property: `max-w` of `max-w-4`. */
const prefix =
  /^((min|max)-[wh]|(gap|space|inset|overflow|overscroll|divide|translate|scale|rotate|skew)-[xyz]|scroll-[mp][xytrblse]?|rounded-([tb][lr]|[se][se]|[tblrse])|(justify|place)-(items|self|content)|(col|row)-(start|end)|(grid|auto)-(cols|rows|flow)|(underline|outline|ring)-offset|ring-inset|line-clamp|backdrop-[a-z]+|[a-z]+)(?=-|$)/;

/** Sizes and distances. An app's own `top-nav` or `p-card` is not one of them. */
const spacing =
  /^((min|max)-[wh]|[pm][xytrblse]?|w|h|size|(gap|inset|space)(-.)?|top|right|bottom|left|start|end|basis|scroll-.*)-(?!([xyz]-.*|\d.*|[[(].*|px|auto|full|screen(-\w+)?|fit|min|max|none|prose|[sld]v[wh]|\d?xs|sm|md|lg|\d?xl)$)/;

/** `caller>ours` pairs where the caller's takes over more than its own name: `p-4` over `px-3`. */
const covers = new RegExp(
  "^(" +
    [
      "([pm])>\\2[xytrblse]",
      "([pm])x>\\3[rlse]",
      "([pm])y>\\4[tb]",
      "size>[wh]",
      "inset>(inset-[xy]|start|end|top|right|bottom|left)",
      "inset-x>(start|end|right|left)",
      "inset-y>(top|bottom)",
      "start>left",
      "end>right",
      "(gap|overflow|overscroll|rounded|translate|scale)>\\8-.*",
      "(rounded-[tb])>\\9.",
      "rounded-l>rounded-[tb]l",
      "rounded-r>rounded-[tb]r",
      "rounded-s>rounded-([se]s|l)",
      "rounded-e>rounded-([se]e|r)",
      "border-(width|color)>border-.-\\12",
      "outline-width>outline-style",
      "text-size>(text-length|leading)",
      "text-length>text-size",
      "flex>(grow|shrink|basis)",
      "place-items>(items|justify-items)",
      "(line-clamp|truncate)>overflow(-[xy])?",
      "line-clamp>display",
      "truncate>(ellipsis|whitespace)",
    ].join("|") +
    ")$",
);

const seen = new Map<string, readonly [variants: string, group: string]>();

/** The variants and the property of a utility: `hover:bg-red-500` → `hover:`, `bg`. */
function groupOf(name: string) {
  const known = seen.get(name);
  if (known) return known;
  // the last colon outside brackets ends the variants
  const [, variants, rest] = /^((?:(?:[^:[\]()]|\[[^\]]*\]|\([^)]*\))+:)*)(.*)$/.exec(name)!;
  const utility = rest
    .replace(/^!|!$/g, "")
    .replace(/^-/, "")
    .replace(/\/[^\]]*$/, "");
  const kind = kinds.find(([test]) => test.test(utility));
  const group = kind
    ? kind[1].replace("$1", kind[0].exec(utility)![1])
    : /^sb-/.test(utility) || spacing.test(utility)
      ? ""
      : (prefix.exec(utility)?.[1] ?? "");
  if (seen.size > 5000) seen.clear(); // classes written with changing numbers
  const parts = [variants, group] as const;
  seen.set(name, parts);
  return parts;
}

/** Variants that style something other than the element itself. */
const elsewhere = /(^|:)(before|after|placeholder|file|marker|selection|first-l|backdrop|\*|\[&)/;
const merged = new Map<string, string>();
const important = /^!|:!|!$/;

/**
 * A component's own classes, then the caller's: a class of the caller takes the
 * place of ours that sets the same property. Left to CSS, `rounded-full` next
 * to our `rounded-md` is decided by the order Tailwind wrote them in.
 *
 * A caller's plain class also replaces ours for a state or a screen size
 * (`hover:`, `lg:`): the app's utilities layer outranks ours either way, so the
 * result is the same whether or not the app's own build has that class too.
 */
export function merge(own: string, ...callers: unknown[]): string {
  let result = own;
  for (const caller of callers) {
    if (typeof caller !== "string" || !caller.trim()) continue;
    const key = `${result}|${caller}`; // a table asks the same for every cell
    const known = merged.get(key);
    if (known !== undefined) {
      result = known;
      continue;
    }
    const taken = caller
      .split(/\s+/)
      .map((name) => [...groupOf(name), important.test(name)] as const)
      .filter(([, group]) => group);
    if (taken.length)
      result = result
        .split(/\s+/)
        .filter((name) => {
          const [variants, group] = groupOf(name);
          const strong = important.test(name);
          return !(
            group &&
            taken.some(
              ([v, g, s]) =>
                (g === group || covers.test(`${g}>${group}`)) &&
                (s || !strong) &&
                (v === variants || (!v && !elsewhere.test(variants))),
            )
          );
        })
        .join(" ");
    result = cx(result, caller);
    if (merged.size > 2000) merged.clear();
    merged.set(key, result);
  }
  return result;
}
