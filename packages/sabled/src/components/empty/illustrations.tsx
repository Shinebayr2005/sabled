import React from "react";

/** Built-in empty-state pictures, drawn with the theme's neutral and primary colours. */
export type EmptyPreset =
  "default" | "search" | "inbox" | "folder" | "error" | "offline" | "no-access" | "cart" | "done";

const base = "fill-content1 stroke-default-300";
const shadow = <ellipse cx="40" cy="58" rx="28" ry="3.5" className="fill-default-100" />;

const art: Record<Exclude<EmptyPreset, "default">, React.ReactNode> = {
  search: (
    <>
      {shadow}
      <rect x="14" y="10" width="38" height="44" rx="4" className={base} strokeWidth="1.5" />
      <path
        d="M22 21h22M22 28h16M22 35h19"
        className="stroke-default-200"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="50" cy="38" r="11" className="fill-background stroke-primary" strokeWidth="2.5" />
      <path d="m58 46 8 8" className="stroke-primary" strokeWidth="3.5" strokeLinecap="round" />
      <path
        d="M46 36a5 5 0 0 1 5-4"
        className="stroke-primary/50"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </>
  ),
  inbox: (
    <>
      {shadow}
      <path
        d="M12 34 20 16a3 3 0 0 1 2.7-1.8h34.6A3 3 0 0 1 60 16l8 18v16a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V34Z"
        className={base}
        strokeWidth="1.5"
      />
      <path
        d="M12 34h15l2.5 5h21l2.5-5h15"
        className="stroke-default-300"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M33 22h14M36 27h8"
        className="stroke-primary"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </>
  ),
  folder: (
    <>
      {shadow}
      <path
        d="M12 18a3 3 0 0 1 3-3h14l5 5h31a3 3 0 0 1 3 3v27a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V18Z"
        className={base}
        strokeWidth="1.5"
      />
      <path d="M12 27h56" className="stroke-default-300" strokeWidth="1.5" />
      <path
        d="M40 34v10M35 39h10"
        className="stroke-primary"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </>
  ),
  error: (
    <>
      {shadow}
      <rect x="14" y="12" width="52" height="40" rx="5" className={base} strokeWidth="1.5" />
      <path d="M14 21h52" className="stroke-default-300" strokeWidth="1.5" />
      <circle cx="20" cy="16.5" r="1.5" className="fill-default-300" />
      <circle cx="25" cy="16.5" r="1.5" className="fill-default-300" />
      <path
        d="m34 30 12 12M46 30 34 42"
        className="stroke-danger"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </>
  ),
  offline: (
    <>
      {shadow}
      <path
        d="M24 46h32a11 11 0 0 0 1-22 15 15 0 0 0-29-3 12 12 0 0 0-4 25Z"
        className={base}
        strokeWidth="1.5"
      />
      <path d="m20 14 40 38" className="stroke-warning" strokeWidth="2.8" strokeLinecap="round" />
    </>
  ),
  "no-access": (
    <>
      {shadow}
      <rect x="22" y="28" width="36" height="26" rx="4" className={base} strokeWidth="1.5" />
      <path d="M29 28v-6a11 11 0 0 1 22 0v6" className="stroke-default-300" strokeWidth="2.5" />
      <circle cx="40" cy="39" r="3.5" className="fill-primary" />
      <path d="M40 42v5" className="stroke-primary" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  cart: (
    <>
      {shadow}
      <path
        d="M12 14h8l6 28h32l6-20H23"
        className="stroke-default-300"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M24 22h40l-6 20H28Z" className="fill-content1" />
      <circle cx="30" cy="50" r="4" className={base} strokeWidth="1.5" />
      <circle cx="54" cy="50" r="4" className={base} strokeWidth="1.5" />
      <path
        d="M40 27v8M36 31h8"
        className="stroke-primary"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </>
  ),
  done: (
    <>
      {shadow}
      <circle cx="40" cy="31" r="20" className={base} strokeWidth="1.5" />
      <path
        d="m31 31 6.5 6.5L50 25"
        className="stroke-success"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </>
  ),
};

export function EmptyArt({
  preset,
  className,
}: {
  preset: Exclude<EmptyPreset, "default">;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 80 64" fill="none" aria-hidden className={className}>
      {art[preset]}
    </svg>
  );
}
