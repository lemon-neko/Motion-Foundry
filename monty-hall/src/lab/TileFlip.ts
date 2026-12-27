import { tileTurn } from "../motion/kinetics";
type G = CanvasRenderingContext2D;
// Clip each rotating face to its own cell, avoiding seams in stationary regions.
export function tileFlip(g: G, a: G, b: G, t: number, columns: number) {
  const { width, height } = g.canvas;
  const rows = Math.max(2, Math.round((columns * height) / width));
  g.fillStyle = "#10121a";
  g.fillRect(0, 0, width, height);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const x = Math.round((i * width) / columns),
        y = Math.round((j * height) / rows),
        w = Math.round(((i + 1) * width) / columns) - x,
        h = Math.round(((j + 1) * height) / rows) - y;
      const face = tileTurn(t, i / (columns - 1), j / (rows - 1)),
        scale = Math.abs(face);
      if (scale < 0.001) continue;
      g.save();
      g.translate(x + w / 2, y + h / 2);
      g.transform(scale, (face < 0 ? -1 : 1) * 0.13 * (1 - scale), 0, 1, 0, 0);
      g.drawImage(
        face > 0 ? a.canvas : b.canvas,
        x,
        y,
        w,
        h,
        -w / 2,
        -h / 2,
        w,
        h,
      );
      g.fillStyle = "rgba(5,13,36," + 0.67 * (1 - scale) + ")";
      g.fillRect(-w / 2, -h / 2, w, h);
      g.restore();
    }
}
