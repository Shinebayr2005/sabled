import React from "react";
import ReactDOM from "react-dom/client";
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

  // Store original styles
  const originalBodyOverflow = document.body.style.overflow;
  const originalBodyPosition = document.body.style.position;
  const originalBodyTop = document.body.style.top;
  const originalBodyLeft = document.body.style.left;
  const originalBodyRight = document.body.style.right;
  const originalBodyWidth = document.body.style.width;
  const originalDocumentElementOverflow = document.documentElement.style.overflow;

  // Get current scroll position
  const scrollY = window.scrollY;
  const scrollX = window.scrollX;

  // Prevent scroll completely
  document.body.style.overflow = "hidden";
  document.body.style.position = "fixed";
  document.body.style.top = `-${scrollY}px`;
  document.body.style.left = `-${scrollX}px`;
  document.body.style.right = "0";
  document.body.style.width = "100%";
  document.documentElement.style.overflow = "hidden";

  // Create a root for rendering
  const root = ReactDOM.createRoot(wrapper);

  const cleanup = () => {
    // Restore original styles
    document.body.style.overflow = originalBodyOverflow;
    document.body.style.position = originalBodyPosition;
    document.body.style.top = originalBodyTop;
    document.body.style.left = originalBodyLeft;
    document.body.style.right = originalBodyRight;
    document.body.style.width = originalBodyWidth;
    document.documentElement.style.overflow = originalDocumentElementOverflow;

    // Restore scroll position
    window.scrollTo(scrollX, scrollY);

    root.unmount();

    if (document.body.contains(wrapper)) {
      document.body.removeChild(wrapper);
    }
  };

  // Render the ConfirmDialog
  return new Promise<boolean>((resolve) => {
    root.render(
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
