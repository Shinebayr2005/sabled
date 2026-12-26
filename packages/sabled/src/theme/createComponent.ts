import React from "react";
import { merge as mergeClasses } from "../utils/cx";

type Props = Record<string, unknown>;

function merge(base: Props, next: Props): Props {
  const result = { ...base, ...next };
  if (base.className || next.className)
    result.className = mergeClasses(String(base.className ?? ""), next.className);
  if (base.style || next.style)
    result.style = { ...(base.style as object), ...(next.style as object) };
  for (const key of ["classNames", "styles"]) {
    if (!base[key] || !next[key]) continue;
    const slots = { ...(base[key] as Props) };
    for (const [slot, value] of Object.entries(next[key] as Props)) {
      slots[slot] =
        key === "classNames"
          ? mergeClasses(String(slots[slot] ?? ""), value)
          : { ...(slots[slot] as object), ...(value as object) };
    }
    result[key] = slots;
  }
  return result;
}

/** Create a reusable component with local defaults and named visual variants. */
export function createComponent<C extends React.ElementType, V extends string = never>(
  Component: C,
  options: {
    defaults?: Partial<React.ComponentPropsWithoutRef<C>>;
    variants?: Record<V, Partial<React.ComponentPropsWithoutRef<C>>>;
  },
) {
  type P = React.ComponentPropsWithoutRef<C> & { customVariant?: V };
  const Configured = React.forwardRef<React.ComponentRef<C>, P>((props, ref) => {
    const { customVariant, ...local } = props as Props;
    const variant =
      typeof customVariant === "string" &&
      Object.prototype.hasOwnProperty.call(options.variants ?? {}, customVariant)
        ? options.variants?.[customVariant as V]
        : undefined;
    const merged = merge(merge(options.defaults ?? {}, variant ?? {}), local);
    if (ref != null) merged.ref = ref;
    return React.createElement(Component, merged);
  });
  Configured.displayName = `Configured(${typeof Component === "string" ? Component : (Component.displayName ?? Component.name)})`;
  return Configured;
}
