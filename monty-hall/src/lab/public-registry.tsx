import { opticalStudies } from "./OpticalStudies";
import { styleStudies } from "./StyleStudies";
import { fields } from "./FieldStudies";
import { samples } from "./MotionSamples";
import { neutralStudies } from "./NeutralEffects";
import { mechanisms, palette, cues, scene, defaults } from "./Mechanisms";
import { StableCamera, BeatImpact, CaptionHandoff } from "./Studies";
import { claudePixelStudy } from "./ClaudePixel";
import type { Study } from "./study";

const portrait = { width: 720, height: 960, fps: 60, durationInFrames: 252 };
const patterns: Study[] = mechanisms.map(([id, title, note, name], i) => ({
  ...portrait,
  id,
  title,
  note,
  name,
  group: "机制",
  file: "Mechanisms.tsx",
  component: scene(i),
  defaults: { ...defaults, accent: palette[i] },
  cues: cues[i],
  poster: [79, 117, 164, 98, 158][i],
  countLabel: ["每边点数", "路径数量", "方阵边长", "每边点数", "层数"][i],
}));
const camera = {
  ...portrait,
  group: "镜头" as const,
  file: "Studies.tsx",
  defaults: {},
};
// Public registry is an explicit selection of independent demonstrations.
const candidates: Study[] = [
  ...samples,
  ...styleStudies,
  ...opticalStudies,
  ...fields,
  ...neutralStudies,
  ...patterns,
  claudePixelStudy,
  {
    ...camera,
    id: "MotionStableCamera",
    title: "稳定跟拍",
    name: "Tracking",
    component: StableCamera,
    note: "盯住竖虚线。柱体持续变化，镜头只跟随预先指定的两个位置。",
    poster: 126,
    cues: [
      [60, "启程"],
      [114, "移焦"],
      [168, "停稳"],
    ],
  },
  {
    ...camera,
    id: "MotionBeatImpact",
    title: "关键落拍",
    name: "Impact",
    component: BeatImpact,
    note: "关注强拍前的停顿。短暂推进后，让扫光和镜头分别回落。",
    poster: 110,
    cues: [
      [92, "蓄力"],
      [110, "峰值"],
      [152, "回落"],
    ],
  },
  {
    ...camera,
    id: "MotionCaptionHandoff",
    title: "字幕交接",
    name: "Handoff",
    component: CaptionHandoff,
    note: "视线留在同一块区域。旧句先退场，留一点空隙再读下一句。",
    poster: 117,
    cues: [
      [96, "淡出"],
      [105, "留白"],
      [114, "接棒"],
    ],
  },
];

const approved = [
  "DollyLock", "TileCascade", "DepthKnot", "ArmTrace", "TypeFlex", "CrossBeat",
  "GlassBreak", "PaperPeel", "EmberCut", "WarpDive", "ShockLens", "ReedGlass", "WindDust",
  "CoastIsland", "CoastNoir", "CoastPixel", "CoastGlass", "CoastCloud", "CoastPaint",
  "CoastPrint", "CoastInk", "CoastWave", "CoastPaper", "CoastWood", "CoastPop", "CoastGrid", "CoastSwiss",
  "LayerPass", "SplitDusk", "Alloy", "SeedGrid", "TypeRoll", "SwingPulse",
  "DemoFocusPull", "DemoHelix", "DemoShaft", "DemoSlotChange", "DemoPress", "DemoFlip", "DemoContact", "DemoTransport", "DemoDays", "DemoStairs",
  "MacroDive", "TypeStamp", "TraceHandoff", "DropRipple", "LatchRhythm", "CrackBloom",
  "IrisTransition", "BeatSync", "MotionAggregate", "MotionBranch", "MotionMatrix",
  "MotionWave", "MotionLayers", "ClaudePixel", "MotionStableCamera", "MotionBeatImpact", "MotionCaptionHandoff",
];
export const publicRegistry: Study[] = approved.map((id) => {
  const entry = candidates.find((study) => study.id === id);
  if (!entry) throw new Error(`Missing approved study ${id}`);
  return entry;
});
