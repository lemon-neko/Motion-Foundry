// Display the existing frame samplers in isolation, without film timing or art.
// Use a 640x440 canvas; call with any absolute frame in [0,89].
import { focusPull } from "../motion/focus-pull.mjs";
import { press } from "../motion/press.mjs";
import { slotChange } from "../motion/slot-change.mjs";
import { helix } from "../motion/helix-view.js";
import { glide } from "../motion/presets.ts";
import * as samplers from "../motion/frame-samplers.mjs";
export function preview(g, id, f) {
  const orange = "#ff8050",
    cream = "#ffe8bf",
    mint = "#83e3ce";
  function rect(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function disc(x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  function label(s, x, y, size, c) {
    g.fillStyle = c;
    g.font = "800 " + size + "px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(s, x, y);
  }
  g.save();
  rect(0, 0, 640, 440, "#101827");
  if (id === "focusPull") {
    g.transform(
      ...focusPull(
        [320, 220],
        [320, 220],
        4.2,
        1,
        glide(f, 9, 78),
        0.45 * (1 - glide(f, 9, 78)),
      ),
    );
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 9; j++)
        disc(
          32 + i * 48,
          28 + j * 48,
          16,
          i === 6 && j === 4 ? orange : "#486082",
        );
    disc(320, 220, 6, cream);
  } else if (id === "helix") {
    const project = helix(0.27 + 1.3 * glide(f, 33, 82), f * 0.032, 138, 32);
    for (let i = -32; i < 32; i++) {
      const [x, y] = project(i, 172);
      disc(320 + x, 220 + y, 14, i < 0 ? orange : mint);
    }
  } else if (id === "shaft") {
    const s = samplers.shaft(f * 2.7);
    g.translate(320, 220);
    g.rotate(s.roll);
    g.scale(0.68, 0.68);
    g.translate(-270, -480);
    for (const { y } of s.floors)
      for (const x of [-420, 380]) rect(x, y, 580, 12, "#7897c6");
    rect(250, s.y, 39, 64, orange);
  } else if (id === "slotChange") {
    const p = slotChange(f - 28, 14, 7, 12);
    label("信号", 254, 220, 92, cream);
    g.save();
    g.globalAlpha = p.old;
    g.translate(413, 220 + 110 * p.drop);
    g.rotate(p.rotation);
    label("？", 0, 0, 100, orange);
    g.restore();
    g.globalAlpha = p.next;
    label("！", 413, 220 + 110 * p.offset, 100, mint);
  } else if (id === "press") {
    const p = press(f, 38, 50);
    g.translate(320, 220 + p.contact * 10);
    g.rotate(-0.12);
    rect(-159, -114, 318, 228, cream);
    for (let i = 0; i < 5; i++)
      rect(-122, -72 + i * 33, i > 2 ? 95 : 235, 9, "#c9a57d");
    if (p.marked) {
      g.strokeStyle = "#db4828";
      g.lineWidth = 7;
      g.strokeRect(6, 4, 115, 75);
      label("已阅", 64, 42, 41, "#db4828");
    }
    g.globalAlpha = p.visibility;
    g.translate(64, 42 - p.height * 186);
    g.scale(p.scale, p.scale);
    rect(-66, -50, 132, 94, "#ab3828");
    disc(0, -5, 37, orange);
  } else if (id === "flip") {
    const p = samplers.flip(f, 18, 48);
    g.translate(320, 220);
    g.rotate(p.a);
    g.scale(p.zoom, p.zoom);
    disc(0, 0, 146, mint);
    rect(-160, 0, 320, 164, "#101827");
    disc(0, 0, 54, orange);
    rect(-230, -3, 460, 6, cream);
  } else if (id === "contact") {
    const [a, b] = samplers.contact((f - 38) / 2);
    rect(326 + 42 * b, 125, 26, 190, mint);
    disc(140 + 142 * a, 220, 44, orange);
  } else if (id === "transport") {
    for (let i = 0; i < 38; i++) {
      const v = samplers.transport(f, i / 37, 43, [
        [0, 0],
        [10, 1],
        [24, 0],
        [33, 1],
        [39, 0],
      ]);
      disc(
        42 + i * 15,
        220 + 85 * Math.sin(i * 0.18),
        v ? 13 : 6,
        v ? mint : "#466783",
      );
    }
  } else if (id === "days") {
    for (let i = 0; i < 65; i++) {
      const p = samplers.days(i, 65, f / 90);
      g.save();
      g.translate(320 + p.x * 230, 220 + p.y * 245);
      g.rotate(p.r);
      g.globalAlpha = p.o;
      rect(-22 * p.z, -30 * p.z, 44 * p.z, 60 * p.z, i % 4 ? cream : orange);
      g.restore();
    }
  } else if (id === "stairs") {
    for (let i = 0; i < 6; i++) {
      const p = samplers.stairs(i, 6, glide(f, 5, 78));
      rect(p.x / 2 - 40, p.y * 0.6, 80, 38, i % 2 ? mint : cream);
    }
  }
  g.restore();
}
