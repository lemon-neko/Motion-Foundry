// A replaceable slot next to a stationary glyph. Distances in em, time in frames.
// Pass local time from deletion onset. No reflow while the slot is empty.
import { glide } from "./presets.ts";
export function slotChange(f, out = 8, gap = 6, enter = 6) {
  if (!(out > 0 && gap >= 0 && enter > 0))
    throw RangeError("Invalid slot timing");
  const t = glide(f, 0, out),
    u = glide(f, out + gap, out + gap + enter);
  return {
    drop: t * t * 1.5,
    rotation: -0.38 * t,
    old: 1 - t * t,
    next: u,
    offset: -0.32 * (1 - u),
  };
}
