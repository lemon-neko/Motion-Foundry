import { sky, disk } from "./FieldScenes";
import { beaconPose } from "../motion/beacon";
type G = CanvasRenderingContext2D;
export type Finish =
  | "print"
  | "ink"
  | "paper"
  | "grid"
  | "wave"
  | "pop"
  | "wood"
  | "swiss";
const noise = (i: number) => {
  const n = Math.sin(i * 47.133 + 1) * 4421.29;
  return n - Math.floor(n);
};
const black = "#161722",
  ivory = "#fff0cb";
export function coast(
  g: G,
  style: Finish,
  f: number,
  spread = 100,
  texture = true,
) {
  const ink = style === "ink",
    print = style === "print",
    paper = style === "paper",
    grid = style === "grid",
    wave = style === "wave",
    pop = style === "pop",
    wood = style === "wood",
    swiss = style === "swiss";
  const {
    phase: t,
    reach,
    aperture,
    swell,
  } = beaconPose(f, pop ? 4 : wood ? 3 : 1, spread);
  const dark = ink
    ? "#1e2525"
    : wood
      ? "#142f39"
      : grid
        ? "#103674"
        : wave
          ? "#160c38"
          : paper
            ? "#112f48"
            : print
              ? "#17334a"
              : black;
  const light = grid
    ? "#d0f5ff"
    : wave
      ? "#73faff"
      : ink
        ? "#eeeada"
        : paper
          ? "#ffe3ad"
          : ivory;
  const accent = grid
    ? "#9ceaff"
    : wave
      ? "#ff4cd9"
      : ink
        ? "#b93928"
        : wood
          ? "#ffc568"
          : paper
            ? "#ea7043"
            : print
              ? "#ec4a32"
              : "#fe3928";
  const x = ink ? 606 : swiss ? 544 : print ? 522 : 500,
    top = ink ? 164 : 113,
    base = 309;
  function line(points: number[], color: string, w = 1, fill = false) {
    g.beginPath();
    g.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2)
      g.lineTo(points[i], points[i + 1]);
    if (fill) {
      g.closePath();
      g.fillStyle = color;
      g.fill();
    } else {
      g.strokeStyle = color;
      g.lineWidth = w;
      g.stroke();
    }
  }
  function shape(
    points: number[],
    c: string,
    outline = pop ? 5 : grid ? 1.6 : wave ? 2 : 0,
  ) {
    line(points, c, 1, true);
    if (outline)
      line(
        [...points, points[0], points[1]],
        grid || wave ? light : dark,
        outline,
      );
  }
  function rect(a: number, b: number, w: number, h: number, c: string) {
    g.fillStyle = c;
    g.fillRect(a, b, w, h);
  }
  function ring(a: number, b: number, r: number, c: string, w: number) {
    g.beginPath();
    g.arc(a, b, r, 0, Math.PI * 2);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  function label(text: string, a: number, b: number, size: number, c: string) {
    g.fillStyle = c;
    g.font = "bold " + size + "px monospace";
    g.fillText(text, a, b);
  }
  function shadow(on: boolean) {
    g.shadowColor = on ? "#0a1d37aa" : "transparent";
    g.shadowOffsetY = on ? 10 : 0;
    g.shadowBlur = on ? 14 : 0;
  }
  g.save();
  if (wave) sky(g, "#090526", "#a032b8");
  else if (paper) sky(g, "#f1955c", "#ffeebb");
  else if (print) sky(g, "#ffd79b", "#f58851");
  else if (grid) sky(g, "#0c3770", "#11529a");
  else
    rect(
      0,
      0,
      800,
      450,
      ink ? "#f4f1e4" : wood ? "#ffe5b5" : pop ? "#ffdf30" : "#ede7d7",
    );
  if (grid) {
    for (let i = 0; i <= 800; i += 20) {
      const c = i % 100 ? "#a3dfff19" : "#a3dfff39";
      rect(i, 0, 1, 450, c);
      rect(0, i, 800, 1, c);
    }
    for (const r of [46, 124, 209, 268]) ring(x, top, r, "#a1e4ff80", 1);
    g.setLineDash([6, 6]);
    line([x, 0, x, 429], light);
    line([0, top, 800, top], light);
    g.setLineDash([]);
    label("A / 01", 36, 48, 20, light);
    label("ELEV.  + 32.0", 36, 72, 13, light);
    line([x + 78, top, x + 89, top, x + 89, base, x + 78, base], light);
    for (let i = 0; i <= 18; i++)
      rect(x + 89, top + 10 * i, i % 3 ? 4 : 10, 1, light);
  } else if (swiss) {
    rect(38, 38, 724, 3, dark);
    label("01", 38, 78, 24, dark);
    label("N  /  E", 661, 78, 21, dark);
    disk(g, 266, 216, 143, accent);
    shape([0, 347, 800, 210, 800, 450, 0, 450], dark);
  } else if (pop) {
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24 + t * 0.05;
      shape(
        [
          x,
          top,
          x + 950 * Math.cos(a),
          top + 950 * Math.sin(a),
          x + 950 * Math.cos(a + 0.05),
          top + 950 * Math.sin(a + 0.05),
        ],
        "#ffa828",
        0,
      );
    }
    for (let j = 0; j < 310; j += 10)
      for (let i = 0; i < 800; i += 10)
        disk(g, i + (j % 20 ? 5 : 0), j, 2.5 - j / 150, "#ce312f");
  } else if (wave) {
    for (let i = 0; i < 100; i++)
      disk(
        g,
        noise(i) * 800,
        noise(i + 323) * 250,
        1 + Math.sin(t + i) * 0.8,
        ivory,
      );
    const grad = g.createLinearGradient(0, 40, 0, 304);
    grad.addColorStop(0, "#fff781");
    grad.addColorStop(1, "#ff2485");
    g.save();
    g.beginPath();
    g.arc(316, 182, 141, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = grad;
    for (let i = 0; i < 27; i++)
      g.fillRect(
        150,
        i * 13 + 4 * Math.sin(t),
        320,
        Math.min(14, 18 - i * 0.52),
      );
    g.restore();
  } else {
    const sx = ink ? 222 : print ? 302 : 274,
      sy = ink ? 116 : 159,
      r = ink ? 49 : print ? 127 : 99;
    if (wood)
      for (let y = 0; y < 303; y += 5) rect(0, y, 800, 1.5, "#142f39a0");
    if (paper) shadow(true);
    disk(g, sx, sy, r, ink ? accent : wood ? "#ed7342" : light);
    shadow(false);
    if (wood)
      for (let a = 0; a < 84; a++) {
        const u = (a * Math.PI) / 42;
        line(
          [
            sx + 109 * Math.cos(u),
            sy + 109 * Math.sin(u),
            sx + 620 * Math.cos(u),
            sy + 620 * Math.sin(u),
          ],
          dark,
          1.2,
        );
      }
    if (print || paper)
      for (let i = 0; i < 18; i++) {
        const a = noise(i) * 860 - 50 + Math.sin(t + i) * 14,
          b = 25 + noise(i + 48) * 176;
        rect(a, b, 20 + noise(i + 20) * 103, 1 + noise(i) * 6, "#fff3ca9a");
      }
  }
  if (!swiss && !pop && !grid) {
    for (let j = 0; j < 3; j++) {
      const path = [-5, 318];
      for (let i = -5; i < 811; i += ink ? 3 : paper ? 16 : 8) {
        const a = i + Math.sin(t) * j * 5,
          b =
            245 +
            j * 22 +
            29 * Math.sin(a * 0.013 - j) +
            14 * Math.sin(a * 0.031 + j) +
            7 * Math.sin(a * 0.052) +
            noise(i + j) * (ink ? 11 : 3);
        path.push(i, b - (ink ? Math.max(0, Math.cos(i * 0.019 + j)) * 70 : 0));
      }
      path.push(810, 318);
      if (paper) shadow(true);
      shape(
        path,
        ink
          ? ["#c7ccc2", "#a4b0aa", "#778886"][j]
          : print
            ? ["#f57942", "#cb4033", "#822c3e"][j]
            : paper
              ? ["#e77b42", "#b04b3a", "#773445"][j]
              : wave
                ? ["#7531ad", "#4f1798", "#301665"][j]
                : dark,
        0,
      );
      shadow(false);
      if (ink) {
        const wash = g.createLinearGradient(0, 145, 0, 310);
        wash.addColorStop(0, "#f4f1e400");
        wash.addColorStop(1, "#f4f1e4");
        g.fillStyle = wash;
        g.fillRect(0, 145, 800, 174);
      }
    }
  }
  const horizon = 303;
  if (!swiss && !grid)
    rect(
      0,
      horizon,
      800,
      150,
      ink
        ? "#e3e6dc"
        : wave
          ? "#1f0943"
          : paper
            ? "#429da2"
            : pop
              ? "#008bf2"
              : print
                ? "#23647a"
                : dark,
    );
  if (wave) {
    for (let i = -15; i <= 15; i++)
      line([400 + i * 11, 303, 400 + i * 114, 450], "#ff42e5", 1.5);
    for (let i = 0; i < 15; i++)
      rect(0, 303 + ((i + t / Math.PI / 2) % 15) ** 2 * 0.7, 800, 2, "#45eff9");
  } else if (!swiss && !paper) {
    for (let i = 0; i < (wood ? 420 : 150); i++) {
      const a = noise(i) * 800 + 9 * Math.sin(i + t),
        b = 306 + noise(i + 264) * 147;
      const c = ink
        ? "#26373957"
        : wood
          ? light
          : grid
            ? "#abdeff77"
            : Math.abs(a - 295) < 60 + noise(i + 58) * 50
              ? "#ffe1a1"
              : "#ffffff61";
      rect(a, b, noise(i + 129) * 59 + 4, wood ? 2 : 1 + noise(i) * 3, c);
    }
  }
  // Project the rotating beam onto the horizon.
  const end = x + reach;
  if (Math.abs(reach) > 1 && (!ink || reach < 0)) {
    const beam = g.createLinearGradient(x, top, end, top + 1);
    beam.addColorStop(
      0,
      wave ? "#71fffe" : grid ? "#79e7ff" : ink ? "#b9392833" : "#fff9cb",
    );
    beam.addColorStop(1, grid ? "#76faff30" : pop ? "#ffffef80" : "#fffacc00");
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(end, top - aperture);
    g.lineTo(end, top + aperture);
    g.fill();
    if (pop || grid || wood || swiss)
      line(
        [end, top - aperture, x, top, end, top + aperture],
        grid ? light : dark,
        pop ? 4 : 1.4,
      );
  }
  g.save();
  g.translate(x, top);
  const h = base - top,
    k = ink ? 0.62 : 1;
  g.scale(k, 1);
  if (ink) {
    shape([-17, 0, 17, 0, 36, h, -36, h], dark);
    for (let i = 0; i < 4; i++) {
      const y = i * 36,
        w = 25 + 6 * i;
      shape(
        [
          -w - 18,
          y - 24,
          -w,
          y - 17,
          0,
          y - 40,
          w,
          y - 17,
          w + 18,
          y - 24,
          w,
          y - 8,
          -w,
          y - 8,
        ],
        dark,
      );
      line([-w - 12, y - 20, 0, y - 28, w + 12, y - 20], light, 1);
      for (let j = -1; j <= 1; j++)
        rect(j * 9 - 2, y - 6, 4, 12, i ? light : "#ffb42e");
    }
    rect(-1, -59, 2, 22, dark);
  } else if (swiss) {
    rect(-42, 30, 84, h - 30, light);
    rect(-42, 30, 25, h - 30, dark);
    for (let i = 0; i < 3; i++) rect(-17, 42 + i * 50, 59, 23, accent);
    disk(g, 0, 0, 43, dark);
    disk(g, 0, 0, 26, light);
    disk(g, 0, 0, 14, accent);
  } else {
    if (pop) {
      g.transform(1.2, 0, -0.22, 1, 0, 0);
    }
    if (paper) shadow(true);
    const body = grid || wave ? dark : light;
    shape([-26, 22, 26, 22, 48, h, -48, h], body);
    shadow(false);
    for (let i = 0; i < 2; i++) {
      const y = 46 + i * (h - 42) * 0.49,
        w = 26 + (22 * (y - 22)) / (h - 22);
      shape(
        [-w, y, w, y, w + 4, y + 30, -w - 4, y + 30],
        grid ? dark : wood ? dark : accent,
        grid ? 1 : 0,
      );
    }
    if (!grid && !wave) shape([6, 22, 26, 22, 48, h, 9, h], "#16244244", 0);
    if (wood || grid)
      for (let y = 24; y < h; y += 5)
        line([9, y + 2, 23 + y * 0.116, y - 4], grid ? light : dark, 1.4);
    for (let y = 31; y < h - 18; y += 51)
      rect(-6, y, 10, 13, grid || wave ? light : dark);
    rect(-11, h - 28, 22, 28, grid ? light : dark);
    shape(
      [-36, 16, 36, 16, 30, 25, -30, 25],
      grid ? dark : wave ? accent : dark,
    );
    shape(
      [-20, -13, 20, -13, 20, 15, -20, 15],
      grid ? dark : "#ffcb53",
      pop ? 4 : 2,
    );
    for (const a of [-20, -9, 7, 18]) rect(a, -15, 3, 31, grid ? light : dark);
    shape([-30, -14, 0, -34, 30, -14], grid ? dark : wave ? accent : dark);
    rect(-1, -47, 2, 18, grid ? light : dark);
    disk(g, 0, -47, 3, grid ? light : dark);
    line([-37, 17, -37, 5, 37, 5, 37, 17], grid ? light : dark, 2);
    for (let a = -32; a < 36; a += 8) rect(a, 5, 1.5, 11, grid ? light : dark);
    {
      g.shadowColor = wave ? light : "#ffb63e";
      g.shadowBlur = wave ? 34 : 18;
      disk(g, 0, 0, 6 + 3 * Math.sin(t), wave ? light : "#fffad2");
      shadow(false);
    }
  }
  g.restore();
  const rock = [
    x - 175,
    372,
    x - 128,
    333,
    x - 84,
    322,
    x - 61,
    301,
    x + 36,
    296,
    x + 76,
    273,
    x + 139,
    248,
    812,
    217,
    812,
    421,
    x + 80,
    406,
  ];
  if (!swiss) {
    if (paper) shadow(true);
    shape(rock, dark);
    shadow(false);
    if (wood || grid || print || ink)
      for (let j = 0; j < 80; j++) {
        const a = x - 94 + noise(j) * 319,
          b = 331 + noise(j + 60) * 44;
        line(
          [a, b, a + noise(j + 30) * 40, b - 14],
          wood ? light : grid ? "#91dfff" : ink ? "#e7e5d747" : "#50808f",
          wood ? 2 : 1,
        );
      }
  }
  if (paper || wood || pop || swiss)
    for (let j = 0; j < 4; j++) {
      const p = [-10, 460];
      for (let i = -10; i <= 815; i += 6)
        p.push(
          i,
          348 +
            j * 27 +
            11 * Math.sin(i * 0.02 + t + j) +
            swell * 0.5 +
            5 * Math.cos(i * 0.04 + j),
        );
      p.push(816, 460);
      if (paper) shadow(true);
      shape(
        p,
        paper
          ? ["#80d6bf", "#329597", "#206072", dark][j]
          : pop
            ? [light, "#008df3", light, "#064da9"][j]
            : swiss
              ? [dark, light, dark, accent][j]
              : dark,
        pop ? 5 : 0,
      );
      shadow(false);
      if (wood) line(p, light, 4);
    }
  if (grid) {
    line([0, 303, 800, 303], light, 2);
    label("± 0.00", 38, 295, 15, light);
    label("SECTION  A—A", 36, 416, 15, light);
  }
  if (swiss) {
    g.fillStyle = dark;
    g.font = "900 138px Arial, sans-serif";
    g.fillText("TIDE", 34 + 12 * Math.sin(t), 235, 427);
    label("LIGHT   /   SIGNAL", 44, 268, 18, dark);
  }
  if (ink) {
    for (let i = 0; i < 13; i++) {
      const a = 677 + i * 11,
        b = 280 - i * 3,
        h = 23 + noise(i) * 86;
      line([a, b, a - 8, b - h], dark, 2);
      for (let j = 0; j < 13; j++) {
        const w = j * 1.5 + 6;
        shape(
          [
            a - 8,
            b - h + j * 5 - 9,
            a - w - 7,
            b - h + j * 5 + 8,
            a - 3,
            b - h + j * 5 + 3,
            a + w - 7,
            b - h + j * 5 + 7,
          ],
          dark,
        );
      }
    }
    rect(74, 60, 18, 29, accent);
    rect(78, 64, 9, 2, light);
    rect(82, 66, 2, 18, light);
  }
  if (!grid && !swiss && !pop)
    for (let i = 0; i < 5; i++) {
      const a = 100 + i * 29 + 44 * Math.sin(t + i * 0.1),
        b = 156 - 16 * i + 17 * Math.sin(i + t),
        w = 10 + (i % 3) * 3;
      const wing = 6 + Math.sin(3 * t + i) * 5;
      line(
        [
          a - w,
          b - wing,
          a - 3,
          b - 3,
          a,
          b,
          a + 4,
          b - 5,
          a + w,
          b - wing - 1,
        ],
        wave ? light : dark,
        pop ? 4 : 2,
      );
    }
  if (pop) {
    g.save();
    g.translate(200, 178);
    g.rotate(-0.18);
    const r = 1 + 0.08 * Math.cos(t * 3);
    g.scale(r, r);
    g.font = "italic 900 98px Arial, sans-serif";
    g.textAlign = "center";
    g.strokeStyle = dark;
    g.lineWidth = 13;
    g.strokeText("FLASH!", 0, 9, 320);
    g.fillStyle = accent;
    g.fillText("FLASH!", 0, 9, 320);
    g.strokeText("FLASH!", 0, 0, 320);
    g.fillStyle = light;
    g.fillText("FLASH!", 0, 0, 320);
    g.restore();
  }
  if (texture) {
    if (print || ink || wood) {
      for (let i = 0; i < 7000; i++)
        rect(
          noise(i) * 800,
          noise(i + 72) * 450,
          noise(i + 5) * 2 + 0.6,
          1.3,
          i % 2 ? "#ffffff31" : "#200e1822",
        );
    }
    if (wave) for (let i = 0; i < 450; i += 4) rect(0, i, 800, 1, "#02062966");
  }
  g.restore();
}
