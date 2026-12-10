import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useImperativeHandle, useRef } from "react";

export interface FileButtonProps {
  /** Render the trigger; call `open` from its onClick. Or pass any element and it is cloned with onClick. */
  children:
    | ((p: { open: () => void }) => React.ReactNode)
    | React.ReactElement<{ onClick?: React.MouseEventHandler }>;
  onChange: (files: File[]) => void;
  /** e.g. "image/*,.pdf" */
  accept?: string;
  multiple?: boolean;
  /** Ask a phone to use the camera: "user" or "environment". */
  capture?: "user" | "environment";
  disabled?: boolean;
  /** Form field name. */
  name?: string;
}

/**
 * Opens the system file picker from any button, with no drop area or list.
 * The value resets after each pick, so the same file can be chosen again.
 */
const FileButton = forwardRef<HTMLInputElement, FileButtonProps>(
  ({ children, onChange, accept, multiple, capture, disabled, name }, ref) => {
    const input = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => input.current!, []);
    const open = () => !disabled && input.current?.click();
    return (
      <>
        <input
          ref={input}
          type="file"
          hidden
          name={name}
          accept={accept}
          multiple={multiple}
          capture={capture}
          disabled={disabled}
          onChange={(e) => {
            const files = Array.from(e.currentTarget.files ?? []);
            e.currentTarget.value = "";
            if (files.length) onChange(files);
          }}
        />
        {typeof children === "function"
          ? children({ open })
          : React.cloneElement(children, {
              onClick: (e: React.MouseEvent) => {
                children.props.onClick?.(e);
                open();
              },
            })}
      </>
    );
  },
);
FileButton.displayName = "FileButton";
export default FileButton;
