import { tileFlip } from "./TileFlip";
import { unit, fracture, flight, cutPhase, paperGrain } from "../motion/optics";
import { glide, clamp, mix, sampleImpact } from "../motion/presets";
type G = CanvasRenderingContext2D;
const W = 800,
  H = 450,
  midX = W / 2,
  midY = H / 2;
const { PI, sin, cos, abs, min, max, floor } = Math;
const cells = fracture(W, H);
let grain: Float32Array | undefined;
function shards(g: G, a: G, b: G, t: number, strength: number) {
  g.drawImage(t < 0.13 ? a.canvas : b.canvas, 0, 0);
  const light = glide(t, 0.02, 0.14);
  for (const cell of cells) {
    const { x, y, poly, seed } = cell;
    const s = flight(x - midX, y - midY, seed, t, strength);
    if (!s.alpha || abs(s.sx) < 0.015) continue;
    g.save();
    g.translate(x + s.dx, y + s.dy);
    g.rotate(s.rotate);
    g.scale(s.sx, s.sy);
    g.translate(-x, -y);
    g.beginPath();
    for (const [px, py] of poly) g.lineTo(px, py);
    g.closePath();
    g.globalAlpha = s.alpha;
    if (t >= 0.13) {
      g.save();
      g.clip();
      g.drawImage(a.canvas, 0, 0);
      const gloss = g.createLinearGradient(x - 75, y - 30, x + 75, y + 30);
      gloss.addColorStop(0, "#85cdff00");
      gloss.addColorStop(0.5, "#dfffff");
      gloss.addColorStop(1, "#a0caff00");
      g.globalAlpha *= light * (0.12 + 0.5 * sin(s.rotate * 2) ** 8);
      g.fillStyle = gloss;
      g.fill();
      g.restore();
    }
    g.strokeStyle = "#dbf7ff";
    g.globalAlpha *= light * 0.85;
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
  }
}
function peel(g: G, a: G, b: G, t: number, width: number) {
  // Reflect the lifted sheet about a moving tilted crease.
  const phi = 0.31,
    nx = cos(phi),
    ny = sin(phi),
    d = mix(490, -620, t);
  g.drawImage(b.canvas, 0, 0);
  g.save();
  g.translate(midX, midY);
  g.rotate(phi);
  g.translate(d, 0);
  const draw = () => {
    g.save();
    g.translate(-d, 0);
    g.rotate(-phi);
    g.drawImage(a.canvas, -midX, -midY);
    g.restore();
  };
  g.save();
  g.beginPath();
  g.rect(-1300, -750, 1300, 1500);
  g.clip();
  draw();
  g.restore();
  const len = min(width, max(0, 455 - d) * 0.7);
  if (len > 0.01) {
    const shadow = g.createLinearGradient(0, 0, len * 0.64, 0);
    shadow.addColorStop(0, "#120f1d99");
    shadow.addColorStop(1, "#08080b00");
    g.fillStyle = shadow;
    g.fillRect(0, -600, len * 0.64, 1200);
    g.save();
    g.beginPath();
    g.rect(-len, -700, len, 1400);
    g.clip();
    g.scale(-1, 1);
    g.translate(-d, 0);
    g.rotate(-phi);
    g.beginPath();
    g.rect(-midX, -midY, W, H);
    g.clip();
    g.fillStyle = "#f5e7cc";
    g.fillRect(-midX, -midY, W, H);
    g.globalAlpha = 0.28;
    g.drawImage(a.canvas, -midX, -midY);
    g.globalAlpha = 1;
    const grad = g.createLinearGradient(
      nx * d,
      ny * d,
      nx * (d + len),
      ny * (d + len),
    );
    grad.addColorStop(0, "#20140f80");
    grad.addColorStop(0.41, "#fffdf4c9");
    grad.addColorStop(0.93, "#60463044");
    grad.addColorStop(1, "#2010099e");
    g.fillStyle = grad;
    g.fillRect(-midX, -midY, W, H);
    g.restore();
  }
  g.restore();
}

export type Mode =
  | "tiles"
  | "shards"
  | "peel"
  | "burn"
  | "vortex"
  | "pulse"
  | "flute"
  | "dust";
function pixels(g: G, a: G, b: G, mode: Mode, t: number, amount: number) {
  const src = a.getImageData(0, 0, W, H).data,
    out = g.createImageData(W, H),
    data = out.data;
  const second =
    mode === "burn" || mode === "vortex"
      ? b.getImageData(0, 0, W, H).data
      : src;
  if (mode === "burn" && !grain)
    grain = Float32Array.from({ length: W * H }, (_, i) =>
      paperGrain(i % W, floor(i / W)),
    );
  const radius = 650 * t - 70,
    u = sin(PI * t),
    lens = mix(-240, 1040, t);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4,
        dx = x - midX,
        dy = y - midY;
      let sx = x,
        sy = y,
        blend = 0,
        edge = 0,
        fringe = 0;
      if (mode === "burn") {
        const d =
          x + 0.18 * dy + (grain![i / 4] * amount) / 100 - mix(-225, 1025, t);
        if (d < 0) {
          data[i] = second[i];
          data[i + 1] = second[i + 1];
          data[i + 2] = second[i + 2];
        } else {
          const shade = glide(d, 5, 24);
          data[i] = src[i] * shade + 41 * (1 - shade);
          data[i + 1] = src[i + 1] * shade + 13 * (1 - shade);
          data[i + 2] = src[i + 2] * shade + 9 * (1 - shade);
        }
        const glow = 1 / (1 + d * d * 0.015);
        data[i] += 450 * glow;
        data[i + 1] += 200 * glow ** 2;
        data[i + 2] += 90 * glow ** 5;
        data[i + 3] = 255;
        continue;
      }
      if (mode === "flute") {
        const local = x - lens,
          w = 1 - glide(abs(local), 136, 190);
        const k = local / amount,
          frac = k - floor(k) - 0.5;
        sx = x + w * amount * (0.7 * frac + 0.27 * sin(PI * 2 * frac));
        sy = y + w * dy * (0.16 * cos(frac * PI * 2) - 0.07);
        edge = w * (100 * Math.exp(-((frac + 0.41) ** 2) * 380) - 29 * frac);
        fringe = w * frac * 12;
      } else {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (mode === "vortex") {
          const weight = 1 - glide(d, 0, 590),
            angle = amount * 0.0174533 * u * u * (0.18 + 0.82 * weight),
            scale = 1 - u * u * (0.54 + 0.37 * weight);
          sx = midX + scale * (dx * cos(angle) - dy * sin(angle));
          sy = midY + scale * (dy * cos(angle) + dx * sin(angle));
          blend = glide(t, 0.28 + 0.00045 * d, 0.48 + 0.00045 * d);
          edge = u ** 6 * 43;
          fringe = 5 * u * u;
        } else {
          const q = d - radius,
            w = Math.exp((-q * q) / 950),
            shift = (amount * w * sin(q / 16)) / (d || 1);
          sx = x + dx * shift;
          sy = y + dy * shift;
          edge = w * (90 * cos(q / 9) + 31);
          fringe = w * 9;
        }
      }
      const row = clamp(Math.round(sy), 0, H - 1) * W;
      for (let c = 0; c < 3; c++) {
        const j =
          (row + clamp(Math.round(sx + fringe * (1 - c)), 0, W - 1)) * 4 + c;
        data[i + c] = mix(src[j], second[j], blend) + edge * (0.75 + 0.16 * c);
      }
      data[i + 3] = 255;
    }
  g.putImageData(out, 0, 0);
}
function dust(g: G, a: G, t: number, amount: number) {
  const src = a.getImageData(0, 0, W, H).data;
  g.fillStyle = "#080b18";
  g.fillRect(0, 0, W, H);
  const front = mix(-120, 1010, t);
  for (let y = 0; y < H; y += 5) {
    const edge = floor(front + 20 * sin(y * 0.052) + 12 * sin(y * 0.124));
    const start = clamp(edge, 0, W);
    if (start < W)
      g.drawImage(a.canvas, start, y, W - start, 5, start, y, W - start, 5);
    for (
      let x = max(0, floor((edge - 320) / 5) * 5);
      x < min(edge, W);
      x += 5
    ) {
      const k = x + y * W,
        r = unit(k),
        v = (edge - x) / (155 + 140 * r);
      if (v >= 1) continue;
      const px = x - amount * v * (0.35 + r),
        py =
          y -
          215 * v * v +
          sin(0.04 * x + 12 * v) * 54 * v +
          (unit(k + 2) - 0.5) * v * 192;
      const s = 5 * (1 - glide(v, 0.15, 1));
      g.fillStyle =
        "rgb(" + src[k * 4] + "," + src[k * 4 + 1] + "," + src[k * 4 + 2] + ")";
      g.save();
      g.translate(px, py);
      g.rotate(v * 7 * r);
      g.fillRect(-s / 2, -s / 2, s, s);
      g.restore();
    }
  }
}
export function optical(
  g: G,
  a: G,
  b: G,
  mode: Mode,
  f: number,
  amount: number,
) {
  const t = cutPhase(f);
  if (mode === "dust") {
    if (f <= 14 || f >= 111) {
      g.drawImage(a.canvas, 0, 0);
      return;
    }
    dust(g, a, 0.74 * glide(f, 14, 60) * (1 - glide(f, 66, 111)), amount);
    return;
  }
  if (mode === "pulse" || mode === "flute") {
    const u = mode === "pulse" ? glide(f, 24, 88) : glide(f, 10, 109);
    if (!u || u === 1) {
      g.drawImage(a.canvas, 0, 0);
      return;
    }
    pixels(g, a, b, mode, u, amount);
    if (mode === "pulse") {
      const { push } = sampleImpact(f, 24, 30);
      g.fillStyle = "rgba(181,224,255," + push * 0.14 + ")";
      g.fillRect(0, 0, W, H);
    }
    return;
  }
  if (!t || t === 1) {
    g.drawImage(t ? b.canvas : a.canvas, 0, 0);
    return;
  }
  if (mode === "tiles") tileFlip(g, a, b, t, amount);
  else if (mode === "shards") shards(g, a, b, t, amount);
  else if (mode === "peel") peel(g, a, b, t, amount);
  else pixels(g, a, b, mode, t, amount);
}
