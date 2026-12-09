/**
 * Deprecation helpers for props renamed before 1.0.
 *
 * Old names keep working in 0.x and log one warning per prop in development.
 * Bundlers replace `process.env.NODE_ENV`, so production builds skip the
 * warning; without a bundler `process` is missing and nothing is logged.
 */

import { SIZE_RENAMES } from "./renames";

const isDev = (() => {
  try {
    return process.env.NODE_ENV !== "production";
  } catch {
    return false;
  }
})();

const warned = new Set<string>();

/** Logs a `[sabled]` warning once per key, in development only. */
export const warnOnce = (key: string, message: string) => {
  if (!isDev || warned.has(key)) return;
  warned.add(key);
  console.warn(`[sabled] ${message}`);
};

/**
 * Value of a renamed prop: the old prop's value when it was passed (with a
 * warning), otherwise the new prop's value.
 */
export const renamed = <T>(
  component: string,
  oldName: string,
  newName: string,
  legacy: T | undefined,
  value: T,
): T => {
  if (legacy === undefined) return value;
  warnOnce(
    `${component}.${oldName}`,
    `${component}: \`${oldName}\` is deprecated, use \`${newName}\`. It will be removed in 1.0.`,
  );
  return legacy;
};

/**
 * Current spelling of a prop value listed in renames.ts (e.g. variant
 * "bordered" → "outlined"), warning once when an old value is used.
 * The return type is the current values only.
 */
export function renamedValue<New extends string, Old extends string = never>(
  component: string,
  prop: string,
  value: New | Old,
  renames: Record<string, string>,
): New;
export function renamedValue<New extends string, Old extends string = never>(
  component: string,
  prop: string,
  value: New | Old | undefined,
  renames: Record<string, string>,
): New | undefined;
export function renamedValue(
  component: string,
  prop: string,
  value: string | undefined,
  renames: Record<string, string>,
) {
  if (value === undefined) return value;
  const next = renames[value];
  if (next === undefined) return value;
  warnOnce(
    `${component}.${prop}.${value}`,
    `${component}: ${prop}="${value}" is deprecated, use ${prop}="${next}". It will be removed in 1.0.`,
  );
  return next;
}

/** Maps `small/medium/large/xlarge` to `sm/md/lg/xl`, warning once. */
export const legacySize = <T extends string | undefined>(component: string, size: T): T =>
  renamedValue(component, "size", size, SIZE_RENAMES) as T;

/** For tests: forget which warnings were shown. */
export const __resetDeprecations = () => warned.clear();

/** Whether an item (option, node, child element's props) is disabled, accepting the old `isDisabled`. */
export const itemDisabled = (
  component: string,
  item: { disabled?: boolean; isDisabled?: boolean },
): boolean => !!renamed(component, "isDisabled", "disabled", item.isDisabled, item.disabled);
