import { glide, mix } from "./presets.ts";

// Distance from paper, contact recoil and outgoing wave in normalized units.
// Input is a continuous frame number. One contact, no duplicate marks on recoil.
export function press(frame, hit, fps = 30) {
  if (!(fps > 0)) throw RangeError("positive frame rate required");
  const t = (frame - hit) * 30 / fps;
  const approach = Math.max(0, Math.min(1, 1 + t / 10));
  const release = glide(t, 3, 15);
  const contact = t < 0 ? 0 : Math.cos(t * .89) * Math.exp(-.36 * t);
  const wave = 1 - (1 - Math.min(1, Math.max(0, t / 15))) ** 3;
  return {height: 1 - approach ** 3 + release, contact, wave, marked: t >= 0,
    visibility: glide(t, -11, -6) * (1 - glide(t, 7, 14)),
    scale: mix(1.8, 1, approach ** 3) + .55 * release - .06 * contact};
}
