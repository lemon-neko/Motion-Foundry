import {
  arms,
  crossBeat,
  dollyScale,
  elasticWidths,
  turn,
} from "../motion/kinetics";
import { mix } from "../motion/presets";
import { sweep } from "../motion/fields";
import { disk, sky } from "./FieldScenes";
type G = CanvasRenderingContext2D;
const { cos, sin, PI } = Math;

export function dolly(g: G, f: number, travel: number) {
  sky(g, "#f88d51", "#481943");
  const d = mix(520, 520 - travel, sweep(f, 6));
  g.save();
  g.translate(400, 225);
  for (let i = 15; i >= 0; i--) {
    const scale = dollyScale(d, 82 * i),
      w = 330 * scale;
    g.save();
    g.scale(scale, scale);
    g.beginPath();
    g.rect(-8000, -8000, 16000, 16000);
    g.moveTo(-330, 265);
    g.lineTo(-330, 5);
    g.arc(0, 5, 330, PI, 2 * PI);
    g.lineTo(330, 265);
    g.closePath();
    g.fillStyle = "hsl(" + (235 + i * 6) + " 50% " + (8 + i * 2.9) + "%)";
    g.fill("evenodd");
    g.strokeStyle = "hsl(" + (318 + i * 3) + " 96% " + (55 + i * 2) + "%)";
    g.lineWidth = 6;
    g.stroke();
    g.fillStyle = "#ffc593";
    g.fillRect(-315, 231, 630, 4);
    g.restore();
    if (i % 2 === 1) disk(g, w, 180 * scale, 4 * scale, "#ffe7a4");
  }

  const glow = g.createRadialGradient(-15, -23, 4, 0, 0, 54);
  glow.addColorStop(0, "#fff9dd");
  glow.addColorStop(0.5, "#ff9233");
  glow.addColorStop(1, "#c31c46");
  g.shadowColor = "#ff9b42";
  g.shadowBlur = 32;
  g.fillStyle = glow;
  g.beginPath();
  g.arc(0, 0, 48, 0, turn);
  g.fill();
  g.restore();
}

export function knot(g: G, f: number, twist: number) {
  sky(g, "#1d1436", "#050915");
  const phase = (f * turn) / 120;
  const pts = Array.from({ length: 601 }, (_, i) => {
    const t = (i * turn) / 600,
      r = 142 + 52 * cos(3 * t),
      x = r * cos(2 * t),
      y = r * sin(2 * t),
      z = 63 * sin(3 * t);
    const depth = y * sin(phase) + z * cos(phase),
      s = 760 / (850 - depth);
    return {
      x: 400 + 1.46 * x * s,
      y: 225 + (y * cos(phase) - z * sin(phase)) * s,
      z: depth,
      s,
      t,
    };
  });
  const segments = pts
    .slice(1)
    .map((b, i) => ({ a: pts[i], b }))
    .sort((l, r) => l.a.z - r.a.z);
  g.lineCap = "round";
  for (const { a, b } of segments) {
    const w = a.s * (15 + 30 * (0.5 + 0.5 * cos(a.t * twist + phase)));
    const hue = 205 + 42 * sin(a.t + phase) + 20 * cos(3 * a.t);
    const dx = b.x - a.x,
      dy = b.y - a.y,
      len = Math.hypot(dx, dy) || 1;
    const nx = (dy * w) / (2 * len),
      ny = (-dx * w) / (2 * len);
    const shine = g.createLinearGradient(
      a.x - nx,
      a.y - ny,
      a.x + nx,
      a.y + ny,
    );
    const tone = (light: number) =>
      "hsl(" + hue + ",90%," + Math.round(light + a.z * 0.055) + "%)";
    shine.addColorStop(0, tone(20));
    shine.addColorStop(0.25, tone(42));
    shine.addColorStop(0.58, tone(70));
    shine.addColorStop(0.72, tone(87));
    shine.addColorStop(0.91, tone(41));
    shine.addColorStop(1, tone(22));
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.strokeStyle = shine;
    g.lineWidth = w;
    g.stroke();
  }
}

export function trace(g: G, f: number, n: number) {
  sky(g, "#092534", "#04121f");
  g.save();
  g.translate(400, 225);
  const t = (turn * f) / 120,
    [x, y, u, v] = arms(t, n);
  for (const [a, b, r] of [
    [0, 0, 119],
    [x, y, 66],
  ]) {
    g.strokeStyle = "#ffffff45";
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(a, b, r, 0, turn);
    g.stroke();
  }
  g.lineCap = "round";
  g.lineWidth = 4;
  const count = 480;
  for (let j = 0; j < count; j++) {
    const [, , a, b] = arms(t + (turn * j) / count, n),
      [, , c, d] = arms(t + (turn * (j + 1)) / count, n);
    g.strokeStyle = "rgba(84,244,211," + (0.1 + 0.9 * (j / count) ** 2) + ")";
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(c, d);
    g.stroke();
  }
  g.strokeStyle = "#ffda88";
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(x, y);
  g.lineTo(u, v);
  g.stroke();
  disk(g, 0, 0, 5, "#ffda88");
  disk(g, x, y, 6, "#ffda88");
  g.shadowColor = "#ff8338";
  g.shadowBlur = 17;
  disk(g, u, v, 10, "#ff8b44");
  g.restore();
}

export function stretch(g: G, f: number, amount: number) {
  sky(g, "#ff593c", "#fa4629");
  const text = "MOTION";
  g.font = "900 180px Arial, sans-serif";
  g.textBaseline = "alphabetic";
  g.textAlign = "center";
  for (let j = 0; j < 3; j++) {
    let x = 42;
    const widths = elasticWidths(
      text.length,
      716,
      (turn * f) / 120 + (j - 1) * 0.83,
      amount / 100,
    );
    widths.forEach((w, i) => {
      const metrics = g.measureText(text[i]);
      const actual =
        metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
      g.save();
      g.translate(x + w / 2, 146 + j * 137);
      g.scale(
        (w - 8) / Math.max(1, actual),
        121 / Math.max(1, metrics.actualBoundingBoxAscent),
      );
      g.fillStyle = j === 1 ? "#fff3cb" : "#1c1a21";
      g.fillText(
        text[i],
        (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2,
        0,
      );
      g.restore();
      x += w;
    });
  }
}
export function polybeat(g: G, f: number, n: number) {
  sky(g, "#151526", "#0a0b15");
  const { strong, weak } = crossBeat(n);
  for (const [i, events] of [strong, weak].entries()) {
    const c = i ? "#baff72" : "#ff8455",
      cx = 224 + 352 * i;
    g.save();
    g.translate(cx, 210);
    g.strokeStyle = "#ffffff30";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, 137, 0, turn);
    g.stroke();
    for (const hit of events.filter((k) => k < 60)) {
      const a = (turn * hit) / 60 - PI / 2,
        d = (f - hit + 120) % 60,
        k = Math.exp(-d / 4);
      const x = 137 * cos(a),
        y = 137 * sin(a);
      disk(g, x, y, 10 + k * 12, c);
      g.globalAlpha = k;
      g.strokeStyle = c;
      g.beginPath();
      g.arc(x, y, 20 + d * 2, 0, turn);
      g.stroke();
      g.globalAlpha = 1;
    }
    const a = (turn * f) / 60 - PI / 2;
    g.strokeStyle = c;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(66 * cos(a), 66 * sin(a));
    g.lineTo(137 * cos(a), 137 * sin(a));
    g.stroke();
    disk(g, 137 * cos(a), 137 * sin(a), 6, "#fff");
    g.font = "bold 76px Arial";
    g.fillStyle = c;
    g.textAlign = "center";
    g.fillText(String(events.length / 2), 0, 26);
    g.restore();
    for (const hit of events)
      disk(g, 60 + (680 * hit) / 120, 393 + 18 * i, 5, c);
  }
  g.fillStyle = "white";
  g.fillRect(59 + (680 * f) / 120, 378, 2, 47);
}
