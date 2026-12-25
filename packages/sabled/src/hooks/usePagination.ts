import { useControllable } from "./useControllable";
import { finite } from "../utils/finite";

export type PageItem = number | "start-ellipsis" | "end-ellipsis";

/** The page numbers to show, with ellipses: `[1, "start-ellipsis", 4, 5, 6, "end-ellipsis", 20]`. */
export function paginationRange(
  page: number,
  total: number,
  siblings = 1,
  boundaries = 1,
): PageItem[] {
  const range = (a: number, b: number) =>
    Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  // pages shown when there are ellipses: boundaries, siblings, current and two ellipses
  if (siblings * 2 + 3 + boundaries * 2 >= total) return range(1, total);
  const left = Math.max(page - siblings, boundaries);
  const right = Math.min(page + siblings, total - boundaries);
  const leftDots = left > boundaries + 2;
  const rightDots = right < total - (boundaries + 1);
  const head = range(1, boundaries);
  const tail = range(total - boundaries + 1, total);
  if (!leftDots && rightDots)
    return [...range(1, siblings * 2 + boundaries + 2), "end-ellipsis", ...tail];
  if (leftDots && !rightDots)
    return [...head, "start-ellipsis", ...range(total - (boundaries + 1 + siblings * 2), total)];
  return [...head, "start-ellipsis", ...range(left, right), "end-ellipsis", ...tail];
}

/** Headless pagination state for your own pager UI. */
export function usePagination({
  total,
  page,
  defaultPage = 1,
  onChange,
  siblings = 1,
  boundaries = 1,
}: {
  total: number;
  page?: number;
  defaultPage?: number;
  onChange?: (page: number) => void;
  siblings?: number;
  boundaries?: number;
}) {
  const pages = finite(total);
  const [raw, setActive] = useControllable(page, defaultPage, onChange);
  const active = finite(raw, 1);
  const clamp = (p: number) => Math.min(Math.max(1, p), Math.max(1, pages));
  const set = (p: number) => setActive(clamp(p));
  return {
    active,
    range: paginationRange(active, pages, siblings, boundaries),
    setPage: set,
    next: () => set(active + 1),
    previous: () => set(active - 1),
    first: () => set(1),
    last: () => set(pages),
    isFirst: active <= 1,
    isLast: active >= pages,
  };
}
