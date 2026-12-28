export interface PropRow {
  name: string;
  type: string;
  default?: string;
}

export type Value = number | string | boolean | undefined;

export type Control =
  | { name: string; kind: "enum"; options: (string | number)[]; fallback?: string | number }
  | { name: string; kind: "boolean"; fallback: boolean }
  | { name: string; kind: "wrap"; fallback: false }
  | { name: string; kind: "text"; fallback?: string };

/** `"sm" | "md" | "lg"` → ["sm", "md", "lg"], also beside a plain number; anything else → null. */
export const literalUnion = (type: string): string[] | null => {
  const parts = type
    .split("|")
    .map((p) => p.trim())
    .filter((p) => p !== "number");
  if (!parts.length || !parts.every((p) => /^"[^"]*"$/.test(p))) return null;
  return parts.map((p) => p.slice(1, -1));
};

const unquote = (v?: string) => (v ? v.replace(/^["']|["']$/g, "") : undefined);

export function controlFor(row: PropRow, of: string): Control {
  const { name, type } = row;
  const fallback = unquote(row.default);
  if (type === "boolean") return { name, kind: "boolean", fallback: fallback === "true" };
  if (name === "wrap" && type.includes('"reverse"')) return { name, kind: "wrap", fallback: false };
  if (
    type === "string | number" &&
    (name === "gap" || name === "spacing" || (of === "Space" && name === "size"))
  )
    return { name, kind: "enum", options: ["none", "xs", "sm", "md", "lg", "xl"], fallback };
  if (/^\d+( \| \d+)+$/.test(type))
    return {
      name,
      kind: "enum",
      options: type
        .split(" | ")
        .map(Number)
        .sort((a, b) => a - b),
      fallback: fallback === undefined ? undefined : Number(fallback),
    };
  const options = literalUnion(type.replace(/\s*\|\s*undefined$/, ""));
  if (options) return { name, kind: "enum", options, fallback };
  return { name, kind: "text", fallback };
}
