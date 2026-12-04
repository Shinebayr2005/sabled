import React from "react";
import { mountInHost } from "../../utils/host";
import { lockScroll, unlockScroll } from "../../utils/scrollLock";
import Confirm, { ConfirmProps } from "./Confirm";

/** Options for confirm(): every Confirm prop except afterClose. */
export type ConfirmOptions = Omit<ConfirmProps, "afterClose">;

/**
 * Open a confirm dialog from anywhere — no provider needed.
 *
 *   if (await confirm({ title: "Delete?", type: "danger" })) remove();
 *
 * Resolves to true when the user confirms, false when they cancel, press
 * Escape, click outside or close it. `onConfirm` may return a promise: the
 * confirm button shows a spinner until it settles (if it rejects, the dialog
 * stays open).
 */
const confirm = (options: ConfirmOptions = {}): Promise<boolean> => {
  const {
    confirmText = "Confirm",
    cancelText = "Cancel",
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
    return Promise.resolve(false); // server rendering
  }

  const wrapper = document.createElement("div");
  document.body.appendChild(wrapper);
  lockScroll();
  const host = mountInHost(wrapper);

  const cleanup = () => {
    host.unmount();
    unlockScroll();
    wrapper.remove();
  };

  // Render the ConfirmDialog
  return new Promise<boolean>((resolve) => {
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
        afterClose={(confirmed) => {
          cleanup();
          resolve(confirmed);
        }}
      />,
    );
  });
};

export default confirm;
