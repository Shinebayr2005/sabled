import "../../styles/base.css";
import "./styles.css";
import React, {
  createContext,
  forwardRef,
  useContext,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx, merge } from "../../utils/cx";
import { Lightbox, type LightboxImage } from "./Lightbox";
import { t, useWords } from "../../utils/locale";

export interface ImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "placeholder"> {
  classNames?: Partial<Record<"fallback" | "image" | "base" | "overlay" | "trigger", string>>;
  styles?: Partial<
    Record<"fallback" | "image" | "base" | "overlay" | "trigger", React.CSSProperties>
  >;

  src: string;
  /** Required: describe the image, or "" if it is decorative. */
  alt: string;
  /** Shown if the image fails to load: a URL or any node. */
  fallback?: string | React.ReactNode;
  /** Click to open a full-screen viewer (or the surrounding ImageGroup). */
  preview?: boolean;
  /** Larger image for the viewer. Default `src`. */
  previewSrc?: string;
  /** Caption in the viewer. */
  caption?: React.ReactNode;
  /** Shimmer while loading. Default true. */
  placeholder?: boolean;
  radius?: "none" | "sm" | "md" | "lg" | "xl" | "full";
  /** object-fit. Default "cover". */
  fit?: "cover" | "contain" | "fill" | "none" | "scale-down";
  /** Classes for the wrapper (`className` styles the img). */
  wrapperClassName?: string;
}

const radii = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
};
const fits = {
  cover: "object-cover",
  contain: "object-contain",
  fill: "object-fill",
  none: "object-none",
  "scale-down": "object-scale-down",
};

interface GroupCtx {
  register: (id: string, img: LightboxImage) => void;
  open: (id: string) => void;
}
const Group = createContext<GroupCtx | null>(null);

/**
 * An image that loads lazily, shimmers while loading, falls back when it
 * fails, and can open a full-screen preview.
 */
const Image = forwardRef<HTMLImageElement, ImageProps>(
  (
    {
      classNames,
      styles,
      src,
      alt,
      fallback,
      preview = false,
      previewSrc,
      caption,
      placeholder = true,
      radius = "lg",
      fit = "cover",
      loading = "lazy",
      className,
      wrapperClassName,
      width,
      height,
      style,
      onLoad,
      onError,
      ...props
    },
    ref,
  ) => {
    useWords();
    const [state, setState] = useState<"loading" | "loaded" | "error">("loading");
    const [seen, setSeen] = useState(src);
    if (seen !== src) {
      setSeen(src);
      setState("loading");
    }
    const [open, setOpen] = useState(false);
    const group = useContext(Group);
    const id = useId();
    const entry = { src: previewSrc || src, alt, caption };
    group?.register(id, entry);
    const img = useRef<HTMLImageElement | null>(null);
    useImperativeHandle(ref, () => img.current as HTMLImageElement, []);
    // a cached image can finish before React attaches onLoad
    useLayoutEffect(() => {
      const el = img.current;
      if (el?.complete && el.naturalWidth) setState("loaded");
    }, [src]);
    const canPreview = preview && state !== "error";
    const failedNode =
      typeof fallback === "string"
        ? null
        : (fallback ?? (
            <span
              className={merge(
                "flex size-full items-center justify-center text-default-400",
                classNames?.fallback,
              )}
              style={styles?.fallback}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
                <path d="m3 3 18 18" />
              </svg>
            </span>
          ));
    const showSrc = state === "error" && typeof fallback === "string" ? fallback : src;
    const picture = (
      <img
        ref={img}
        src={showSrc}
        alt={alt}
        loading={loading}
        width={width}
        height={height}
        onLoad={(e) => {
          setState("loaded");
          onLoad?.(e);
        }}
        onError={(e) => {
          if (showSrc === src) setState("error");
          onError?.(e);
        }}
        className={merge(
          cx(
            "block size-full transition-opacity duration-300",
            fits[fit],
            state === "loading" && placeholder ? "opacity-0" : "opacity-100",
          ),
          className,
          classNames?.image,
        )}
        {...props}
        style={styles?.image}
      />
    );
    return (
      <span
        className={merge(
          cx(
            "sb relative inline-block max-w-full overflow-hidden bg-default-100 align-middle",
            radii[radius],
          ),
          wrapperClassName,
          classNames?.base,
        )}
        style={{ width, height, ...style, ...styles?.base }}
      >
        {state === "loading" && placeholder && (
          <span
            aria-hidden
            className={merge("absolute inset-0 animate-pulse bg-default-200", classNames?.overlay)}
            style={styles?.overlay}
          />
        )}
        {state === "error" && typeof fallback !== "string" ? (
          <span
            role="img"
            aria-label={alt}
            className={merge("flex size-full min-h-16 min-w-16", classNames?.fallback)}
            style={styles?.fallback}
          >
            {failedNode}
          </span>
        ) : canPreview ? (
          <button
            type="button"
            aria-label={alt ? t("Open {1}", alt) : t("Open image")}
            aria-haspopup="dialog"
            onClick={() => (group ? group.open(id) : setOpen(true))}
            className={merge(
              "block size-full cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
              classNames?.trigger,
            )}
            style={styles?.trigger}
          >
            {picture}
          </button>
        ) : (
          picture
        )}
        {preview && !group && <Lightbox images={[entry]} open={open} onOpenChange={setOpen} />}
      </span>
    );
  },
);
Image.displayName = "Image";

export interface ImageGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Wrap from the last image to the first in the viewer. Default true. */
  loop?: boolean;
}

/** Groups Images so the viewer moves between them. Wrap `<Image preview>` children. */
export const ImageGroup = forwardRef<HTMLDivElement, ImageGroupProps>(
  ({ children, loop = true, className, ...props }, ref) => {
    // registration happens during render: order follows the tree
    const reg = useRef(new Map<string, LightboxImage>());
    const [openAt, setOpenAt] = useState<number | null>(null);
    const [list, setList] = useState<LightboxImage[]>([]);
    const ctx: GroupCtx = {
      register: (id, img) => reg.current.set(id, img),
      open: (id) => {
        const ids = [...reg.current.keys()];
        setList([...reg.current.values()]);
        setOpenAt(Math.max(0, ids.indexOf(id)));
      },
    };
    return (
      <Group.Provider value={ctx}>
        <div ref={ref} className={cx("sb", className)} {...props}>
          {children}
        </div>
        <Lightbox
          images={list}
          open={openAt !== null}
          onOpenChange={(o) => !o && setOpenAt(null)}
          index={openAt ?? 0}
          onIndexChange={setOpenAt}
          loop={loop}
        />
      </Group.Provider>
    );
  },
);
ImageGroup.displayName = "ImageGroup";

export default Image;
