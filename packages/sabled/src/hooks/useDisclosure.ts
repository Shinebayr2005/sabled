import { useCallback, useState } from "react";

/** Open/close state for modals, drawers and menus: `[open, { open, close, toggle, set }]`. */
export function useDisclosure(
  initial = false,
  handlers: { onOpen?: () => void; onClose?: () => void } = {},
) {
  const [opened, setOpened] = useState(initial);
  const { onOpen, onClose } = handlers;
  const set = useCallback(
    (next: boolean) =>
      setOpened((was) => {
        if (was !== next) (next ? onOpen : onClose)?.();
        return next;
      }),
    [onOpen, onClose],
  );
  const open = useCallback(() => set(true), [set]);
  const close = useCallback(() => set(false), [set]);
  const toggle = useCallback(
    () =>
      setOpened((was) => {
        (was ? onClose : onOpen)?.();
        return !was;
      }),
    [onOpen, onClose],
  );
  return [opened, { open, close, toggle, set }] as const;
}
