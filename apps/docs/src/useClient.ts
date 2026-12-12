import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
/** Use the server snapshot during hydration, then enable browser-only UI. */
export const useClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
