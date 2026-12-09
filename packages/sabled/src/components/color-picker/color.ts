/** Colour maths for ColorPicker: hex ⇄ RGB ⇄ HSV. Internal. */
export interface HSVA {
  h: number; // 0-360
  s: number; // 0-1
  v: number; // 0-1
  a: number; // 0-1
}

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

export function parseHex(hex: string): { r: number; g: number; b: number; a: number } | null {
  let h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3,4}$/i.test(h)) h = [...h].map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return null;
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
}

export function rgbToHsv(r: number, g: number, b: number) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

export function hsvToRgb(h: number, s: number, v: number) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: Math.round(f(5) * 255), g: Math.round(f(3) * 255), b: Math.round(f(1) * 255) };
}

const hx = (n: number) =>
  Math.round(clamp(n, 0, 255))
    .toString(16)
    .padStart(2, "0");

export function toHex({ h, s, v, a }: HSVA, withAlpha: boolean) {
  const { r, g, b } = hsvToRgb(h, s, v);
  return `#${hx(r)}${hx(g)}${hx(b)}${withAlpha && a < 1 ? hx(a * 255) : ""}`;
}

export function fromHex(hex: string, fallbackHue = 0): HSVA | null {
  const c = parseHex(hex);
  if (!c) return null;
  const { h, s, v } = rgbToHsv(c.r, c.g, c.b);
  // greys have no hue: keep the previous one so the hue slider doesn't jump
  return { h: s === 0 ? fallbackHue : h, s, v, a: c.a };
}

export { clamp };
