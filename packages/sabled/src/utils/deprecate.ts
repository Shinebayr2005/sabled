/**
 * Deprecation helpers for props renamed before 1.0.
 *
 * Old names keep working in 0.x and log one warning per prop in development.
 * Bundlers replace `process.env.NODE_ENV`, so production builds skip the
 * warning; without a bundler `process` is missing and nothing is logged.
 */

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

/** Old sm/md/lg spellings, still accepted until 1.0. */
const LEGACY_SIZES: Record<string, string> = {
  small: "sm",
  medium: "md",
  large: "lg",
  xlarge: "xl",
};

/** Maps `small/medium/large/xlarge` to `sm/md/lg/xl`, warning once. */
export const legacySize = <T extends string | undefined>(component: string, size: T): T => {
  if (size && size in LEGACY_SIZES) {
    const next = LEGACY_SIZES[size];
    warnOnce(
      `${component}.size.${size}`,
      `${component}: size="${size}" is deprecated, use size="${next}". It will be removed in 1.0.`,
    );
    return next as T;
  }
  return size;
};

/** For tests: forget which warnings were shown. */
export const __resetDeprecations = () => warned.clear();

/** Whether an item (option, node, child element's props) is disabled, accepting the old `isDisabled`. */
export const itemDisabled = (
  component: string,
  item: { disabled?: boolean; isDisabled?: boolean },
): boolean => !!renamed(component, "isDisabled", "disabled", item.isDisabled, item.disabled);
