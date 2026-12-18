import { version } from "react";

// React 19 renders `inert={true}` as the attribute; React 18 does not know
// `inert` as a boolean, drops `true` with a warning and writes only strings.
// The empty string is the attribute's own value, and React 18 keeps it.
const on = (version.startsWith("18.") ? "" : true) as unknown as boolean;

/** `inert` for JSX that works on React 18 and 19: `inert={inert(closing)}`. */
export const inert = (when: boolean): boolean | undefined => (when ? on : undefined);
