// Pixel roles: small-canvas sprites scaled by integer steps.
// All helpers are pure functions of an explicit frame — scrubbing backwards
// and rendering any single frame give the same pose.

/** Index of the stepped pose at `frame`: time is quantized to stepsPerSecond. */
export const steppedIndex = (frame: number, fps: number, stepsPerSecond: number) =>
  Math.floor(Math.max(0, frame) / fps * stepsPerSecond);

/** Snap a value to the pixel grid; drawn blocks always land on whole cells. */
export const quantize = (value: number, grid: number) =>
  Math.round(value / grid) * grid;

/**
 * Deterministic scatter direction for pixel `index` (golden-angle hash).
 * The same block keeps the same scattering vector across the whole assembly,
 * so a viewer can track one block from scatter to its final cell.
 */
export function scatterVector(index: number): readonly [number, number] {
  const angle = index * 2.399963; // golden angle, avoids radial spokes
  const reach = 0.55 + ((index * 37) % 10) / 10 * 0.75;
  return [Math.cos(angle) * reach, Math.sin(angle) * reach * 0.7] as const;
}

/** Blink is on for one stepped pose every `period` poses; pose 0 never blinks. */
export const isBlink = (step: number, period = 14) =>
  step > 0 && step % period === period - 1;

/** Four-step hover bob in whole cells: rest, rise, rest, settle. */
export const bobCells = (step: number) =>
  [0, -1, 0, 1][((step % 4) + 4) % 4] as number;

/**
 * Assembly progress per block: blocks start together and land in index order.
 * Returns 0 (scattered) … 1 (home); `lag` is per-block delay across the window.
 */
export const assembleT = (index: number, total: number, progress: number, lag = 0.45) => {
  const start = (index / Math.max(1, total - 1)) * lag;
  const t = Math.min(1, Math.max(0, (progress - start) / (1 - lag)));
  return t * t * (3 - 2 * t);
};
