// sabled/hooks: the hooks the components are built on, plus everyday helpers.
// Also exported from "sabled" itself; this entry is for apps that want hooks only.
export { useClipboard } from "./useClipboard";
export { useControllable } from "./useControllable";
export { useDisclosure } from "./useDisclosure";
export { useMediaQuery, useReducedMotion } from "./useMediaQuery";
export { useDebouncedValue, useDebouncedCallback, useThrottledCallback } from "./useDebounce";
export { useLocalStorage } from "./useLocalStorage";
export { useHotkeys, matchHotkey, type Hotkey } from "./useHotkeys";
export { useClickOutside } from "./useClickOutside";
export { useIntersection, useResizeObserver } from "./useObservers";
export { usePagination, paginationRange, type PageItem } from "./usePagination";
export { useFocusTrap } from "./useFocusTrap";
export { useDismiss } from "./useDismiss";
export {
  useFloating,
  computePosition,
  type FloatingPlacement,
  type FloatingSide,
} from "./useFloating";
export { usePresence } from "./usePresence";
export { useLatest } from "./useLatest";
