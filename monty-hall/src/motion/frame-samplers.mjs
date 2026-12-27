// frame 0..239. Shaft floors pass faster while the camera follows the falling subject.
export function shaft(frame, pitch = 154) {
  const p = Math.min(1, Math.max(0, frame / 240)),
    travel = pitch * (2 * p + 12 * p * p);
  return {
    y: 390 + 180 * p * p,
    roll: 0.18 * Math.sin(6 * p) - p * 0.65,
    floors: Array.from({ length: 9 }, (_, i) => ({
      y: (i - 1) * pitch - (travel % pitch),
      index: i + Math.floor(travel / pitch),
    })),
  };
}

// Relative frames from a single contact. Returns hand travel and delayed recoil, unitless.
export const contact = (d, prep = 7, lag = 1, decay = 2) => {
  const x = Math.min(1, Math.max(0, (d + prep) / prep)),
    v = Math.max(0, d - lag);
  return [
    d < 0 ? x ** 3 : Math.exp(-d * 0.44) * Math.cos(d * 0.29),
    (v * Math.exp(1 - v / decay)) / decay,
  ];
};

// Spin only the stage. Compensate near 90 degrees with overscan. Keep captions fixed.
export const flip = (frame, start = 18, duration = 29) => {
  let t = Math.max(0, Math.min(1, (frame - start) / duration)),
    u = t * t * (3 - 2 * t),
    a = Math.PI * u;
  return { a, zoom: 1 + 0.18 * Math.sin(a) ** 2 };
};

export function days(i, n, u, curl = 1) {
  const q = (i / n + u) % 1,
    r = 1 - q ** 1.5,
    a = 2.399963 * i + u * 3 + q * q * curl * 5;
  return {
    x: Math.cos(a) * r * 1.25,
    y: Math.sin(a) * r * 0.8,
    r: a + 1.57,
    z: r * 0.94 + 0.06,
    o: Math.min(1, q * 12, r * 6),
  };
}

export function stairs(i, n, t) {
  let u = Math.max(0, Math.min(1, t * 1.6 - (i * 0.6) / (n - 1)));
  u = u * u * (3 - 2 * u);
  return {
    x: 640 + (i - (n - 1) / 2) * 176 * u,
    y: 290 + u * (236 - i * 69),
    a: u,
    z: 1 - 0.18 * u,
  };
}

// Plug flow, path fraction 0..1. Delay in frames. One upstream history for water and spray.
export const transport = (frame, fraction, delay, steps) =>
  steps.reduce(
    (v, [start, next]) => (frame - fraction * delay >= start ? next : v),
    0,
  );
