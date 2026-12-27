import { glide, mix } from "./presets";

// A reversible move with holds at both endpoints, sampled without playback state.
export function sweep(f: number, delay = 0) {
  return glide(f, 6 + delay, 42 + delay) - glide(f, 66 + delay, 102 + delay);
}

export function seedPosition(i: number, columns: number, amount: number) {
  const angle = i * Math.PI * (3 - Math.sqrt(5)),
    radius = 182 * Math.sqrt(i / columns ** 2);
  return [
    mix(
      (((i % columns) - (columns - 1) / 2) * 344) / (columns - 1),
      radius * Math.cos(angle),
      amount,
    ),
    mix(
      ((Math.floor(i / columns) - (columns - 1) / 2) * 344) / (columns - 1),
      radius * Math.sin(angle),
      amount,
    ),
  ];
}

// Each pair spans 30 frames. The second strike moves off the even subdivision.
export function strikes(lag: number) {
  return Array.from({ length: 8 }, (_, i) => 6 + i * 15 + (i % 2) * lag);
}

// Inverse square field and analytic gradient, used as a surface normal.
export function field(
  x: number,
  y: number,
  blobs: number[][],
  out: Float64Array,
) {
  let v = 0,
    nx = 0,
    ny = 0;
  for (const b of blobs) {
    const dx = x - b[0],
      dy = y - b[1],
      inv = 1 / (dx * dx + dy * dy + 1),
      k = b[2] * b[2] * inv;
    v += k;
    nx += dx * k * inv;
    ny += dy * k * inv;
  }
  out[0] = v;
  out[1] = nx;
  out[2] = ny;
}
