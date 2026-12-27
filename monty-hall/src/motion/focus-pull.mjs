// Camera on a plane. Anchor and screen are [x,y] pairs. Interpolate lens
// magnification in log space; rotation in radians around the same focal point.
export function focusPull(anchor, screen, from, to, t, roll = 0) {
  if (!(from > 0 && to > 0 && t >= 0 && t <= 1))
    throw RangeError("focusPull bounds");
  const z = from * (to / from) ** t,
    a = z * Math.cos(roll),
    b = z * Math.sin(roll);
  const [x, y] = anchor;
  return [a, b, -b, a, screen[0] - x * a + y * b, screen[1] - x * b - y * a];
}
