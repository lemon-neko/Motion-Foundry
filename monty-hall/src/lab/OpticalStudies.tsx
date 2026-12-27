import { FrameCanvas, landscape, catalogRow } from "./FrameCanvas";
import { useCurrentFrame } from "remotion";
import { drawStyle, styleInfo, treatments } from "./StyleStudies";
import { optical, type Mode } from "./OpticalScenes";
import type { Study } from "./study";

const styles = Object.fromEntries(
  treatments.map(([id, , title]) => [id, title]),
);
type StyleId = (typeof treatments)[number][0];
type Definition = [
  string,
  Mode,
  string,
  string,
  string,
  string,
  StyleId,
  StyleId | null,
  string,
  number,
  number,
  number,
  string,
  number,
  Study["cues"],
];
const definitions: Definition[] = [
  [
    "TileCascade",
    "tiles",
    "翻片接力",
    "Tile cascade",
    "卡片 波浪 翻转 马赛克 分格",
    "从左上角起逐格翻面，前镜缩到侧边时，后镜从另一面展开。减少列数能看清折面和波前。",
    "CoastIsland",
    "CoastPixel",
    "横向分格",
    4,
    18,
    10,
    "列",
    42,
    [
      [18, "起翻"],
      [42, "换面"],
      [66, "拼合"],
      [84, "回程"],
    ],
  ],
  [
    "GlassBreak",
    "shards",
    "碎屏穿透",
    "Glass break",
    "破碎 玻璃 裂纹 崩解 碎片 冲击 Voronoi",
    "让前镜先开裂，碎片各自带着原画面向外翻飞。适合情绪突然爆发，下一镜的主体尽量靠近冲击中心。",
    "CoastGlass",
    "CoastNoir",
    "飞散距离",
    220,
    700,
    480,
    "px",
    39,
    [
      [30, "起裂"],
      [36, "破开"],
      [42, "飞散"],
      [66, "落定"],
    ],
  ],
  [
    "PaperPeel",
    "peel",
    "斜角揭页",
    "Paper peel",
    "翻页 撕纸 纸张 折叠 卷边 回忆",
    "观察纸背的镜像和投影。适合从现场揭开回忆，卷边越宽，原画面在背面留下的细节越多。",
    "CoastPrint",
    "CoastInk",
    "卷边宽度",
    70,
    210,
    140,
    "px",
    42,
    [
      [30, "起角"],
      [42, "过中线"],
      [58, "揭开"],
    ],
  ],
  [
    "EmberCut",
    "burn",
    "灼边换景",
    "Ember wipe",
    "烧纸 火焰 烧蚀 溶解 噪声 燃烧",
    "热边先压暗纸面，再透出下一镜。降低起伏会让火线更平整，适合时间跳跃或记忆消退。",
    "CoastWood",
    "CoastWave",
    "边缘起伏",
    40,
    150,
    110,
    "%",
    42,
    [
      [33, "引燃"],
      [42, "烧穿"],
      [53, "熄灭"],
    ],
  ],
  [
    "WarpDive",
    "vortex",
    "旋涡穿梭",
    "Vortex dive",
    "漩涡 旋转 穿越 变焦 扭曲 运镜",
    "中心先卷入下一镜，边缘稍后跟上。两镜主体位置接近时能保留视线，减小扭角可缓和旋转感。",
    "CoastPaper",
    "CoastCloud",
    "最大扭角",
    60,
    230,
    148,
    "°",
    45,
    [
      [32, "推入"],
      [42, "交接"],
      [53, "展开"],
    ],
  ],
  [
    "ShockLens",
    "pulse",
    "冲击折射",
    "Shock lens",
    "空气 冲击波 震荡 能量 色散",
    "亮度先升高，随后波前扭曲原画的轮廓，中心先恢复清晰。适合重音或碰撞瞬间。",
    "CoastWave",
    null,
    "折射强度",
    15,
    80,
    47,
    "px",
    54,
    [
      [24, "蓄力"],
      [31, "亮度峰值"],
      [54, "扩散"],
      [88, "复原"],
    ],
  ],
  [
    "ReedGlass",
    "flute",
    "长虹玻璃",
    "Reeded glass",
    "毛玻璃 棱镜 折射 玻璃 色散 扫光",
    "一排柱面透镜扫过字形，画面左右保持可读。加宽棱面会减少重复切片，适合标题揭示。",
    "CoastSwiss",
    null,
    "棱面宽度",
    18,
    68,
    42,
    "px",
    60,
    [
      [31, "入画"],
      [60, "过中线"],
      [91, "退出"],
    ],
  ],
  [
    "WindDust",
    "dust",
    "风化重组",
    "Wind drift",
    "粒子 飘散 沙化 粉碎 消失 重组",
    "画面从左侧逐块解体，每颗粒子沿用脱落位置的颜色。保留右侧轮廓作为参照，再让碎屑沿原路返回。",
    "CoastPop",
    null,
    "风力位移",
    80,
    360,
    210,
    "px",
    43,
    [
      [26, "剥离"],
      [46, "吹散"],
      [63, "悬停"],
      [105, "重组"],
    ],
  ],
];

export const opticalStudies: Study[] = definitions.map(
  ([
    id,
    mode,
    title,
    name,
    tags,
    note,
    source,
    target,
    label,
    min,
    max,
    amount,
    unit,
    poster,
    cues,
  ]) => {
    const choices: NonNullable<Study["choices"]> = {
      source: { label: target ? "前镜画风" : "画面风格", options: styles },
    };
    if (target) choices.target = { label: "后镜画风", options: styles };
    return {
      id,
      group: target ? "转场" : "动态效果",
      title,
      name,
      tags,
      note,
      file: mode === "tiles" ? "TileFlip.ts" : "OpticalScenes.ts",
      ...landscape,
      poster,
      cues,
      defaults: target ? { amount, source, target } : { amount, source },
      choices,
      ranges: { amount: { label, min, max, unit } },
      component: function Composite(v) {
        const first =
          styleInfo.get(String(v.source ?? source)) ?? styleInfo.get(source)!;
        const last = target
          ? (styleInfo.get(String(v.target ?? target)) ??
            styleInfo.get(target)!)
          : null;
        const value = Number(v.amount ?? amount);
        return (
          <FrameCanvas
            frame={useCurrentFrame()}
            paint={(g, f, layer) => {
              const a = layer(0),
                b = last ? layer(1) : a;
              drawStyle(a, first[1], f);
              if (last) drawStyle(b, last[1], f);
              optical(g, a, b, mode, f, value);
            }}
          />
        );
      },
    };
  },
);
export const opticalEntries = opticalStudies.map(catalogRow);
