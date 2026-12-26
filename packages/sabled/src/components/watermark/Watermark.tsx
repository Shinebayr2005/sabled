import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useEffect, useState } from "react";
import { merge } from "../../utils/cx";

export interface WatermarkProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "content" | "color"
> {
  classNames?: Partial<Record<"base" | "overlay", string>>;
  styles?: Partial<Record<"base" | "overlay", React.CSSProperties>>;

  /** Text, or several lines. */
  content?: string | string[];
  /** An image URL instead of text (use a 2x image for sharpness). */
  image?: string;
  /** Degrees. Default -22. */
  rotate?: number;
  /** Gap between marks [x, y] in px. Default [100, 100]. */
  gap?: [number, number];
  /** Size of one mark [w, h]. Default fits the text, or 120×64 for images. */
  size?: [number, number];
  fontSize?: number;
  /** CSS colour. Default a faint grey that works on light and dark. */
  color?: string;
  /** 0-1. Default 1 (the colour already carries the transparency). */
  opacity?: number;
  zIndex?: number;
  children?: React.ReactNode;
}

/**
 * Repeats faint text or a logo over its content (drafts, confidential
 * screens). Drawn on a canvas into a background image; the overlay ignores
 * the pointer and is hidden from screen readers.
 */
const Watermark = forwardRef<HTMLDivElement, WatermarkProps>(
  (
    {
      classNames,
      styles,
      content = "",
      image,
      rotate = -22,
      gap = [100, 100],
      size,
      fontSize = 14,
      color = "rgba(128,128,128,.18)",
      opacity = 1,
      zIndex = 9,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const [tile, setTile] = useState<{ url: string; w: number; h: number }>();
    const lines = Array.isArray(content) ? content : [content];
    const key = JSON.stringify([lines, image, rotate, gap, size, fontSize, color]);
    useEffect(() => {
      const ratio = window.devicePixelRatio || 1;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const font = `${fontSize}px system-ui, sans-serif`;
      ctx.font = font;
      const textW = Math.max(...lines.map((l) => ctx.measureText(l).width), 1);
      const [w, h] =
        size ?? (image ? [120, 64] : [Math.ceil(textW), Math.ceil(fontSize * 1.4 * lines.length)]);
      const cw = w + gap[0];
      const ch = h + gap[1];
      canvas.width = cw * ratio;
      canvas.height = ch * ratio;
      ctx.scale(ratio, ratio);
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate((rotate * Math.PI) / 180);
      const draw = () => setTile({ url: canvas.toDataURL(), w: cw, h: ch });
      if (image) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
          draw();
        };
        img.src = image;
      } else {
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fontSize * 1.4));
        draw();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);
    return (
      <div
        ref={ref}
        className={merge("sb relative", className, classNames?.base)}
        {...props}
        style={styles?.base ? { ...props.style, ...styles?.base } : props.style}
      >
        {children}
        {tile && (
          <div
            aria-hidden
            className={merge("pointer-events-none absolute inset-0 bg-repeat", classNames?.overlay)}
            style={{
              zIndex,
              opacity,
              backgroundImage: `url(${tile.url})`,
              backgroundSize: `${tile.w}px ${tile.h}px`,
              ...styles?.overlay,
            }}
          />
        )}
      </div>
    );
  },
);
Watermark.displayName = "Watermark";
export default Watermark;
