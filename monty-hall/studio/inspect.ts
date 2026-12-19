import {
  portrait,
  inspectLayout,
  type Box,
  type Item,
} from "../src/motion/douyin";

// Resolve the actual glyph, group and path bounds after SVG transforms. Work in master pixels.
export function inspectFrame(root: ParentNode) {
  const svg = root.querySelector<SVGSVGElement>("svg[data-portrait]");
  const base = svg?.getScreenCTM();
  if (!svg || !base || !base.a || !base.d) throw Error("画布尚未就绪");
  const inverse = base.inverse(),
    unit = portrait.width / svg.viewBox.baseVal.width;
  function bounds(el: SVGGraphicsElement): Box {
    const { x, y, width, height } = el.getBBox();
    const m = inverse.multiply(el.getScreenCTM()!);
    const corners = [
      [x, y],
      [x + width, y],
      [x, y + height],
      [x + width, y + height],
    ].map(([a, b]) => new DOMPoint(a, b).matrixTransform(m));
    const u = corners.map((p) => p.x * unit),
      v = corners.map((p) => p.y * unit);
    return {
      x: Math.min(...u),
      y: Math.min(...v),
      width: Math.max(...u) - Math.min(...u),
      height: Math.max(...v) - Math.min(...v),
    };
  }
  const items: Item[] = [];
  for (const el of svg.querySelectorAll<SVGGraphicsElement>(
    "text:not(:has(tspan)),tspan,[data-safe]",
  )) {
    let visible = true;
    for (let p: Element | null = el; p && p !== svg; p = p.parentElement) {
      if (
        p.hasAttribute("opacity") &&
        Number(p.getAttribute("opacity")) <= 0.001
      )
        visible = false;
    }
    if (!visible) continue;
    const label = el.matches("text,tspan");
    const text = el.closest("text");
    const container = el
      .closest("[data-container]")
      ?.querySelector<SVGGraphicsElement>(":scope > rect");
    const scene = el.closest("[data-scene]")?.getAttribute("data-scene") ?? "";
    const name = el.dataset.safe || el.textContent || "元素";
    const limit = text?.dataset.lines;
    const box = bounds(el);
    if (label && box.width === 0) continue;
    items.push({
      name,
      box,
      container: label && container ? bounds(container) : undefined,
      collision: label ? "文字-" + scene : el.dataset.collision,
      lines: text?.querySelectorAll("tspan").length || 1,
      maxLines: limit ? Number(limit) : undefined,
    });
  }
  return [...new Set(inspectLayout(items))];
}
