import { merge } from "../../utils/cx";
import "../../styles/base.css";
import "./styles.css";
import React, { useState } from "react";
import Popover, { type PopoverPlacement } from "../popover/Popover";
import Button, { type ButtonColor } from "../button/Button";
import { t, useWords } from "../../utils/locale";

export interface PopconfirmProps {
  classNames?: Partial<
    Record<"base" | "trigger" | "content" | "title" | "description" | "actions", string>
  >;
  styles?: Partial<
    Record<
      "base" | "trigger" | "content" | "title" | "description" | "actions",
      React.CSSProperties
    >
  >;

  /** The element that asks, usually a Button. */
  children: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Return a promise to show a loading button until it settles (stays open if it rejects). */
  onConfirm?: () => unknown;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: ButtonColor;
  /** Warning icon before the title. Default true. */
  showIcon?: boolean;
  placement?: PopoverPlacement;
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** A small confirm bubble next to the button that triggered it ("Delete this row?"). */
const Popconfirm: React.FC<PopconfirmProps> = ({
  children,
  classNames,
  styles,
  title,
  description,
  onConfirm,
  onCancel,
  confirmText = "OK",
  cancelText = t("Cancel"),
  confirmColor = "primary",
  showIcon = true,
  placement = "top",
  disabled,
  open: openProp,
  onOpenChange,
}) => {
  useWords();
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const [busy, setBusy] = useState(false);
  const setOpen = (o: boolean) => {
    setInner(o);
    onOpenChange?.(o);
  };
  return (
    <Popover
      classNames={classNames}
      styles={styles}
      open={open}
      onOpenChange={setOpen}
      placement={placement}
      disabled={disabled}
      showArrow
      aria-label={typeof title === "string" ? title : t("Confirm")}
      content={
        <div className="flex max-w-72 flex-col gap-3 p-1">
          <div className="flex gap-2.5">
            {showIcon && (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                className="mt-0.5 shrink-0 text-warning-600"
                fill="currentColor"
                aria-hidden
              >
                <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-2h2v2Zm0-4h-2V7h2v6Z" />
              </svg>
            )}
            <div className="flex flex-col gap-1">
              <div
                className={merge("text-sm font-semibold text-foreground", classNames?.title)}
                style={styles?.title}
              >
                {title}
              </div>
              {description && (
                <div
                  className={merge("text-sm text-default-600", classNames?.description)}
                  style={styles?.description}
                >
                  {description}
                </div>
              )}
            </div>
          </div>
          <div
            className={merge("flex justify-end gap-2", classNames?.actions)}
            style={styles?.actions}
          >
            <Button
              size="sm"
              variant="flat"
              onClick={() => {
                setOpen(false);
                onCancel?.();
              }}
            >
              {cancelText}
            </Button>
            <Button
              size="sm"
              color={confirmColor}
              loading={busy}
              data-autofocus
              onClick={async () => {
                const r = onConfirm?.();
                if (r && typeof (r as Promise<unknown>).then === "function") {
                  setBusy(true);
                  try {
                    await r;
                    setOpen(false);
                  } catch {
                    /* stays open to retry */
                  } finally {
                    setBusy(false);
                  }
                } else setOpen(false);
              }}
            >
              {confirmText}
            </Button>
          </div>
        </div>
      }
    >
      {children}
    </Popover>
  );
};
export default Popconfirm;
