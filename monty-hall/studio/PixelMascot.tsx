// PixelMascot — the chrome-side companion for the pixel edition.
// Miniature of the same orange pixel-invader silhouette used by the
// ClaudePixel mechanism: flat head, ear bumps, square eyes, three legs.
// Drawn with crisp rects; no image assets, so the standalone HTML
// stays self-contained.
const CORAL = "#e87857";
const EYE = "#241a38";
const blocks: Array<[number, number, number, number, string]> = [
  [3, 1, 6, 1, CORAL],
  [2, 2, 8, 2, CORAL],
  [1, 4, 1, 2, CORAL],
  [10, 4, 1, 2, CORAL],
  [2, 4, 8, 5, CORAL],
  [2, 9, 2, 3, CORAL],
  [5, 9, 2, 3, CORAL],
  [8, 9, 2, 3, CORAL],
  // square eyes, drawn last so they punch through the body
  [3, 5, 1, 2, EYE],
  [8, 5, 1, 2, EYE],
];

export function PixelMascot({ size = 34 }: { size?: number }) {
  return (
    <svg
      className="pixelMascot"
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      role="img"
      aria-label="Claude 像素机器人伙伴"
    >
      {blocks.map(([x, y, w, h, c], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={c} />
      ))}
    </svg>
  );
}
