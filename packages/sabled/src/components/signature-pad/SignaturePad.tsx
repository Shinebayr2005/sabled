import "../../styles/base.css";
import "./styles.css";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { cx, merge } from "../../utils/cx";
import { t, useWords } from "../../utils/locale";

type Point = [number, number];

export interface SignaturePadHandle {
  clear: () => void;
  undo: () => void;
  isEmpty: () => boolean;
  /** PNG (default) or another image type, with a transparent background unless `background` is set. */
  toDataURL: (type?: string, quality?: number) => string;
}

export interface SignaturePadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  classNames?: Partial<
    Record<
      | "base"
      | "frame"
      | "canvas"
      | "placeholder"
      | "text"
      | "label"
      | "caption"
      | "input"
      | "actions"
      | "action",
      string
    >
  >;
  styles?: Partial<
    Record<
      | "base"
      | "frame"
      | "canvas"
      | "placeholder"
      | "text"
      | "label"
      | "caption"
      | "input"
      | "actions"
      | "action",
      React.CSSProperties
    >
  >;

  /** Called after each stroke, clear or undo, with the image (or null when empty). */
  onChange?: (dataUrl: string | null) => void;
  /** Px. Default 180. */
  height?: number;
  /** Pen width in px. Default 2.5. */
  lineWidth?: number;
  /** CSS colour. Default the text colour. */
  penColor?: string;
  /** Fill colour baked into the exported image. Default transparent. */
  background?: string;
  /** Faint hint on the empty pad. Default "Sign here". */
  placeholder?: string;
  /** Show Clear / Undo / Type buttons. Default true. */
  showControls?: boolean;
  /** Offer typing the name instead of drawing (keyboard users, no pointer). Default true. */
  allowTyping?: boolean;
  disabled?: boolean;
  /** Name of the pad. Default "Signature". */
  label?: string;
}

/**
 * A signature box: draw with a mouse, pen or finger, undo and clear, export
 * as an image. Keyboard users can type their name instead; it is drawn in a
 * handwriting font.
 */
const SignaturePad = forwardRef<SignaturePadHandle, SignaturePadProps>(
  (
    {
      classNames,
      styles,
      onChange,
      height = 180,
      lineWidth = 2.5,
      penColor,
      background,
      placeholder = t("Sign here"),
      showControls = true,
      allowTyping = true,
      disabled = false,
      label = t("Signature"),
      className,
      ...props
    },
    ref,
  ) => {
    useWords();
    const id = useId();
    const canvas = useRef<HTMLCanvasElement>(null);
    const strokes = useRef<Point[][]>([]);
    const typed = useRef("");
    const [empty, setEmpty] = useState(true);
    const [typing, setTyping] = useState(false);
    const [text, setText] = useState("");

    const color = () =>
      penColor ?? (canvas.current ? getComputedStyle(canvas.current).color : "#000");

    const redraw = useCallback(() => {
      const c = canvas.current;
      const ctx = c?.getContext("2d");
      if (!c || !ctx) return;
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      if (background) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.strokeStyle = ctx.fillStyle = color();
      ctx.lineWidth = lineWidth;
      ctx.lineCap = ctx.lineJoin = "round";
      if (typed.current) {
        const w = c.width / dpr;
        ctx.font = `italic ${Math.min(44, height / 3)}px "Segoe Script", "Brush Script MT", "Snell Roundhand", cursive`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(typed.current, w / 2, height / 2, w - 24);
        return;
      }
      for (const s of strokes.current) {
        ctx.beginPath();
        if (s.length === 1) {
          ctx.arc(s[0][0], s[0][1], lineWidth / 2, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.moveTo(s[0][0], s[0][1]);
        // smooth with midpoints
        for (let i = 1; i < s.length - 1; i++) {
          const mx = (s[i][0] + s[i + 1][0]) / 2;
          const my = (s[i][1] + s[i + 1][1]) / 2;
          ctx.quadraticCurveTo(s[i][0], s[i][1], mx, my);
        }
        const l = s[s.length - 1];
        ctx.lineTo(l[0], l[1]);
        ctx.stroke();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [background, lineWidth, penColor, height]);

    // size the bitmap to the box (and the screen's pixel density)
    useEffect(() => {
      const c = canvas.current;
      if (!c) return;
      const fit = () => {
        const dpr = window.devicePixelRatio || 1;
        c.width = Math.round(c.clientWidth * dpr);
        c.height = Math.round(height * dpr);
        redraw();
      };
      fit();
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(fit);
      ro.observe(c);
      return () => ro.disconnect();
    }, [height, redraw]);

    const exportUrl = () => canvas.current?.toDataURL() ?? null;
    const changed = () => {
      const isEmpty = !strokes.current.length && !typed.current;
      setEmpty(isEmpty);
      onChange?.(isEmpty ? null : exportUrl());
    };
    const clear = () => {
      strokes.current = [];
      typed.current = "";
      setText("");
      redraw();
      changed();
    };

    useImperativeHandle(
      ref,
      () => ({
        clear,
        undo: () => {
          if (typed.current) typed.current = "";
          else strokes.current.pop();
          redraw();
          changed();
        },
        isEmpty: () => !strokes.current.length && !typed.current,
        toDataURL: (type, quality) => canvas.current?.toDataURL(type, quality) ?? "",
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [redraw],
    );

    const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (disabled || e.button !== 0) return;
      e.preventDefault();
      const c = e.currentTarget;
      c.setPointerCapture?.(e.pointerId);
      const r = c.getBoundingClientRect();
      const at = (ev: { clientX: number; clientY: number }): Point => [
        ev.clientX - r.left,
        ev.clientY - r.top,
      ];
      typed.current = "";
      const stroke: Point[] = [at(e)];
      strokes.current.push(stroke);
      redraw();
      const move = (ev: PointerEvent) => {
        const events = ev.getCoalescedEvents?.() ?? [ev];
        for (const ce of events) stroke.push(at(ce));
        redraw();
      };
      const up = () => {
        c.removeEventListener("pointermove", move);
        c.removeEventListener("pointerup", up);
        c.removeEventListener("pointercancel", up);
        changed();
      };
      c.addEventListener("pointermove", move);
      c.addEventListener("pointerup", up);
      c.addEventListener("pointercancel", up);
    };

    const btn =
      "sb-press rounded-md px-2 py-1 text-xs font-medium text-default-700 hover:bg-default-100 focus-visible:outline-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50";
    return (
      <div
        className={merge("sb flex flex-col gap-2", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        <div
          className={merge(
            "relative overflow-hidden rounded-xl border border-default-300 bg-content1 text-foreground",
            classNames?.frame,
          )}
          style={styles?.frame}
        >
          <canvas
            ref={canvas}
            role="img"
            aria-label={`${label}, ${empty ? t("empty") : t("signed")}`}
            onPointerDown={down}
            className={merge(
              cx("block w-full touch-none", disabled ? "cursor-not-allowed" : "cursor-crosshair"),
              classNames?.canvas,
            )}
            style={{ height, ...styles?.canvas }}
          />
          {empty && (
            <span
              aria-hidden
              className={merge(
                "pointer-events-none absolute inset-x-6 bottom-6 flex items-end gap-2 border-b border-dashed border-default-300 pb-1 text-sm text-default-500",
                classNames?.placeholder,
              )}
              style={styles?.placeholder}
            >
              <span className={merge("text-base", classNames?.text)} style={styles?.text}>
                ×
              </span>
              {placeholder}
            </span>
          )}
        </div>
        {typing && (
          <label
            className={merge("flex flex-col gap-1 text-sm", classNames?.label)}
            style={styles?.label}
          >
            <span
              className={merge("text-default-700", classNames?.caption)}
              style={styles?.caption}
            >
              {t("Type your full name")}
            </span>
            <input
              id={`${id}-typed`}
              value={text}
              disabled={disabled}
              onChange={(e) => {
                setText(e.target.value);
                strokes.current = [];
                typed.current = e.target.value;
                redraw();
                changed();
              }}
              className={merge(
                "sb h-9 rounded-lg border border-default-300 bg-transparent px-3 text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30",
                classNames?.input,
              )}
              style={styles?.input}
            />
          </label>
        )}
        {showControls && (
          <div
            className={merge("flex items-center justify-end gap-1", classNames?.actions)}
            style={styles?.actions}
          >
            {allowTyping && (
              <button
                type="button"
                className={merge(cx(btn, "me-auto"), classNames?.action)}
                style={styles?.action}
                disabled={disabled}
                aria-expanded={typing}
                onClick={() => setTyping((t) => !t)}
              >
                {typing ? t("Draw instead") : t("Type instead")}
              </button>
            )}
            <button
              type="button"
              className={merge(cx(btn), classNames?.action)}
              style={styles?.action}
              disabled={disabled || empty}
              onClick={() => {
                if (typed.current) {
                  typed.current = "";
                  setText("");
                } else strokes.current.pop();
                redraw();
                changed();
              }}
            >
              {t("Undo")}
            </button>
            <button
              type="button"
              className={merge(cx(btn), classNames?.action)}
              style={styles?.action}
              disabled={disabled || empty}
              onClick={clear}
            >
              {t("Clear")}
            </button>
          </div>
        )}
      </div>
    );
  },
);
SignaturePad.displayName = "SignaturePad";
export default SignaturePad;
