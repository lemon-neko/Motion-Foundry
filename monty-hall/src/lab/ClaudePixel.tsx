import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { glide } from "../motion/presets";
import { assembleT, bobCells, isBlink, quantize, scatterVector, steppedIndex } from "../motion/pixel";
import type { Study } from "./study";

// ClaudePixel — a pixel buddy assembled block by block, then waving on the beat.
// Expression problem: give the mechanism library a character the viewer meets
// first and reads at a glance. Motion is stepped (6 poses/s) and every block
// lands on whole cells, so neighbouring frames stay crisp on any screen size.
// Sprite follows the classic orange pixel-invader silhouette the user picked
// as the prototype: flat wide head, side ear bumps, square eyes, three legs.
// One coral colour only; the eyes are holes in the silhouette.
const U = 22; // one pixel cell, in canvas units
const INK = "#17121c", CREAM = "#ffeedd", CORAL = "#e87857";
const STAR = "#ffd166";
type Block = { x: number; y: number; w: number; h: number; c: string };
const B = (x: number, y: number, w: number, h: number, c: string): Block => ({ x, y, w, h, c });

type Mood = "idle" | "blink" | "happy";
type ArmPose = "rest" | "wave" | "cheer";

function robotBlocks(mood: Mood, arm: ArmPose, waveStep: number): Block[] {
  const blocks: Block[] = [];
  // Head and body: stepped tiers widening from the flat top, one coral mass.
  blocks.push(
    B(4, 0, 14, 1, CORAL), B(2, 1, 18, 2, CORAL), B(2, 3, 18, 5, CORAL),
    B(2, 8, 18, 3, CORAL), B(3, 11, 16, 1, CORAL),
  );
  // Ear bumps. On wave the right ear rises into an arm with a swaying hand;
  // on bounce both ears rise and the legs tuck one cell.
  const sway = Math.floor(waveStep / 2) % 2;
  blocks.push(arm === "cheer" ? B(0, 1, 2, 4, CORAL) : B(0, 3, 2, 2, CORAL));
  if (arm === "wave") {
    blocks.push(
      B(20, 1, 2, 4, CORAL), B(19 + sway, 0, 3, 1, CORAL),
      B(19 + sway, -1, 1, 1, CORAL), B(21 + sway, -1, 1, 1, CORAL),
    );
  } else {
    blocks.push(arm === "cheer" ? B(20, 1, 2, 4, CORAL) : B(20, 3, 2, 2, CORAL));
  }
  // Three dangling legs.
  const legH = arm === "cheer" ? 2 : 3;
  blocks.push(B(3, 12, 3, legH, CORAL), B(9, 12, 4, legH, CORAL), B(16, 12, 3, legH, CORAL));
  // Square eyes; a blink closes them to a one-cell line.
  if (mood === "blink") {
    blocks.push(B(5, 6, 2, 1, INK), B(15, 6, 2, 1, INK));
  } else {
    blocks.push(B(5, 5, 2, 2, INK), B(15, 5, 2, 2, INK));
  }
  return blocks.sort((a, b) => a.y - b.y || a.x - b.x);
}

export function ClaudePixel(props: Record<string, unknown> = {}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const energy = Math.min(140, Math.max(40, Number(props.energy ?? 100))) / 100;
  const sparkle = props.sparkle !== false;
  const accent = typeof props.accent === "string" ? props.accent : "#ff8b5a";
  const step = steppedIndex(frame, fps, 6);

  const assembleRaw = glide(frame, 0, 35);
  const assemble = quantize(assembleRaw, 0.2);
  const phase: "assemble" | "idle" | "wave" | "bounce" =
    frame < 36 ? "assemble" : frame < 72 ? "idle" : frame < 120 ? "wave" : "bounce";
  const mood: Mood =
    phase === "wave" || phase === "bounce" ? "happy" : isBlink(step) && phase === "idle" ? "blink" : "idle";
  const arm: ArmPose = phase === "wave" ? "wave" : phase === "bounce" ? "cheer" : "rest";

  const bob = phase === "assemble" ? 0 : Math.round(bobCells(step) * energy);
  let bounce = 0;
  if (phase === "bounce") {
    const local = ((frame - 120) % 24) / 24;
    const q = Math.floor(local * 4) / 4;
    bounce = -Math.round(Math.abs(Math.sin(Math.PI * q)) * 2 * energy);
  }
  const originX = 118, originY = 300 + (bob + bounce) * U;
  const blocks = robotBlocks(mood, arm, step);

  const sparkles: Block[] = [];
  if (sparkle && (phase === "wave" || phase === "bounce")) {
    const spots: Array<[number, number]> = [[-2, 3], [23, 2], [-3, 9], [24, 10], [10, -3]];
    spots.forEach(([sx, sy], i) => {
      if ((step + i) % 3 === 0) return;
      sparkles.push(B(sx, sy, 1, 1, STAR), B(sx + (i % 2 ? 1 : -1), sy + 1, 1, 1, STAR));
    });
  }

  const barCells = 24;
  const filled = Math.round((frame / 179) * barCells);

  return (
    <AbsoluteFill style={{ background: "#17121c", color: CREAM, fontFamily: "ui-monospace, monospace" }}>
      <svg viewBox="0 0 720 960" width="100%" height="100%" shapeRendering="crispEdges">
        {/* starfield dots on a regular lattice */}
        {Array.from({ length: 12 }, (_, r) =>
          Array.from({ length: 9 }, (_, c) => (
            <rect key={`${r}-${c}`} x={40 + c * 80 + (r % 2) * 40} y={40 + r * 80} width="4" height="4" fill="#ffffff" opacity={(r * 9 + c) % 5 === 0 ? 0.5 : 0.14} />
          )),
        )}
        <rect x="24" y="24" width="672" height="912" fill="none" stroke={INK} strokeWidth="4" />
        {/* ground shadow follows the hover height */}
        <ellipse cx="360" cy="700" rx={175 + bounce * 18} ry="20" fill="#000000" opacity={0.35 + bounce * 0.05} />
        <g transform={`translate(${originX} ${originY})`}>
          {blocks.map((b, i) => {
            const t = assembleT(i, blocks.length, assemble);
            const [dx, dy] = scatterVector(i);
            const off = (1 - t) * 9;
            const x = Math.round(b.x + dx * off) * U;
            const y = Math.round(b.y + dy * off) * U;
            return <rect key={i} x={x} y={y} width={b.w * U} height={b.h * U} fill={b.c} />;
          })}
          {assemble >= 1 && sparkles.map((b, i) => (
            <rect key={`s${i}`} x={b.x * U} y={b.y * U} width={U} height={U} fill={b.c} opacity={0.9} />
          ))}
        </g>
        <g fontSize="17" letterSpacing="3" fill={accent}>
          <text x="48" y="72">MF / PIXEL 01</text>
          <text x="672" y="72" textAnchor="end">{String(frame).padStart(3, "0")} F</text>
        </g>
        <text x="48" y="872" fontSize="30" letterSpacing="2" fill={CREAM}>PIXEL BUDDY</text>
        <text x="672" y="872" textAnchor="end" fontSize="17" fill="#b8a89b">
          {phase === "assemble" ? "ASSEMBLE" : phase === "idle" ? "READY" : phase === "wave" ? "HELLO" : "BOUNCE"}
        </text>
        {Array.from({ length: barCells }, (_, i) => (
          <rect key={i} x={48 + i * 26} y={896} width="18" height="10" fill={i < filled ? accent : "#3a3340"} />
        ))}
      </svg>
    </AbsoluteFill>
  );
}

export const claudePixelStudy: Study = {
  id: "ClaudePixel",
  title: "像素伙伴",
  name: "Pixel buddy",
  note: "橙色像素块先散开，再归位成经典像素外星客轮廓：待机时眨眼，右侧耳凸抬起挥手，最后双耳上举随节拍弹跳。动作以每秒 6 格步进，逐帧不糊边。",
  file: "ClaudePixel.tsx",
  group: "动态效果",
  width: 720,
  height: 960,
  fps: 30,
  durationInFrames: 180,
  poster: 96,
  cues: [[0, "聚合"], [48, "待机"], [96, "挥手"], [140, "节拍"]],
  defaults: { energy: 100, sparkle: true },
  ranges: { energy: { min: 40, max: 140, unit: "%", label: "活泼度" } },
  switches: { sparkle: "像素火花" },
  component: ClaudePixel,
};
