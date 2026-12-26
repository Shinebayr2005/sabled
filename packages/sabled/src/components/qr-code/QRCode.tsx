import "../../styles/base.css";
import "./styles.css";
import React, { forwardRef, useMemo } from "react";
import { merge } from "../../utils/cx";
import { encodeQr, type QrLevel } from "./qr";

export interface QRCodeProps extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  /** Text or URL to encode. */
  value: string;
  /** Pixel size. Default 160. */
  size?: number;
  /** Error correction: L 7%, M 15%, Q 25%, H 30%. Default M (H when there is an icon). */
  level?: QrLevel;
  /** Quiet-zone width in modules. Default 2. */
  margin?: number;
  /** Module colour. Default currentColor. */
  color?: string;
  /** Background. Default white, so phones can read it in dark mode too. */
  bgColor?: string;
  /** An image URL drawn in the middle (a logo). */
  icon?: string;
  /** Icon size as a fraction of the code. Default 0.22. */
  iconSize?: number;
  /** Shown to screen readers. Default the encoded value. */
  "aria-label"?: string;
}

/** Long text gets the strongest correction it still fits with; past 2,953 bytes there is no code. */
const encode = (value: string, level: QrLevel): boolean[][] => {
  for (const l of ["H", "Q", "M", "L"].slice("HQML".indexOf(level)) as QrLevel[]) {
    try {
      return encodeQr(value, l);
    } catch {
      // too long for this level
    }
  }
  console.warn("QRCode: the text is too long for a QR code");
  return [];
};

/** A QR code drawn as one SVG path. No dependencies. */
const QRCode = forwardRef<SVGSVGElement, QRCodeProps>(
  (
    {
      value,
      size = 160,
      level,
      margin = 2,
      color = "#000",
      bgColor = "#fff",
      icon,
      iconSize = 0.22,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const lvl = level ?? (icon ? "H" : "M");
    const { d, n } = useMemo(() => {
      const m = encode(value, lvl);
      let path = "";
      m.forEach((row, y) =>
        row.forEach((on, x) => {
          if (on) path += `M${x + margin} ${y + margin}h1v1h-1z`;
        }),
      );
      return { d: path, n: m.length + margin * 2 };
    }, [value, lvl, margin]);
    const ic = n * iconSize;
    return (
      <svg
        ref={ref}
        role="img"
        aria-label={ariaLabel ?? value}
        viewBox={`0 0 ${n} ${n}`}
        width={size}
        height={size}
        shapeRendering="crispEdges"
        className={merge("sb block rounded-md", className)}
        {...props}
      >
        <rect width={n} height={n} fill={bgColor} />
        <path d={d} fill={color} />
        {icon && (
          <>
            <rect
              x={(n - ic) / 2 - 0.5}
              y={(n - ic) / 2 - 0.5}
              width={ic + 1}
              height={ic + 1}
              rx={1}
              fill={bgColor}
            />
            <image href={icon} x={(n - ic) / 2} y={(n - ic) / 2} width={ic} height={ic} />
          </>
        )}
      </svg>
    );
  },
);
QRCode.displayName = "QRCode";
export default QRCode;
