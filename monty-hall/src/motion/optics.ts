import { clamp, glide, mix } from "./presets";

export const unit = (n: number) => {
  const a = Math.sin(n * 71.91 + 32.21) * 43758.545;
  return a - Math.floor(a);
};
type Point = [number, number];

// Clip a rectangle to each site's nearest half-planes. Geometry is independent of time.
export function fracture(width: number, height: number, columns = 9, rows = 5) {
  const sites = Array.from({ length: columns * rows }, (_, i) => [
    (((i % columns) + 0.1 + 0.8 * unit(i)) * width) / columns,
    ((Math.floor(i / columns) + 0.1 + 0.8 * unit(i + 301)) * height) / rows,
  ]);
  return sites.map(([x, y], i) => {
    let poly: Point[] = [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
    ];
    for (const [a, b] of sites) {
      if (x === a && y === b) continue;
      const nx = a - x,
        ny = b - y,
        d = (nx * (a + x) + ny * (b + y)) * 0.5;
      const distance = ([u, v]: Point) => nx * u + ny * v - d;
      const out: Point[] = [];
      poly.forEach((p, j) => {
        const q = poly[(j + 1) % poly.length],
          l = distance(p),
          r = distance(q);
        if (l <= 0) out.push(p);
        if (l <= 0 !== r <= 0)
          out.push([
            mix(p[0], q[0], l / (l - r)),
            mix(p[1], q[1], l / (l - r)),
          ]);
      });
      poly = out;
    }
    return { x, y, poly, seed: unit(920 + i) };
  });
}

export function flight(
  x: number,
  y: number,
  seed: number,
  t: number,
  strength: number,
) {
  const d = Math.hypot(x, y) || 1;
  const u = clamp((t - 0.12 - seed * 0.11 - d * 0.00016) / 0.71, 0, 1);
  const r = u * (2 - u),
    depth = 1 + u * (seed * 1.8 - 0.58);
  const speed = (strength * (0.34 + seed * 0.92) * r) / d;
  return {
    dx: x * speed,
    dy: y * speed + u * u * 360 - u * 125,
    rotate: (seed - 0.5) * 5 * r,
    sx: depth * Math.cos(r * (1 + seed) * 4),
    sy: depth,
    alpha: 1 - glide(u, 0.6, 1),
  };
}

// Periodic, centered transition with full source and destination holds.
export function cutPhase(f: number) {
  return glide(f, 18, 66) - glide(f, 84, 116);
}
function noise(x: number, y: number) {
  const a = Math.floor(x),
    b = Math.floor(y),
    u = glide(x - a, 0, 1),
    v = glide(y - b, 0, 1);
  const row = (k: number) => mix(unit(a + k * 985), unit(a + k * 985 + 1), u);
  return mix(row(b), row(b + 1), v);
}
export function paperGrain(x: number, y: number) {
  let z = 0;
  for (let i = 0; i < 5; i++) {
    const scale = 94 / 2 ** i;
    z += (noise(x / scale, y / scale) - 0.5) * scale;
  }
  return z;
}
