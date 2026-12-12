/** Shared prop vocabulary, so every component speaks the same API. */
export type SbColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
export type SbSize = "sm" | "md" | "lg";
/** Internal style keys. Public size props use SbSize. */
export type SbLegacySize = "small" | "medium" | "large";

const LEGACY: Record<string, string> = { sm: "small", md: "medium", lg: "large", xl: "xlarge" };

/** Map sm/md/lg(/xl) to the small/medium/large(/xlarge) keys older components use. */
export const toLegacySize = <T extends string>(size: string): T => (LEGACY[size] ?? size) as T;
