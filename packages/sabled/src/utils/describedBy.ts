/** Preserve the caller's reading order while linking the visible field message once. */
export function describedBy(external: string | undefined, local: string | undefined) {
  return external
    ? [...new Set((external + " " + (local || "")).trim().split(/\s+/))].join(" ") || undefined
    : local;
}

/** Only reference a FieldFrame helper when a message will be rendered. */
export function fieldHint(id: string, description: unknown, error: unknown) {
  return [description, error].some(
    (value) => value != null && typeof value !== "boolean" && value !== "",
  )
    ? id + "-h"
    : undefined;
}
