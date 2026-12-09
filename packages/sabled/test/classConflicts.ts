/**
 * Finds Tailwind classes on one element that set the same side of the box,
 * e.g. `px-3 pl-10` or `border-2 border-b-0`.
 *
 * Which one wins depends on stylesheet order, and the host app's own
 * Tailwind sheet has rules with the same class names (its `.px-3` also
 * matches sabled's element). So the result changes from app to app: the
 * Input icon overlapping the placeholder was `px-3` beating `pl-10`.
 * Components must use classes that don't overlap (`pl-10 pr-3`).
 *
 * A breakpoint variant counts as overlapping its plain class too: in
 * `flex-col sm:flex-row` the app's own `.flex-col` can beat `sm:flex-row`
 * (Steps stayed vertical in a wide card). Split the range instead:
 * `max-sm:flex-col sm:flex-row`.
 */

const SIDES: Record<string, string[]> = {
  "": ["t", "r", "b", "l"],
  x: ["l", "r"],
  y: ["t", "b"],
  t: ["t"],
  r: ["r"],
  b: ["b"],
  l: ["l"],
  s: ["l"],
  e: ["r"],
};

const CORNERS: Record<string, string[]> = {
  "": ["tl", "tr", "br", "bl"],
  t: ["tl", "tr"],
  r: ["tr", "br"],
  b: ["bl", "br"],
  l: ["tl", "bl"],
  s: ["tl", "bl"],
  e: ["tr", "br"],
  tl: ["tl"],
  tr: ["tr"],
  br: ["br"],
  bl: ["bl"],
  ss: ["tl"],
  se: ["tr"],
  ee: ["br"],
  es: ["bl"],
};

const INSET: Record<string, string> = {
  inset: "",
  "inset-x": "x",
  "inset-y": "y",
  top: "t",
  right: "r",
  bottom: "b",
  left: "l",
  start: "s",
  end: "e",
};

const BORDER_STYLES = new Set(["solid", "dashed", "dotted", "double", "hidden", "none"]);

/** Family and the box parts one utility sets, or null when it sets no side. */
function parts(utility: string): [family: string, parts: string[]] | null {
  const u = utility.replace(/^!/, "").replace(/!$/, "").replace(/^-/, "");
  let m = /^([pm])([xytrblse]?)-/.exec(u);
  if (m) return [m[1] === "p" ? "padding" : "margin", SIDES[m[2]]];
  m = /^(inset-x|inset-y|inset|top|right|bottom|left|start|end)-/.exec(u);
  if (m) return ["inset", SIDES[INSET[m[1]]]];
  m = /^rounded(?:-(tl|tr|br|bl|ss|se|ee|es|t|r|b|l|s|e))?(?:-.+)?$/.exec(u);
  if (m) return ["radius", CORNERS[m[1] ?? ""]];
  m = /^border(?:-([xytrblse]))?(?:-(.+))?$/.exec(u);
  if (m) {
    const rest = m[2];
    if (rest && (BORDER_STYLES.has(rest) || /^(collapse|separate|spacing)/.test(rest))) return null;
    const width = rest === undefined || /^\d+$/.test(rest) || /^\[\d/.test(rest);
    return [width ? "border-width" : "border-color", SIDES[m[1] ?? ""]];
  }
  // single-property families (the "part" is the whole property)
  if (/^flex-(row|col)(-reverse)?$/.test(u)) return ["flex-direction", ["*"]];
  if (/^flex-(\d|auto|initial|none|\[)/.test(u)) return ["flex", ["*"]];
  if (/^items-/.test(u)) return ["align-items", ["*"]];
  if (/^justify-(start|end|center|between|around|evenly|stretch|normal)$/.test(u))
    return ["justify-content", ["*"]];
  m = /^gap-(?:([xy])-)?/.exec(u);
  if (m) return ["gap", m[1] ? [m[1]] : ["x", "y"]];
  m = /^(min-|max-)?(w|h|size)-/.exec(u);
  if (m) return [`${m[1] ?? ""}size`, m[2] === "size" ? ["w", "h"] : [m[2]]];
  return null;
}

/** `sm:`, `max-lg:`, `min-[40rem]:`: a variant that only picks a screen width. */
const BREAKPOINT = /^((max-)?(sm|md|lg|xl|2xl)|(min|max)-\[[^\]]+\]):$/;

/** Splits `hover:md:px-3` into its variant (`hover:md:`) and utility (`px-3`). */
function split(cls: string): [string, string] {
  let depth = 0;
  let cut = -1;
  for (let i = 0; i < cls.length; i++) {
    const c = cls[i];
    if (c === "[") depth++;
    else if (c === "]") depth--;
    else if (c === ":" && depth === 0) cut = i;
  }
  return [cls.slice(0, cut + 1), cls.slice(cut + 1)];
}

/** Overlapping pairs in one class list, e.g. ["px-3 / pl-10"]. */
export function conflictsIn(className: string): string[] {
  const found: { cls: string; variant: string; family: string; parts: string[] }[] = [];
  const out: string[] = [];
  for (const cls of new Set(className.split(/\s+/).filter(Boolean))) {
    const [variant, utility] = split(cls);
    const p = parts(utility);
    if (!p) continue;
    for (const other of found) {
      if (other.family !== p[0]) continue;
      const clash =
        other.variant === variant ||
        (other.variant === "" && BREAKPOINT.test(variant)) ||
        (variant === "" && BREAKPOINT.test(other.variant));
      if (clash && other.parts.some((x) => p[1].includes(x))) out.push(`${other.cls} / ${cls}`);
    }
    found.push({ cls, variant, family: p[0], parts: p[1] });
  }
  return out;
}

/** Every element under `root` with overlapping classes. */
export function findConflicts(root: ParentNode): string[] {
  const out: string[] = [];
  const els = [root, ...root.querySelectorAll("[class]")] as Element[];
  for (const el of els) {
    const cls = el.getAttribute?.("class");
    if (!cls) continue;
    for (const c of conflictsIn(cls)) out.push(`<${el.tagName.toLowerCase()}> ${c}`);
  }
  return out;
}
