import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { useLatest } from "../../hooks/useLatest";
import Portal from "../../utils/Portal";
import { t, useWords } from "../../utils/locale";

export interface FileRejection {
  file: File;
  reason: "type" | "size" | "count";
}

export interface DropzoneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onDrop"> {
  classNames?: Partial<
    Record<"base" | "icon" | "title" | "description" | "overlay" | "backdrop" | "panel", string>
  >;
  styles?: Partial<
    Record<
      "base" | "icon" | "title" | "description" | "overlay" | "backdrop" | "panel",
      React.CSSProperties
    >
  >;

  /** Accepted files. */
  onDrop: (files: File[]) => void;
  /** Files that failed accept, maxSize or maxFiles. */
  onReject?: (rejections: FileRejection[]) => void;
  /** e.g. "image/*,.pdf" */
  accept?: string;
  multiple?: boolean;
  /** Bytes. */
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  /** Show a drop target over the whole window while files are dragged anywhere on the page. */
  fullScreen?: boolean;
  /** Text of the full-screen overlay. Default "Drop files to upload". */
  fullScreenText?: React.ReactNode;
  /** Content. Default a short prompt. */
  children?: React.ReactNode;
  /** Busy state (e.g. uploading): shows a spinner ring and blocks input. */
  loading?: boolean;
}

const matches = (file: File, accept?: string) => {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.split(",").some((a) => {
    const t = a.trim().toLowerCase();
    if (!t) return false;
    if (t.startsWith(".")) return name.endsWith(t);
    if (t.endsWith("/*")) return type.startsWith(t.slice(0, -1));
    return type === t;
  });
};

/** Splits files into accepted and rejected by accept, maxSize and maxFiles. */
export function sortFiles(
  files: File[],
  o: Pick<DropzoneProps, "accept" | "maxSize" | "maxFiles" | "multiple">,
) {
  const ok: File[] = [];
  const bad: FileRejection[] = [];
  const limit = o.multiple === false ? 1 : (o.maxFiles ?? Infinity);
  for (const f of files) {
    if (!matches(f, o.accept)) bad.push({ file: f, reason: "type" });
    else if (o.maxSize !== undefined && f.size > o.maxSize) bad.push({ file: f, reason: "size" });
    else if (ok.length >= limit) bad.push({ file: f, reason: "count" });
    else ok.push(f);
  }
  return { ok, bad };
}

const hasFiles = (e: DragEvent | React.DragEvent) =>
  Array.from(e.dataTransfer?.types ?? []).includes("Files");

/**
 * A drop area for files that also opens the picker on click, Enter or
 * Space. With `fullScreen`, dragging files anywhere over the window shows a
 * page-wide target.
 */
const Dropzone = forwardRef<HTMLDivElement, DropzoneProps>(
  (
    {
      classNames,
      styles,
      onDrop,
      onReject,
      accept,
      multiple = true,
      maxSize,
      maxFiles,
      disabled,
      fullScreen = false,
      fullScreenText = t("Drop files to upload"),
      loading = false,
      children,
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const id = useId();
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => box.current!, []);
    const input = useRef<HTMLInputElement>(null);
    const [over, setOver] = useState(false);
    const [page, setPage] = useState(false);
    const [status, setStatus] = useState("");
    const off = disabled || loading;
    const take = useLatest((files: File[]) => {
      if (off || !files.length) return;
      const { ok, bad } = sortFiles(files, { accept, maxSize, maxFiles, multiple });
      if (ok.length) onDrop(ok);
      if (bad.length) onReject?.(bad);
      setStatus(
        (ok.length === 1 ? t("1 file added") : t("{1} files added", ok.length)) +
          (bad.length ? `, ${t("{1} rejected", bad.length)}.` : "."),
      );
    });

    useEffect(() => {
      if (!fullScreen || off) return;
      let depth = 0;
      const enter = (e: DragEvent) => {
        if (!hasFiles(e)) return;
        depth++;
        setPage(true);
      };
      const leave = () => {
        depth = Math.max(0, depth - 1);
        if (!depth) setPage(false);
      };
      const over = (e: DragEvent) => hasFiles(e) && e.preventDefault();
      const drop = (e: DragEvent) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        depth = 0;
        setPage(false);
        take.current(Array.from(e.dataTransfer?.files ?? []));
      };
      window.addEventListener("dragenter", enter);
      window.addEventListener("dragleave", leave);
      window.addEventListener("dragover", over);
      window.addEventListener("drop", drop);
      return () => {
        window.removeEventListener("dragenter", enter);
        window.removeEventListener("dragleave", leave);
        window.removeEventListener("dragover", over);
        window.removeEventListener("drop", drop);
      };
    }, [fullScreen, off, take]);

    return (
      <>
        <div
          ref={box}
          role="button"
          tabIndex={off ? -1 : 0}
          aria-disabled={off || undefined}
          aria-busy={loading || undefined}
          aria-describedby={`${id}-status`}
          data-over={over || undefined}
          onClick={() => !off && input.current?.click()}
          onKeyDown={(e) => {
            if (off || (e.key !== "Enter" && e.key !== " ")) return;
            e.preventDefault();
            input.current?.click();
          }}
          onDragOver={(e) => {
            if (off || !hasFiles(e)) return;
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOver(false);
            setPage(false);
            take.current(Array.from(e.dataTransfer.files));
          }}
          className={merge(
            cx(
              "sb relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              over
                ? "border-primary bg-primary/10"
                : "border-default-300 hover:border-default-400 hover:bg-default-50",
              off && "pointer-events-none opacity-60",
            ),
            className,
            classNames?.base,
          )}
          {...props}
          style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
        >
          {typeof children === "string" ? (
            <span className="max-w-full">{children}</span>
          ) : (
            (children ?? (
              <>
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className={merge("text-default-500", classNames?.icon)}
                  style={styles?.icon}
                >
                  <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
                </svg>
                <span
                  className={merge("font-medium text-foreground", classNames?.title)}
                  style={styles?.title}
                >
                  {t("Drop files here or click to choose")}
                </span>
                {(accept || maxSize) && (
                  <span
                    className={merge("text-default-600", classNames?.description)}
                    style={styles?.description}
                  >
                    {[accept, maxSize && t("up to {1} MB", Math.round(maxSize / 1048576) || "<1")]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                )}
              </>
            ))
          )}
          {loading && (
            <span
              aria-hidden
              className={merge(
                "absolute inset-0 rounded-xl ring-2 ring-primary/40 motion-safe:animate-pulse",
                classNames?.overlay,
              )}
              style={styles?.overlay}
            />
          )}
          <span id={`${id}-status`} role="status" className="sr-only">
            {status}
          </span>
        </div>
        <input
          ref={input}
          type="file"
          hidden
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            take.current(Array.from(e.currentTarget.files ?? []));
            e.currentTarget.value = "";
          }}
        />
        {fullScreen && page && (
          <Portal>
            <div
              aria-hidden
              className={merge(
                "sb fixed inset-0 z-[60] flex items-center justify-center bg-background/80 p-6 backdrop-blur-sm",
                classNames?.backdrop,
              )}
              style={styles?.backdrop}
            >
              <div
                className={merge(
                  "flex h-full w-full items-center justify-center rounded-2xl border-2 border-dashed border-primary bg-primary/10 text-lg font-semibold text-foreground",
                  classNames?.panel,
                )}
                style={styles?.panel}
              >
                {fullScreenText}
              </div>
            </div>
          </Portal>
        )}
      </>
    );
  },
);
Dropzone.displayName = "Dropzone";
export default Dropzone;
