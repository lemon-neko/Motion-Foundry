import {sampleEntries} from "../src/lab/MotionSamples";
import { opticalEntries } from "../src/lab/OpticalStudies";
import { styleEntries } from "../src/lab/StyleStudies";
import { fieldEntries } from "../src/lab/FieldStudies";
import { publicRegistry as registry } from "../src/lab/public-registry";
import type { Study } from "../src/lab/study";
import { restore, propsFor } from "./session";

// The browser catalog is intentionally independent of the render compositions.
// A new film does not automatically become a browsing category or a card.
const entries = [
  ...styleEntries,
  fieldEntries[0],
  ...opticalEntries,
  ...fieldEntries.slice(1),
  [
    "MacroDive",
    "运镜",
    "微距推拉",
    "Macro dive",
    "推近 放大 拉回 网格 缩放 变焦",
  ],
  ["MotionStableCamera", "运镜", "稳定跟拍", "Tracking shot", "跟随 平移"],
  [
    "TraceHandoff",
    "转场",
    "回拉接线",
    "Pull-back reveal",
    "拉回 运镜 曲线 接力",
  ],
  [
    "IrisTransition",
    "转场",
    "穿孔换景",
    "Iris match",
    "圆形 匹配剪辑 遮罩 视差 推镜",
  ],
  ["DropRipple", "动态效果", "落水涟漪", "Drop ripple", "水滴 水波 波纹"],
  ["CrackBloom", "动态效果", "裂纹生长", "Fracture", "裂开 折线 分支"],
  ["MotionAggregate", "动态效果", "粒子聚合", "Assembly", "汇聚 点阵"],
  ["MotionBranch", "动态效果", "路径分流", "Routing", "分叉 轨迹"],
  ["MotionWave", "动态效果", "波纹扩散", "Propagation", "传播 延迟"],
  [
    "ClaudePixel",
    "动态效果",
    "像素伙伴",
    "Pixel buddy",
    "像素 机器人 角色 聚合 挥手 节拍 二次元",
  ],
  ["MotionMatrix", "图形演示", "矩阵定位", "Intersection", "网格 交点"],
  ["MotionLayers", "图形演示", "切片展开", "Separation", "分层 剥离"],
  [
    "TypeStamp",
    "文字动效",
    "大字回贴",
    "Type stamp",
    "文字 放大 重音 归位",
  ],
  ["MotionCaptionHandoff", "文字动效", "字幕交接", "Text handoff", "文字 交替"],
  [
    "BeatSync",
    "声画节奏",
    "词拍联动",
    "Word to beat",
    "关键词 对齐 吸附 声音 卡点",
  ],
  ["LatchRhythm", "声画节奏", "逐拍扣合", "Beat lock", "卡点 音效 扣合"],
  ["MotionBeatImpact", "声画节奏", "关键落拍", "Beat impact", "卡点 重拍 节拍"],
  ...sampleEntries,
] as const;
export const catalog = entries.map(([id, group, title, name, tags]) => {
  const study = registry.find((s) => s.id === id);
  if (!study) throw new Error("Unknown mechanism: " + id);
  return { ...study, title, group, name, tags } satisfies Study & {
    tags: string;
  };
});
export const groups = [...new Set(catalog.map((s) => s.group))];
export function filterCatalog(group: string, query: string) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return catalog.filter((s) => {
    if (group && group !== s.group) return false;
    const text = [s.title, s.name, s.group, s.tags].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
export function restoreMechanism(hash: string) {
  const session = restore(hash);
  const { id } = session.study;
  const { frame } = session;
  const study: Study | undefined = catalog.find((s) => s.id === id);
  if (!study)
    return {
      study: catalog[0] as Study,
      frame: 0,
      pinned: false,
      values: { ...catalog[0].defaults },
    };
  return { ...session, study, frame, values: propsFor(study, session.values) };
}
