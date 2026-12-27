import { beaconPose } from "../motion/beacon";
import { disk, sky } from "./FieldScenes";

type G = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
type Pose = ReturnType<typeof beaconPose>;
const { sin, cos, PI, sqrt, floor, abs } = Math;
const tau = PI * 2;
const rand = (i: number) => {
  const n = sin(i * 53.482 + 35) * 15879.866;
  return n - floor(n);
};
function path(g: G, p: number[], c: Paint, w = 0) {
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  if (w) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  } else {
    g.closePath();
    g.fillStyle = c;
    g.fill();
  }
}
function box(g: G, x: number, y: number, w: number, h: number, c: Paint) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function beam(
  g: G,
  x: number,
  y: number,
  { reach, aperture }: Pose,
  color: string,
  scale = 1,
  tilt = 0,
) {
  const end = x + reach * scale,
    b = y + tilt * abs(reach) * scale;
  if (abs(end - x) < 1) return;
  const gradient = g.createLinearGradient(x, y, end, b);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + "00");
  path(
    g,
    [x, y, end, b - aperture * scale, end, b + aperture * scale],
    gradient,
  );
}
function globe(g: G, x: number, y: number, r: number, c: string) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, c);
  grad.addColorStop(1, c.slice(0, 7) + "00");
  box(g, x - r, y - r, 2 * r, 2 * r, grad);
}

function island(g: G, p: Pose, detail: boolean) {
  sky(g, "#bfdcd8", "#f4e8c7");
  const t = p.phase,
    co = cos(PI / 4 + 0.14 * sin(t)),
    si = sin(PI / 4 + 0.14 * sin(t));
  const at = (x: number, y: number, z: number) => [
    400 + co * x - si * y,
    291 + (si * x + co * y) * 0.44 - z,
  ];
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    palette: string[],
  ) {
    const pt = (a: number, b: number, c: number) =>
      at(x + a * w, y + b * d, z + c * h);
    path(
      g,
      [...pt(0, 1, 0), ...pt(1, 1, 0), ...pt(1, 1, 1), ...pt(0, 1, 1)],
      palette[1],
    );
    path(
      g,
      [...pt(1, 0, 0), ...pt(1, 1, 0), ...pt(1, 1, 1), ...pt(1, 0, 1)],
      palette[2],
    );
    path(
      g,
      [...pt(0, 0, 1), ...pt(1, 0, 1), ...pt(1, 1, 1), ...pt(0, 1, 1)],
      palette[0],
    );
  }
  const cream = ["#fffce6", "#ffe6bb", "#dbad85"],
    red = ["#ff8763", "#ea553b", "#a33036"],
    slate = ["#406070", "#253746", "#142538"];
  g.save();
  g.shadowColor = "#24465275";
  g.shadowBlur = 28;
  g.shadowOffsetY = 18;
  path(
    g,
    [
      ...at(-170, -170, -43),
      ...at(170, -170, -43),
      ...at(170, 170, -43),
      ...at(-170, 170, -43),
    ],
    "#689995",
  );
  g.restore();
  block(-170, -170, -43, 340, 340, 43, ["#46bbbd", "#188c9e", "#116181"]);
  if (detail)
    for (let i = 0; i < 116; i++) {
      const a = rand(i) * 306 - 157,
        b = rand(902 + i) * 320 - 160;
      path(
        g,
        [...at(a, b, 1), ...at(a + 5 + 4 * sin(t * 2 + i), b, 1)],
        "#b5fff0",
        2,
      );
    }
  block(-104, -128, 0, 198, 186, 27, ["#ffdb83", "#b2754f", "#805657"]);
  block(-99, -125, 27, 187, 172, 8, ["#a2bf76", "#758f61", "#4f7256"]);
  for (let j = 0; j < 9; j++)
    block(90 + j * 8, -34, 6, 6, 39, 4, ["#f9c98a", "#a56746", "#88543b"]);
  for (let i = 0; i < 6; i++) {
    const a = -74 + rand(i) * 30,
      b = -102 + i * 23;
    block(a, b, 35, 5, 5, 17, slate);
    for (let k = 0; k < 3; k++)
      block(
        a - 9 + k * 2,
        b - 9 + k * 2,
        48 + k * 9,
        22 - k * 4,
        22 - k * 4,
        10,
        ["#50876a", "#296456", "#194945"],
      );
  }
  for (let j = 0; j < 5; j++) {
    const a = 32 - j * 2;
    block(21 - a, -55 - a, 35 + 30 * j, a * 2, a * 2, 30, j % 2 ? red : cream);
  }
  block(-10, -86, 185, 62, 62, 7, slate);
  block(1, -75, 192, 40, 40, 26, ["#fff4a2", "#ffc042", "#ec8828"]);
  for (const a of [0, 18, 37]) {
    block(a, -37, 192, 3, 3, 26, slate);
    block(39, -75 + a, 192, 3, 3, 26, slate);
  }
  block(-5, -81, 218, 52, 52, 6, red);
  block(6, -70, 224, 30, 30, 8, red);
  block(19, -57, 232, 4, 4, 13, slate);
  for (let i = 0; i < 3; i++)
    block(52 - i * 4, -56, 45 + i * 60, 2, 10, 13, slate);
  block(-31, -9, 35, 65, 43, 32, cream);
  block(-35, -12, 67, 73, 49, 8, red);
  block(-16, 33, 35, 14, 3, 23, slate);
  const [x, y] = at(21, -55, 207);
  beam(g, x, y, p, "#fffbb5dd", 0.58, 0.16);
  globe(g, x, y, 34, "#fff2a7ad");
  const b = 116 + 9 * sin(t),
    z = 4 + 2 * cos(t * 2);
  block(-55, b, z, 62, 21, 9, red);
  block(-48, b + 2, z + 9, 48, 17, 4, cream);
  block(-22, b + 9, z + 13, 3, 3, 53, slate);
  path(
    g,
    [
      ...at(-24, b + 8, z + 64),
      ...at(-25, b + 8, z + 19),
      ...at(-53, b + 8, z + 19),
    ],
    "#fffde1",
  );
}

function noir(g: G, p: Pose, detail: boolean) {
  const t = p.phase;
  sky(g, "#080d16", "#90a5af");
  globe(g, 207, 159, 220, "#e6f5ffab");
  disk(g, 207, 159, 67, "#d4e0e4");
  for (let i = 0; i < 42; i++)
    globe(
      g,
      rand(i) * 1010 - 95 + 40 * sin(t + i * 0.13),
      95 + rand(i + 300) * 182,
      142,
      "#0b172a38",
    );
  for (let i = 0; i < 3; i++) {
    const a = [0, 450];
    for (let j = 0; j <= 800; j += 10)
      a.push(j, 301 + i * 30 + 18 * sin(j * 0.024 + i) + 12 * rand(j + i));
    path(g, [...a, 800, 450], ["#415467", "#223444", "#132432"][i]);
  }
  for (let j = 0; j < 190; j++) {
    const a = rand(j) * 800,
      b = 328 + rand(j + 91) * 130;
    box(
      g,
      a + 8 * sin(t + j),
      b,
      rand(j + 909) * 72,
      1 + rand(j) * 2,
      "#c1e0ef51",
    );
  }
  const c = "#060a10";
  path(
    g,
    [413, 383, 480, 299, 580, 275, 676, 241, 800, 215, 800, 450, 253, 450],
    c,
  );
  path(g, [492, 317, 522, 112, 569, 112, 605, 307], c);
  path(g, [493, 311, 523, 121, 532, 121, 509, 307], "#93a6ad");
  box(g, 506, 103, 79, 12, c);
  box(g, 517, 63, 58, 40, c);
  path(g, [505, 66, 546, 39, 588, 66], c);
  box(g, 544, 20, 3, 32, c);
  for (let x = 523; x < 570; x += 16) box(g, x, 70, 12, 27, "#ffc262");
  for (let i = 0; i < 3; i++) box(g, 533, 144 + 51 * i, 7, 16, "#ffbd55");
  beam(g, 546, 84, p, "#ffe4a3ef", 1, 0.14);
  globe(g, 546, 84, 80, "#ffab3980");
  if (detail)
    for (let i = 0; i < 730; i++) {
      const d = rand(i + 19),
        v = d > 0.7 ? 3 : 2,
        y = ((rand(i + 62) * 540 + (540 * v * t) / tau) % 540) - 45,
        x = ((rand(i)*1000 - y*.45 + 1000)%1000)-70;
      path(
        g,
        [x, y, x - 4 - 10 * d, y + 9 + 22 * d],
        d > 0.7 ? "#bad3dd53" : "#b2dbff33",
        0.4 + d,
      );
    }
  path(g,[0,326,63,348,92,345,123,376,159,365,211,395,271,450,0,450],c);
 for(let i=0;i<24;i++){
 const x=rand(i)*165,y=360+.28*x;
 path(g,[x,y,x-3,y-43*rand(i+61),x+4,y],c)
 }
  const vignette = g.createRadialGradient(400, 205, 143, 400, 205, 490);
  vignette.addColorStop(0, "#00000000");
  vignette.addColorStop(1, "#020609d9");
  box(g, 0, 0, 800, 450, vignette);
}

function pixel(g: G, p: Pose, detail: boolean) {
  const t = p.phase;
  const tile = (x: number, y: number, w: number, h: number, c: string) =>
    box(g, 5 * floor(x), 5 * floor(y), 5 * w, 5 * h, c);
  const navy = "#19153f",
    cream = "#ffefaf";
  [
    "#201951",
    "#39276d",
    "#654096",
    "#9956a3",
    "#dc709c",
    "#ff997c",
    "#ffd180",
  ].forEach((c, i) => tile(0, i * 8, 160, 9, c));
  for (let i = 0; i < 74; i++) {
    const a = rand(i) * 159,
      b = rand(i + 499) * 34;
    tile(a, b, 1, 1, cream);
    if (sin(t * 2 + i) > 0.92) {
      tile(a - 1, b, 3, 1, cream);
      tile(a, b - 1, 1, 3, cream);
    }
  }
  for (let j = -12; j <= 12; j++) {
    const r = floor(sqrt(144 - j * j));
    tile(48 - r, 34 + j, r * 2 + 1, 1, cream);
  }
  for (let i = 0; i < 19; i++)
    tile(
      rand(i + 32) * 167 - 8 + sin(t) * 6,
      26 + rand(i) * 18,
      5 + floor(rand(i) * 24),
      1,
      "#ffb798",
    );
  for (let i = 0; i < 160; i++) {
    const h = floor(7 + 4 * sin(i * 0.17) + 4 * sin(i * 0.08) + rand(i) * 2);
    tile(i, 58 - h, 1, h, "#714988");
    tile(i, 55 + 2 * cos(i * 0.24), 1, 5, "#473475");
  }
  tile(0, 58, 160, 32, "#382863");
  for (let i = 0; i < 235; i++) {
    const x = rand(i) * 159 + sin(t + i) * 3;
    tile(
      x,
      58 + rand(i + 480) * 32,
      2 + floor(rand(i + 11) * 6),
      1,
      abs(x - 46) < 10 + 4 * sin(i) ? "#ffb580" : i % 3 ? "#62469d" : "#9c5dba",
    );
  }
  for (let j = 77; j < 160; j++)
    tile(j, 68 - 0.23 * (j - 77) + sin(j * 0.23) * 3, 1, 50, navy);
  for (let j = 0; j < 34; j++) {
    const w = 5 + floor(j / 10);
    tile(111 - w, 25 + j, 2 * w, 1, navy);
    tile(112 - w, 25 + j, 2 * w - 2, 1, j % 14 < 7 ? "#ffdbac" : "#da526c");
    tile(110 + w - 3, 25 + j, 3, 1, j % 14 < 7 ? "#b18fb5" : "#843b74");
  }
  tile(104, 58, 15, 9, navy);
  tile(102, 23, 18, 3, navy);
  tile(105, 16, 12, 8, navy);
  for (let j = 0; j < 6; j++) tile(110 - j, 11 + j, 2 + j * 2, 1, navy);
  for (let i = 0; i < 3; i++) {
    tile(106 + 3 * i, 17, 2, 5, cream);
    tile(110, 29 + i * 11, 2, 4, navy);
  }
  for (let i = 1; i < abs(p.reach) / 5; i++) {
    const h = floor((i * p.aperture) / 620);
    tile(111 + Math.sign(p.reach) * i, 19 - h, 1, h * 2 + 1, "#fff49146");
  }
  if (detail)
    for (let i = 0; i < 15; i++) {
      const x = 123 + floor(rand(i) * 35),
        y = 42 + floor(rand(i + 42) * 10);
      tile(x, y, 1, 25, navy);
      for (let k = 0; k < 6; k++)
        tile(x - floor(k / 2), y + k, 1 + 2 * floor(k / 2), 1, navy);
    }
}

function glass(g: G, p: Pose, detail: boolean) {
  const lead = "#201c38",
    gold = "#ffd578",
    ruby = "#cd4643",
    t = p.phase;
  g.lineJoin = "round";
  function pane(points: number[], c: string, w = 5) {
    path(g, points, c);
    path(g, [...points, points[0], points[1]], lead, w);
    if (detail) {
      g.save();
      g.clip();
      const x = points[0],
        y = points[1];
      globe(g, x, y, 155, "#fffcc654");
      g.restore();
    }
  }
  const sun = ["#ffc561", "#e37236", "#f7a737", "#dc5941"];
  box(g, 0, 0, 800, 450, lead);
  for (let j = 4; j >= 0; j--) {
    const n = 24;
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        b = ((i + 1) * tau) / n;
      const at = (angle: number, r: number) => [
        400 + cos(angle) * r,
        134 + sin(angle) * r,
      ];
      const color =
        j === 4
          ? ["#165478", "#167982", "#23538a"][i % 3]
          : j === 3
            ? ["#bd4e41", "#ed8852"][i % 2]
            : sun[(i + j) % 4];
      pane(
        [
          400,
          134,
          ...at(a, [67, 128, 203, 311, 590][j]),
          ...at(b, [67, 128, 203, 311, 590][j]),
        ],
        color,
        4,
      );
    }
  }
  disk(g, 400, 134, 73, gold);
  beam(g, 400, 134, p, "#ffffdada");
  for (let i = 0; i < 8; i++) {
    const a = i * 100,
      y = 262 + 35 * cos(i * 2),
      b = 262 + 35 * cos((i + 1) * 2);
    pane(
      [a, 345, a, y, a + 100, b, a + 100, 345],
      i % 2 ? "#214b68" : "#347482",
    );
  }
  for (let i = 0; i < 4; i++) {
    const w = 22 + i * 6,
      y = 152 + 41 * i;
    pane(
      [400 - w, y, 400 + w, y, 406 + w, y + 41, 394 - w, y + 41],
      i % 2 ? ruby : "#fff0b1",
    );
  }
  pane([367, 109, 400, 76, 433, 109], ruby);
  pane([377, 109, 423, 109, 423, 150, 377, 150], "#fff4bc");
  pane([365, 150, 435, 150, 427, 162, 373, 162], lead);
  disk(g, 400, 129, 14, "#ff9e22");
  globe(g, 400, 129, 52, "#fffde59f");
  for (let j = 0; j < 5; j++) {
    for (let i = -1; i < 9; i++) {
      const a = i * 100,
        b = 309 + j * 33;
      const crest = (idx: number) => b + 14 * sin(idx * 1.7 + t + j * 0.6);
      pane(
        [
          a,
          b + 63,
          a,
          crest(i),
          a + 50,
          b - 19 + 8 * cos(t + i),
          a + 100,
          crest(i + 1),
          a + 100,
          b + 63,
        ],
        ["#288087", "#40bfb4", "#095976", "#133663"][(i + j + 4) % 4],
      );
    }
  }
  for (let i = 0; i < 2; i++) {
    g.strokeStyle = i ? gold : lead;
    g.lineWidth = i ? 3 : 28;
    g.strokeRect(i ? 14 : 0, i ? 14 : 0, i ? 772 : 800, i ? 422 : 450);
  }
  for (const x of [27, 773])
    for (const y of [27, 423])
      pane([x, y - 16, x + 16, y, x, y + 16, x - 16, y], gold, 3);
}
function cloud(g: G, p: Pose, detail: boolean) {
  const t = p.phase,
    cyan = "#6efffb",
    hot = "#ffb456";
  sky(g, "#030f1a", "#062638");
  globe(g, 425, 179, 228, "#066b825a");
  const a = 0.42 + 0.25 * sin(t),
    co = cos(a),
    si = sin(a);
  function dot(x: number, y: number, z: number, c: string, r: number) {
    const d = x * si + z * co,
      s = 800 / (880 - d);
    const px = 400 + s * (x * co - z * si),
      py = 217 + s * (0.26 * d - y);
    if (px < 0 || px > 800 || py < 0 || py > 450) return;
    g.globalAlpha = Math.min(1, s * 0.75);
    box(g, px, py, Math.max(1, r * s), Math.max(1, r * s), c);
  }
  for (let j = -30; j <= 26; j++)
    for (let i = -57; i <= 56; i++) {
      const x = i * 11,
        z = j * 11,
        rad = sqrt(x * x + z * z);
      if (rad < 95) continue;
      const w = sin(rad * 0.042 - 2 * t) + 0.6 * sin(x * 0.045 + t);
      dot(x, -123 + w * 12, z, w > 0.86 ? cyan : "#2198a8", 1.75 + w * 0.55);
    }
  for (let i = 0; i < 84; i++) {
    const u = (i * tau) / 84;
    for (let j = 0; j < 84; j++) {
      const y = j * 3 - 119,
        r =
          j < 62
            ? 65 - j * 0.48
            : j < 65
              ? 51
              : j < 76
                ? 29
                : 39 - (j - 76) * 4;
      dot(
        r * cos(u),
        y,
        r * sin(u),
        j > 64 && j < 76 ? hot : j % 15 === 0 ? "#ffffff" : cyan,
        1.6,
      );
    }
  }
  if (detail)
    for (let i = 0; i < 3; i++) {
      const y = 114 * sin(t + i * 0.48);
      for (let j = 0; j < 180; j++) {
        const u = (j * tau) / 180;
        dot(108 * cos(u), y, 108 * sin(u), i === 0 ? hot : "#407f98", 2);
      }
    }
  g.globalAlpha = 1;
  beam(g, 400, 134, p, "#ffca7977", 0.74);
  for (let i = 0; i < 550; i++) {
    const d = rand(i);
    box(
      g,
      400 + p.reach * d * 0.74,
      134 + p.aperture * (rand(i + 771) - 0.5) * d,
      1.7,
      1.7,
      hot,
    );
  }
  globe(g, 400, 134, 56, "#ffb957bb");
}

function paint(g: G, p: Pose, detail: boolean) {
  const t = p.phase;
  sky(g, "#38447d", "#ffcd8d");
  g.lineCap = "round";
  const strokes = (
    x: number,
    y: number,
    length: number,
    angle: number,
    c: string,
    w: number,
  ) => {
    const a = cos(angle) * length,
      b = sin(angle) * length;
    path(g, [x - a, y - b, x + a, y + b], c, w);
  };
  for (let i = 0; i < 2460; i++) {
    const x = rand(i) * 830 - 15,
      y = rand(i + 3421) * 310;
    const a = Math.atan2(y - 143, x - 243),
      r = Math.hypot(y - 143, x - 243);
    const dir = a + PI / 2 + sin(r * 0.04 + t) * 0.29;
    const col =
      r < 60
        ? ["#ffffbc", "#ffe57e", "#fff4c9"]
        : r < 92
          ? ["#ffbf64", "#fa9153", "#f7da77"]
          : y > 202
            ? ["#fd9a68", "#eb7970", "#efa293"]
            : ["#8296bc", "#53669d", "#8498ba", "#456299", "#aca7bd"];
    strokes(
      x + 4 * sin(t + i),
      y,
      5 + rand(i + 2) * 15,
      dir,
      col[i % col.length],
      detail ? 7 : 12,
    );
  }
  for (let i = 0; i < 3; i++) {
    const pts = [0, 305];
    for (let x = 0; x <= 800; x += 9)
      pts.push(x, 247 + i * 17 + 19 * sin(x * 0.019 + i) + rand(x + i) * 6);
    path(g, [...pts, 800, 310], ["#9b6c8a", "#76557b", "#3f4e71"][i]);
  }
  box(g, 0, 298, 800, 152, "#155576");
  for (let i = 0; i < 1530; i++) {
    const x = rand(i) * 825 - 12,
      y = rand(i + 753) * 155 + 300;
    const col =
      abs(x - 242) < 36 + rand(i + 12) * 78
        ? ["#ffcf65", "#ff9460", "#fff6a1", "#fe7245"]
        : ["#173965", "#3d85a0", "#739db1", "#264e84", "#61aca7"];
    strokes(
      x + 8 * sin(t + i),
      y + 3 * sin(2 * t + x * 0.04),
      rand(i + 150) * 15 + 3,
      0.14 * sin(i + t),
      col[i % col.length],
      3 + 4 * rand(i + 34),
    );
  }
  beam(g, 554, 112, p, "#ffffccee", 0.96, 0.06);
  path(g, [507, 316, 533, 129, 574, 129, 602, 316], "#fff2bd");
  for (let i = 0; i < 440; i++) {
    const y = rand(i) * 180 + 130,
      x = (rand(i + 236) - 0.5) * (40 + (y - 130) * 0.27);
    const red = (y > 170 && y < 214) || (y > 252 && y < 290);
    strokes(
      554 + x,
      y,
      5,
      0.04 * sin(i),
      red ? (x > 5 ? "#a33c46" : "#ee5834") : x > 9 ? "#a2a4ab" : "#fff1c7",
      5,
    );
  }
  const c = "#282947";
  box(g, 517, 124, 72, 9, c);
  box(g, 534, 97, 39, 28, c);
  box(g, 541, 102, 23, 20, "#fff389");
  path(g, [524, 98, 554, 72, 582, 98], c);
  for (let i = 0; i < 3; i++) box(g, 543, 148 + i * 44, 9, 17, c);
  path(g, [357, 382, 481, 306, 582, 290, 800, 211, 800, 450, 518, 450], c);
  for (let i = 0; i < 850; i++) {
    const x = rand(i) * 422 + 395,
      y = 363 - (x - 395) * 0.345 + rand(i + 329) * 179;
    if (y < 310 && x < 590) continue;
    strokes(
      x,
      y,
      5 + rand(i + 88) * 11,
      -0.6 * rand(i),
      ["#33555a", "#202f46", "#496b63", "#092e45", "#466674"][i % 5],
      7,
    );
  }
  if (detail)
    for (let i = 0; i < 380; i++) {
      const x = 610 + rand(i) * 200,
        y = 344 - (x - 610) * 0.44 + rand(i + 343) * 174;
      strokes(
        x,
        y,
        rand(i + 81) * 13 + 4,
        -1.1 + 0.25 * cos(t + i),
        ["#87a04f", "#d1ba52", "#496949", "#f7c557", "#fd6c3d"][i % 5],
        4,
      );
    }
}
export const materials = { island, noir, pixel, glass, cloud, paint };
export type Material = keyof typeof materials;
export function materialFrame(
  g: G,
  style: Material,
  f: number,
  spread = 100,
  texture = true,
) {
  g.save();
  materials[style](
    g,
    beaconPose(f % 120, style === "pixel" ? 4 : style === "paint" ? 2 : 1, spread),
    texture,
  );
  g.restore();
}
