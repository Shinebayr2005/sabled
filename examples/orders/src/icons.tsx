const icon = (d: string) =>
  function Icon({ size = 18 }: { size?: number }) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={d} />
      </svg>
    );
  };

export const HomeIcon = icon("M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z");
export const OrdersIcon = icon("M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6");
export const PeopleIcon = icon(
  "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7M18 14.5a7 7 0 0 1 4 6.5",
);
export const BoxIcon = icon("M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9");
export const GearIcon = icon(
  "M4 7h9M17 7h3M4 17h3M11 17h9M15 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
);
export const PlusIcon = icon("M12 5v14M5 12h14");
export const TrashIcon = icon("M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13");
export const DownloadIcon = icon("M12 4v11M7 11l5 5 5-5M5 20h14");
export const MoreIcon = icon("M5 12h.01M12 12h.01M19 12h.01");
export const SearchIcon = icon("M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4");
