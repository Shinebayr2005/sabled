import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cx, merge } from "../../utils/cx";
import { useControllable } from "../../hooks/useControllable";
import { t, useWords } from "../../utils/locale";

export type UploadStatus = "uploading" | "done" | "error";

// Some systems hand over images with an empty type (webp, heic on Windows),
// so the extension counts too.
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|avif|bmp|svg|ico|heic|heif)$/i;
const isImage = (type: string | undefined, name: string) =>
  (type ?? "").startsWith("image/") || IMAGE_EXT.test(name);

// Local previews of picked images, made on first need (so switching listType
// later still shows them) and freed when the file is removed or Upload unmounts.
const previews = new WeakMap<File, string>();
const freePreview = (file: File) => {
  const url = previews.get(file);
  if (url) URL.revokeObjectURL(url);
  previews.delete(file);
};
const thumb = (f: UploadFile): string | undefined => {
  if (!isImage(f.type, f.name)) return undefined;
  if (f.file && typeof URL.createObjectURL === "function") {
    let url = previews.get(f.file);
    if (!url) {
      url = URL.createObjectURL(f.file);
      previews.set(f.file, url);
    }
    return url;
  }
  return f.url;
};

export interface UploadFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: UploadStatus;
  /** 0–100 while uploading. */
  progress?: number;
  /** Why it failed, shown under the name. */
  error?: string;
  /** Remote URL, from `upload`'s return value or your own list. Picture mode previews picked images locally. */
  url?: string;
  /** The original File, when it was picked in this session. */
  file?: File;
  /** Where it was in the picked folder, e.g. "photos/2026/cat.jpg" (with `directory`). */
  path?: string;
}

export interface UploadContext {
  /** Report progress, 0–100. */
  onProgress: (percent: number) => void;
  /** Aborted when the file is removed while uploading. */
  signal: AbortSignal;
}

/** Inner parts of Upload that `classNames` can style. */
export type UploadSlot = "base" | "trigger" | "list" | "item";

export interface UploadProps {
  /** Controlled list of files. */
  fileList?: UploadFile[];
  defaultFileList?: UploadFile[];
  onChange?: (files: UploadFile[]) => void;
  /**
   * Upload one file. Resolve when done (optionally with its URL), throw to fail
   * (the error's message is shown). Without it, picked files are just listed.
   */
  upload?: (file: File, ctx: UploadContext) => Promise<string | void>;
  /** File types, as for `<input accept>`: ".pdf,image/*". */
  accept?: string;
  multiple?: boolean;
  /**
   * Pick or drop a whole folder; its files are listed with their `path`. Files
   * that `accept` doesn't allow are left out without a message.
   */
  directory?: boolean;
  /** Take files and screenshots pasted anywhere on the page (Ctrl+V or ⌘V). */
  pastable?: boolean;
  /** Open the camera on phones: `environment` the back one, `user` the front one. */
  capture?: boolean | "user" | "environment";
  /** Largest file size in bytes. */
  maxSize?: number;
  /** Most files in the list. With 1, a new file replaces the old one. */
  maxCount?: number;
  /** Your own check; return a message to reject the file. */
  validate?: (file: File) => string | null | undefined;
  /** A large drop area, or a compact button. */
  variant?: "dropzone" | "button";
  /** Main text of the drop area or button. */
  label?: React.ReactNode;
  /** Hint under the label, e.g. "PNG or JPG, up to 5 MB". */
  description?: React.ReactNode;
  /** `picture` shows thumbnails for images. */
  listType?: "text" | "picture";
  /** Hide the file list (e.g. when you render your own). */
  hideList?: boolean;
  disabled?: boolean;
  /** Name for form submission (the hidden file input). */
  name?: string;
  className?: string;
  /** Extra classes for inner parts (`className` styles the outer element). */
  classNames?: Partial<Record<UploadSlot, string>>;
  styles?: Partial<Record<UploadSlot, React.CSSProperties>>;
}

let seq = 0;
const newId = () => `sb-up-${Date.now().toString(36)}-${++seq}`;

/** "1.2 MB" */
export const formatBytes = (n: number) => {
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB"];
  let v = n / 1024;
  let u = 0;
  while (v >= 1024 && u < units.length - 1) {
    v /= 1024;
    u++;
  }
  return `${v < 10 ? v.toFixed(1) : Math.round(v)} ${units[u]}`;
};

const matchesAccept = (file: File, accept?: string) => {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .some((t) =>
      t.startsWith(".")
        ? name.endsWith(t)
        : t.endsWith("/*")
          ? type.startsWith(t.slice(0, -1))
          : type === t,
    );
};

/** A picked or dropped file, with its place in the folder. */
type Picked = { file: File; path?: string };

const pathOf = (file: File): Picked => ({ file, path: file.webkitRelativePath || undefined });

/** Every file in a dropped file or folder. One that can't be read is skipped. */
const readEntry = async (entry: FileSystemEntry): Promise<Picked[]> => {
  try {
    if (entry.isFile) {
      const file = await new Promise<File>((done, fail) =>
        (entry as FileSystemFileEntry).file(done, fail),
      );
      const path = entry.fullPath.replace(/^\//, "");
      return [{ file, path: path.includes("/") ? path : undefined }];
    }
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    const found: Picked[] = [];
    // a reader hands over at most 100 entries at a time
    for (;;) {
      const some = await new Promise<FileSystemEntry[]>((done, fail) =>
        reader.readEntries(done, fail),
      );
      if (!some.length) return found;
      for (const child of some) found.push(...(await readEntry(child)));
    }
  } catch {
    return [];
  }
};

const Svg = ({ d, size = 16 }: { d: string; size?: number }) => (
  <svg viewBox="0 0 16 16" width={size} height={size} fill="none" aria-hidden>
    <path
      d={d}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const icon = {
  upload:
    "M8 10.5V2.5M5 5.5l3-3 3 3M2.5 10.5v1.5A1.5 1.5 0 0 0 4 13.5h8a1.5 1.5 0 0 0 1.5-1.5v-1.5",
  file: "M9 1.75H4.5A1.25 1.25 0 0 0 3.25 3v10a1.25 1.25 0 0 0 1.25 1.25h7A1.25 1.25 0 0 0 12.75 13V5.5L9 1.75ZM9 1.75V5.5h3.75",
  remove: "M4.5 4.5l7 7m0-7l-7 7",
  retry: "M2.75 8a5.25 5.25 0 1 0 1.5-3.7M2.75 2.5v2.25H5",
  done: "M3.5 8.5l3 3 6-7",
};

/** Pick or drop files, check them, and upload them with progress. */
const Upload = forwardRef<HTMLDivElement, UploadProps>(function Upload(
  {
    fileList,
    defaultFileList = [],
    onChange,
    upload,
    accept,
    multiple = false,
    directory: isDirectory = false,
    pastable: isPastable = false,
    capture,
    maxSize,
    maxCount,
    validate,
    variant = "dropzone",
    label,
    description,
    listType = "text",
    hideList = false,
    disabled: isDisabled = false,
    name,
    className,
    classNames,
    styles,
  },
  ref,
) {
  useWords();
  const [files, setFiles] = useControllable(fileList, defaultFileList, onChange);
  // the newest list, also written by handlers between renders (async uploads patch it)
  const latest = useRef(files);
  useLayoutEffect(() => {
    latest.current = files;
  }, [files]);
  const inputRef = useRef<HTMLInputElement>(null);
  const controllers = useRef(new Map<string, AbortController>());
  const [broken, setBroken] = useState<ReadonlySet<string>>(() => new Set());
  const [dragging, setDragging] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const hintId = useId();

  // stop uploads and free previews when unmounted
  useEffect(() => {
    const ctrls = controllers.current;
    const list = latest;
    return () => {
      ctrls.forEach((c) => c.abort());
      list.current.forEach((f) => f.file && freePreview(f.file));
    };
  }, []);

  const patch = (id: string, change: Partial<UploadFile>) => {
    const list = latest.current;
    if (!list.some((f) => f.id === id)) return; // removed meanwhile
    const next = list.map((f) => (f.id === id ? { ...f, ...change } : f));
    latest.current = next;
    setFiles(next);
  };

  const run = (item: UploadFile) => {
    if (!upload || !item.file) return;
    const ctrl = new AbortController();
    controllers.current.set(item.id, ctrl);
    upload(item.file, {
      signal: ctrl.signal,
      onProgress: (p) => patch(item.id, { progress: Math.max(0, Math.min(100, p)) }),
    })
      .then((url) => {
        if (ctrl.signal.aborted) return;
        patch(item.id, { status: "done", progress: 100, ...(url ? { url } : {}) });
        setAnnouncement(t("{1} uploaded", item.name));
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        const error = err instanceof Error && err.message ? err.message : t("Upload failed");
        patch(item.id, { status: "error", error });
        setAnnouncement(t("{1} failed to upload: {2}", item.name, error));
      })
      .finally(() => controllers.current.delete(item.id));
  };

  const reason = (file: File): string | undefined => {
    if (!matchesAccept(file, accept)) return t("This file type isn't allowed");
    if (maxSize !== undefined && file.size > maxSize)
      return t("Larger than {1}", formatBytes(maxSize));
    return validate?.(file) ?? undefined;
  };

  const remove = (id: string, silent = false) => {
    controllers.current.get(id)?.abort();
    controllers.current.delete(id);
    const gone = latest.current.find((f) => f.id === id);
    if (gone?.file) freePreview(gone.file);
    const next = latest.current.filter((f) => f.id !== id);
    latest.current = next;
    if (!silent) {
      setFiles(next);
      if (gone) setAnnouncement(`${gone.name} removed`);
    }
  };

  const add = (all: Picked[]) => {
    const picked = isDirectory ? all.filter((p) => matchesAccept(p.file, accept)) : all;
    if (isDisabled || picked.length === 0) return;
    const chosen = multiple || isDirectory ? picked : picked.slice(0, 1);
    let list = latest.current;
    if (maxCount === 1) {
      list.forEach((f) => remove(f.id, true));
      list = [];
    }
    // only accepted files take up room; rejected ones stay listed with their reason
    let room =
      maxCount === undefined
        ? Infinity
        : maxCount - list.filter((f) => f.status !== "error").length;
    const items: UploadFile[] = chosen.map(({ file, path }) => {
      const why = reason(file) ?? (room <= 0 ? t("Only {1} files allowed", maxCount!) : undefined);
      if (!why) room--;
      return {
        id: newId(),
        name: file.name,
        size: file.size,
        type: file.type,
        file,
        ...(path ? { path } : {}),
        status: why ? "error" : upload ? "uploading" : "done",
        progress: why || !upload ? undefined : 0,
        error: why,
      };
    });
    const next = [...list, ...items];
    latest.current = next;
    setFiles(next);
    const rejected = items.filter((f) => f.status === "error");
    if (rejected.length) setAnnouncement(rejected.map((f) => `${f.name}: ${f.error}`).join(". "));
    items.filter((f) => f.status === "uploading").forEach(run);
  };

  // a folder takes a moment to read: add its files with the props of that moment
  const addLatest = useRef(add);
  useLayoutEffect(() => {
    addLatest.current = add;
  });

  const retry = (f: UploadFile) => {
    patch(f.id, { status: "uploading", progress: 0, error: undefined });
    run({ ...f, status: "uploading" });
  };

  // Pasted files: a paste inside this Upload is its own; one elsewhere on the
  // page goes to the first Upload that takes it.
  const paste = (e: ClipboardEvent | React.ClipboardEvent) => {
    const data = e.clipboardData;
    if (!isPastable || isDisabled || e.defaultPrevented || !data?.files.length) return;
    const into =
      e.target instanceof Element && e.target.closest("input, textarea, [contenteditable]");
    // cells copied from a spreadsheet carry a picture too: a field wants their text
    if (into && data.types.includes("text/plain")) return;
    e.preventDefault();
    add(Array.from(data.files, pathOf));
  };
  const onPaste = useRef(paste);
  useLayoutEffect(() => {
    onPaste.current = paste;
  });
  useEffect(() => {
    if (!isPastable) return;
    const listen = (e: ClipboardEvent) => onPaste.current(e);
    document.addEventListener("paste", listen);
    return () => document.removeEventListener("paste", listen);
  }, [isPastable]);

  const browse = () => {
    if (!isDisabled) inputRef.current?.click();
  };

  const dropHandlers = {
    onDragEnter: (e: React.DragEvent) => {
      e.preventDefault();
      if (!isDisabled) setDragging(true);
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = isDisabled ? "none" : "copy";
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      if (isDisabled) return;
      const entries = isDirectory
        ? Array.from(e.dataTransfer.items ?? [], (item) => item.webkitGetAsEntry?.()).filter(
            (entry) => entry != null,
          )
        : [];
      if (entries.length)
        void Promise.all(entries.map(readEntry)).then((found) => addLatest.current(found.flat()));
      else add(Array.from(e.dataTransfer.files, pathOf));
    },
  };

  const hint = description && (
    <span id={hintId} className="text-tiny text-default-500">
      {description}
    </span>
  );

  return (
    <div
      ref={ref}
      className={merge("sb flex w-full flex-col gap-3", className, classNames?.base)}
      style={styles?.base}
      onPaste={isPastable ? paste : undefined}
    >
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        multiple={multiple || isDirectory}
        capture={capture}
        {...(isDirectory ? { webkitdirectory: "" } : {})}
        disabled={isDisabled}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        onChange={(e) => {
          add(Array.from(e.target.files ?? [], pathOf));
          e.target.value = ""; // pick the same file again after removing it
        }}
      />
      {variant === "dropzone" ? (
        <div {...dropHandlers} className="contents">
          <button
            type="button"
            onClick={browse}
            disabled={isDisabled}
            aria-describedby={description ? hintId : undefined}
            className={merge(
              cx(
                "sb sb-press group flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center [--sb-press:0.99]",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                dragging
                  ? "scale-[1.015] border-primary bg-primary-50"
                  : "border-default-300 hover:border-default-400 hover:bg-default-50",
                isDisabled && "cursor-not-allowed opacity-50",
              ),
              classNames?.trigger,
            )}
            style={styles?.trigger}
          >
            <span
              className={cx(
                "flex size-10 items-center justify-center rounded-full transition-[translate,scale,background-color,color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                // the arrow lifts toward the drop area under the pointer and while a file is held over it
                dragging
                  ? "-translate-y-1 scale-110 bg-primary-100 text-primary-700"
                  : "bg-default-100 text-default-600 [@media(hover:hover)]:group-hover:-translate-y-0.5",
              )}
            >
              <Svg d={icon.upload} size={20} />
            </span>
            <span className="text-small font-medium text-foreground">
              {label ?? (
                <>
                  {dragging
                    ? t("Drop to upload")
                    : isDirectory
                      ? t("Drop a folder here or ")
                      : t("Drop files here or ")}
                  {!dragging && (
                    <span className="text-primary-600 underline underline-offset-4">
                      {t("browse")}
                    </span>
                  )}
                </>
              )}
            </span>
            {hint}
          </button>
        </div>
      ) : (
        <div {...dropHandlers} className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={browse}
            disabled={isDisabled}
            aria-describedby={description ? hintId : undefined}
            className={merge(
              cx(
                "sb sb-press inline-flex h-9 items-center gap-2 rounded-lg border-2 border-default-200 px-3 text-small font-medium text-foreground hover:bg-default-100",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                dragging && "border-primary bg-primary-50",
                isDisabled && "cursor-not-allowed opacity-50",
              ),
              classNames?.trigger,
            )}
            style={styles?.trigger}
          >
            <Svg d={icon.upload} />
            {label ?? (isDirectory ? t("Choose folder") : t("Choose file"))}
          </button>
          {hint}
        </div>
      )}

      {!hideList && files.length > 0 && (
        <ul
          className={merge("m-0 flex list-none flex-col gap-2 p-0", classNames?.list)}
          style={styles?.list}
        >
          {files.map((f) => {
            const failed = f.status === "error";
            const src = listType === "picture" && !broken.has(f.id) ? thumb(f) : undefined;
            return (
              <li
                key={f.id}
                className={merge(
                  cx(
                    "flex items-center gap-3 rounded-lg border px-3 py-2 text-small",
                    failed ? "border-danger-200 bg-danger-50" : "border-default-200 bg-content1",
                    f.file && "sb-rise-in", // picked just now
                  ),
                  classNames?.item,
                )}
                style={styles?.item}
              >
                {src ? (
                  <img
                    src={src}
                    alt=""
                    onError={() => setBroken((b) => new Set(b).add(f.id))}
                    className="size-14 shrink-0 rounded-md border border-default-200 object-cover"
                  />
                ) : (
                  <span
                    className={cx(
                      "flex shrink-0 items-center justify-center rounded-md",
                      listType === "picture" ? "size-14 bg-default-100" : "",
                      failed ? "text-danger-600" : "text-default-500",
                    )}
                  >
                    <Svg d={icon.file} size={listType === "picture" ? 20 : 16} />
                  </span>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-baseline gap-2">
                    <span
                      className={cx(
                        "truncate font-medium",
                        failed ? "text-danger-700" : "text-foreground",
                      )}
                    >
                      {f.url && f.status === "done" && !f.url.startsWith("blob:") ? (
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline-offset-4 hover:underline"
                        >
                          {f.name}
                        </a>
                      ) : (
                        f.name
                      )}
                    </span>
                    <span className="shrink-0 text-tiny tabular-nums text-default-500">
                      {formatBytes(f.size)}
                    </span>
                  </div>
                  {f.path?.includes("/") && (
                    <span className="truncate text-tiny text-default-500">
                      {f.path.slice(0, f.path.lastIndexOf("/"))}
                    </span>
                  )}
                  {f.status === "uploading" && (
                    <div
                      role="progressbar"
                      aria-label={t("Uploading {1}", f.name)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(f.progress ?? 0)}
                      className="h-1 overflow-hidden rounded-full bg-default-200"
                    >
                      <div
                        className="h-full rounded-full bg-primary transition-[width] duration-200"
                        style={{ width: `${f.progress ?? 0}%` }}
                      />
                    </div>
                  )}
                  {failed && f.error && (
                    <span className="text-tiny text-danger-700">{f.error}</span>
                  )}
                </div>
                {f.status === "done" && (
                  <span className="shrink-0 text-success-600" aria-label={t("Uploaded")} role="img">
                    <Svg d={icon.done} />
                  </span>
                )}
                {failed && upload && f.file && !reason(f.file) && (
                  <button
                    type="button"
                    aria-label={t("Retry {1}", f.name)}
                    onClick={() => retry(f)}
                    className="sb sb-touch [--sb-touch:36px] inline-flex size-7 shrink-0 items-center justify-center rounded-md text-danger-700 transition-colors hover:bg-danger-100 focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    <Svg d={icon.retry} />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={t("Remove {1}", f.name)}
                  disabled={isDisabled}
                  onClick={() => remove(f.id)}
                  className="sb sb-touch [--sb-touch:36px] inline-flex size-7 shrink-0 items-center justify-center rounded-md text-default-500 transition-colors hover:bg-default-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus disabled:opacity-50"
                >
                  <Svg d={icon.remove} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
});

Upload.displayName = "Upload";

export default Upload;
