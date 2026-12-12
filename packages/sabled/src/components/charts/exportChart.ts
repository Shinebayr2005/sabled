/** Export a rendered plot, preserving its computed theme and visible range. */
export async function exportChart(
  container: Element,
  format: "svg" | "png" = "svg",
): Promise<Blob> {
  const source = container.querySelector(".sb-plot-body svg") ?? container.querySelector("svg");
  if (!source) throw Error("No chart SVG found");
  const svg = source.cloneNode(true) as SVGSVGElement;
  const { width, height } = source.getBoundingClientRect();
  if (!width || !height) throw Error("Chart is not visible");
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.removeAttribute("style");
  svg.removeAttribute("aria-hidden");
  const label = source.parentElement?.getAttribute("aria-label");
  if (label) svg.setAttribute("aria-label", label);
  const nodes = [source, ...source.querySelectorAll("*")];
  [svg, ...svg.querySelectorAll("*")].forEach((node, i) => {
    const style = getComputedStyle(nodes[i]);
    for (const prop of [
      "fill",
      "color",
      "stroke",
      "stop-color",
      "font-family",
      "font-size",
      "font-weight",
    ]) {
      const value = style.getPropertyValue(prop);
      if (value && !value.startsWith("url(")) node.setAttribute(prop, value);
    }
    node.removeAttribute("class");
  });
  const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
  if (format === "svg") return blob;
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * 2);
    canvas.height = Math.ceil(height * 2);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Canvas unavailable");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(Error("PNG export failed"))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
