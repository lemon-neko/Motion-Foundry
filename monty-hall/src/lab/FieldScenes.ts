import { field, seedPosition, strikes, sweep } from "../motion/fields";
import { clamp, glide } from "../motion/presets";
type G = CanvasRenderingContext2D;
const tau = 2 * Math.PI;
export function disk(g: G, x: number, y: number, r: number, c: string) {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
}
export function sky(g: G, a: string, b: string) {
  const grad = g.createLinearGradient(0, 0, 0, 450);
  grad.addColorStop(0, a);
  grad.addColorStop(1, b);
  g.fillStyle = grad;
  g.fillRect(0, 0, 800, 450);
}
function ridge(g: G, offset: number, night: boolean) {
  const colors = night
    ? ["#5762b4", "#37468c", "#212e68", "#101937", "#080e21"]
    : ["#ff9965", "#eb634c", "#b53547", "#632041", "#251337"];
  sky(g, night ? "#090c36" : "#fd5839", night ? "#a4caff" : "#ffe693");
  if (night)
    for (let i = 0; i < 130; i++)
      disk(
        g,
        (i * 103.7) % 800,
        (i * i * 7.21) % 255,
        0.5 + (i % 3) * 0.34,
        "#fff8",
      );
  const sun = 400 - offset * 0.06;
  disk(g, sun, 176, 113, night ? "#aacdff25" : "#ffea8c38");
  disk(g, sun, 176, 92, night ? "#defaff" : "#fff3ad");
  for (let j = 0; j < 5; j++) {
    const shift = offset * [0.17, 0.39, 0.76, 1.3, 2.3][j];
    const h = (x: number) =>
      215 +
      j * 48 +
      40 * Math.cos(x * 0.012 + j * 2) +
      15 * Math.sin(x * 0.031 - j) +
      6 * Math.cos(x * 0.083 + j * 3) +
      2 * Math.sin(0.243 * x);
    g.fillStyle = colors[j];
    g.beginPath();
    g.moveTo(-2, 452);
    for (let x = -2; x <= 802; x += 2) g.lineTo(x, h(x + shift));
    g.lineTo(802, 452);
    g.fill();
    if (j >= 2)
      for (let i = Math.floor(shift / 9); i <= (810 + shift) / 9; i++) {
        const x = i * 9 - shift,
          y = h(i * 9) + 6,
          size = 9 + (j - 1) ** 2 * (3 + 3 * Math.sin(12.72 * i + j));
        g.beginPath();
        g.moveTo(x - size * 0.23, y);
        g.lineTo(x, y - size);
        g.lineTo(x + size * 0.23, y);
        g.fill();
      }
  }
}
export function parallax(g: G, f: number, depth: number) {
  ridge(g, depth * (sweep(f, 6) - 0.5), false);
}
export function shutters(g: G, f: number, n: number) {
  ridge(g, 0, false);
  g.save();
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const h = 450 * sweep(f, (16 * i) / (n - 1));
    g.rect((i * 800) / n, i % 2 ? 450 - h : 0, 800 / n + 0.5, h);
  }
  g.clip();
  ridge(g, 0, true);
  g.restore();
}
export function liquid(g: G, f: number, span: number) {
  const t = (f * tau) / 120,
    dx = span * Math.cos(t),
    dy = 48 * Math.sin(t * 2);
  const blobs = [
    [400 - dx, 225 + dy, 92],
    [400 + dx, 225 - dy, 74],
    [400 + Math.sin(t) * 143, 225 - 113 * Math.cos(2 * t), 34],
    [400 - 190 * Math.sin(t), 225 + 135 * Math.sin(2 * t), 21],
  ];
  const img = g.createImageData(800, 450),
    d = img.data,
    v = new Float64Array(3);
  for (let y = 0; y < 450; y++)
    for (let x = 0; x < 800; x++) {
      const k = 4 * (800 * y + x);
      field(x, y, blobs, v);
      const h = v[0];
      const glow = Math.min(1, h) * 28;
      d[k] = 11 + glow * 0.6;
      d[k + 1] = 10 + glow * 0.6;
      d[k + 2] = 24 + glow;
      d[k + 3] = 255;
      if (h < 1) continue;
      const z = Math.sqrt(1 - 1 / h),
        nx = v[1] / h ** 2,
        ny = v[2] / h ** 2;
      const u = Math.sin(
        13 * z + ny * 468 + nx * 157 + 2.4 * Math.cos(350 * nx + 130 * ny),
      );
      const light = clamp(0.48 + 0.53 * u, 0, 1),
        spec = light ** 7,
        rim = (1 - z) ** 4;
      d[k] = 15 + 134 * light + 125 * spec + 196 * rim + 30 * Math.max(0, -u);
      d[k + 1] = 15 + 145 * light + 99 * spec + 225 * rim;
      d[k + 2] =
        33 + 185 * light + 52 * spec + 152 * rim + 50 * Math.max(0, -u);
    }
  g.putImageData(img, 0, 0);
}
export function seeds(g: G, f: number, n: number) {
  sky(g, "#062429", "#08151d");
  for (let i = n * n - 1; i >= 0; i--) {
    const p = sweep(f, (16 * i) / (n * n)),
      [x, y] = seedPosition(i, n, p),
      r = 118 / n;
    disk(
      g,
      400 + x,
      225 + y,
      i === 0 ? r * 1.55 : r,
      i === 0
        ? "#ff773c"
        : "hsl(" +
            (147 + (55 * i) / n / n) +
            " 80% " +
            (78 - (37 * i) / n / n) +
            "%)",
    );
  }
}
export function drum(g: G, f: number, lag: number) {
  sky(g, "#151316", "#080708");
  g.font = "900 138px Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const words = [
    "FLOW",
    "TYPE",
    "MOVE",
    "ECHO",
    "TURN",
    "WAVE",
    "ROLL",
    "LOOP",
  ];
  for (let i = 0; i < 4; i++) {
    const phase =
      4 * glide(f, 3 + i * lag, 47 + i * lag) +
      4 * glide(f, 61 + i * lag, 105 + i * lag);
    for (let j = -2; j <= 10; j++) {
      const a = ((j - phase) * tau) / 8;
      if (Math.abs(a) >= Math.PI / 2) continue;
      g.save();
      g.translate(154 + i * 164, 225 + 190 * Math.sin(a));
      g.scale(1.13, Math.cos(a));
      g.globalAlpha = 0.16 + 0.84 * Math.cos(a) ** 2;
      g.fillStyle = j % 2 ? "#fc572c" : "#fff1d4";
      g.fillText(words[(j + 8) % 8][i], 0, 6, 144);
      g.restore();
    }
  }
}
export function rhythm(g: G, f: number, lag: number) {
  sky(g, "#1b152a", "#0a0a13");
  const hits = strikes(lag);
  for (let i = 0; i < 8; i++) {
    const x = 99 + 86 * i,
      d = (f - hits[i] + 120) % 120,
      c = i % 2 ? "#d2fa57" : "#fb6747";
    const pulse = Math.exp(-d / 6),
      y =
        295 +
        12 * pulse -
        202 * (1 - glide(d, 110, 120)) * (1 - Math.exp(-d / 6));
    g.strokeStyle = "#ffffff22";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, 73);
    g.lineTo(x, 325);
    g.stroke();
    g.fillStyle = c;
    g.fillRect(x - 34, 323 + 12 * pulse, 68, 8);
    disk(g, x, y, 28, c);
    if (d < 14) {
      g.globalAlpha = 1 - d / 14;
      g.strokeStyle = c;
      g.beginPath();
      g.arc(x, y, 30 + d * 3, 0, tau);
      g.stroke();
      g.globalAlpha = 1;
    }
  }
  for (let j = 0; j < 4; j++) {
    const a = hits[j * 2],
      b = hits[j * 2 + 1];
    g.fillStyle = "#ffffff38";
    g.fillRect(40 + 180 * j, 399, 180, 2);
    disk(g, 40 + 6 * a, 400, 6, "#fb6747");
    disk(g, 40 + 6 * b, 400, 4, "#d2fa57");
  }
  g.fillStyle = "white";
  g.fillRect(39 + f * 6, 387, 3, 26);
}
