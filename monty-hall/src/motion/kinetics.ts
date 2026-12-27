import { glide } from "./presets";

export const turn = 2 * Math.PI;
// Focal length follows camera distance, keeping z=0 locked at scale 1.
export function dollyScale(distance: number, z: number) {
  return distance / (distance + z);
}

// Periodic two-arm trace. Integral frequencies close after one turn.
export function arms(t: number, harmonic: number) {
  const x = 119 * Math.cos(t),
    y = 119 * Math.sin(t);
  return [
    x,
    y,
    x + 66 * Math.cos(harmonic * t),
    y - 66 * Math.sin(harmonic * t),
  ];
}

// A travelling accent redistributes space but never shifts either margin.
export function elasticWidths(
  count: number,
  total: number,
  phase: number,
  gain: number,
) {
  const weights = Array.from(
    { length: count },
    (_, i) => 1 + gain * ((1 + Math.cos((turn * i) / count - phase)) / 2) ** 6,
  );
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => (total * w) / sum);
}

// Integer frame events, shared by display and PCM generation.
export function divisions(count: number, period = 60, repeats = 2) {
  return Array.from({ length: count * repeats }, (_, i) =>
    Math.round((i * period) / count),
  );
}
export function crossBeat(amount: number) {
  return { strong: divisions(2), weak: divisions(amount) };
}
export function tileTurn(t: number, x: number, y: number) {
  return Math.cos(
    Math.PI * glide(t, 0.46 * x + 0.18 * y, 0.46 * x + 0.18 * y + 0.36),
  );
}
