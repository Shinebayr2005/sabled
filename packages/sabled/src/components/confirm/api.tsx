import React from "react";
import { mountInHost } from "../../utils/host";
import { lockScroll, unlockScroll } from "../../utils/scrollLock";
import Confirm, { ConfirmProps } from "./Confirm";
import { t } from "../../utils/locale";

/** Options for confirm(): every Confirm prop except afterClose. */
export type ConfirmOptions = Omit<ConfirmProps, "afterClose">;

/**
 * Open a confirm dialog from anywhere. No provider needed.
 *
 *   if (await confirm({ title: "Delete?", type: "danger" })) remove();
 *
 * Resolves to true when the user confirms, false when they cancel, press
 * Escape, click outside or close it. `onConfirm` may return a promise: the
 * confirm button shows a spinner until it settles (if it rejects, the dialog
 * stays open).
 */
const confirm = (options: ConfirmOptions = {}): Promise<boolean> => openConfirm(options).result;

/** confirm() that its opener can take away again; `close` counts as a cancel. */
export function openConfirm(options: ConfirmOptions): {
  result: Promise<boolean>;
  close: () => void;
} {
  const {
    confirmText = t("Confirm"),
    cancelText = t("Cancel"),
    confirmColor = "primary",
    confirmVariant = "solid",
    cancelColor = "default",
    cancelVariant = "flat",
    type = "default",
    width = 400,
    showIcon = true,
    closable = true,
  } = options;
  // Create a wrapper div for the dialog
  if (typeof document === "undefined") {
    return { result: Promise.resolve(false), close: () => {} }; // server rendering
  }

  const wrapper = document.createElement("div");
  document.body.appendChild(wrapper);
  lockScroll();
  const host = mountInHost(wrapper);

  let closed = false;
  let settle: (confirmed: boolean) => void = () => {};
  const finish = (confirmed: boolean) => {
    if (closed) return;
    closed = true;
    host.unmount();
    unlockScroll();
    wrapper.remove();
    settle(confirmed);
  };

  // Render the ConfirmDialog
  const result = new Promise<boolean>((resolve) => {
    settle = resolve;
    host.render(
      <Confirm
        {...options}
        confirmText={confirmText}
        cancelText={cancelText}
        confirmColor={confirmColor}
        confirmVariant={confirmVariant}
        cancelColor={cancelColor}
        cancelVariant={cancelVariant}
        type={type}
        width={width}
        showIcon={showIcon}
        closable={closable}
        afterClose={finish}
      />,
    );
  });
  return { result, close: () => finish(false) };
}

export default confirm;
