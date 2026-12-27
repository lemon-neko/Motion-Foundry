import { materialFrame, materials, type Material } from "./CoastMaterials";
import { FrameCanvas, landscape, catalogRow } from "./FrameCanvas";
import { useCurrentFrame } from "remotion";
import { coast, type Finish } from "./Coast";
import type { Study } from "./study";

const materialLabels: Record<Material, string> = {
  island: "海面碎光",
  noir: "斜雨",
  pixel: "岸边松林",
  glass: "玻璃反光",
  cloud: "扫描环",
  paint: "前景草叶",
};
function isMaterial(finish: Finish | Material): finish is Material {
  return Object.hasOwn(materials, finish);
}
export const treatments = [
  [
    "CoastIsland",
    "island",
    "等距海岛",
    "Island diorama",
    "轻快 · 空间",
    "微缩 模型 积木 岛屿 等距 立体",
    "镜头小幅环绕岛台，船身随波起伏。用台阶、树木和码头交代比例，适合解释空间结构或讲小世界里的故事。",
    ["#bfdcd8", "#46bbbd", "#a2bf76", "#ea553b", "#253746"],
    ["TileCascade", "WarpDive", "DemoHelix", "DemoStairs"],
  ],
  [
    "CoastNoir",
    "noir",
    "雨夜黑片",
    "Rain noir",
    "悬疑 · 独白",
    "暗黑 黑色电影 孤独 剪影 雨幕 风暴",
    "让斜雨从观众面前掠过，远处的月亮压低亮度，塔灯保留唯一暖色。适合悬疑开场和情绪独白。",
    ["#060a10", "#223444", "#90a5af", "#ffc262"],
    ["EmberCut", "DemoFocusPull", "MotionCaptionHandoff"],
  ],
  [
    "CoastPixel",
    "pixel",
    "像素黄昏",
    "Pixel dusk",
    "怀旧 · 游戏",
    "复古 像素 游戏 低清 黄昏 8bit",
    "用 160×90 的色块排列海面和天空，每四帧更新一次星光、倒影和扫光。适合童年片段和游戏式叙事。",
    ["#19153f", "#654096", "#dc709c", "#ffb580", "#ffefaf"],
    ["WindDust", "DemoSlotChange", "LatchRhythm"],
  ],
  [
    "CoastGlass",
    "glass",
    "琉璃彩窗",
    "Stained glass",
    "庄重 · 寓言",
    "镶嵌 玻璃 彩色 马赛克 教堂",
    "以灯室为圆心切分窗格，让光束在固定的深色骨架下移动，海浪逐格起伏。适合章节序幕与寓言。",
    ["#201c38", "#cd4643", "#ffd578", "#40bfb4", "#095976"],
    ["GlassBreak", "IrisTransition", "SplitDusk"],
  ],
  [
    "CoastCloud",
    "cloud",
    "点云扫描",
    "Point scan",
    "科技 · 探索",
    "三维 透视 数字 粒子 扫描 科普",
    "让成排的光点构成海面和塔身，用三道环线显示深度。适合介绍空间感知、系统结构和数字世界。",
    ["#030f1a", "#2198a8", "#6efffb", "#ffb456"],
    ["ShockLens", "MotionAggregate", "MotionMatrix"],
  ],
  [
    "CoastPaint",
    "paint",
    "旋涡油彩",
    "Swirling paint",
    "浪漫 · 回忆",
    "绘画 印象派 油画 笔触 日落 风景",
    "天空沿日轮旋转笔触，海面用短横笔触反光，岸边草叶顺风倾斜。两帧一绘，适合回忆段落和抒情收束。",
    ["#38447d", "#8296bc", "#ff9460", "#fff6a1", "#33555a"],
    ["PaperPeel", "LayerPass", "DemoDays"],
  ],
  [
    "CoastPrint",
    "print",
    "复古套印",
    "Travel print",
    "怀旧 · 旅行",
    "纸纹 海报 颗粒 暖色 夕阳",
    "以暖色叠山和深蓝前景拉开景深，纸面颗粒保持静止。适合回忆、远行和漫长的等待。",
    ["#ffd79b", "#f57942", "#cb4033", "#23647a", "#17334a"],
    ["PaperPeel", "LayerPass", "SplitDusk"],
  ],
  [
    "CoastInk",
    "ink",
    "山水留白",
    "Ink wash",
    "安静 · 叙事",
    "东方 水墨 国风 宣纸 远山",
    "缩小主体，让远山逐层隐入雾中。朱色日轮与小印彼此呼应，留白适合承接短句。",
    ["#f4f1e4", "#c7ccc2", "#778886", "#1e2525", "#b93928"],
    ["EmberCut", "MotionCaptionHandoff", "LayerPass"],
  ],
  [
    "CoastWave",
    "wave",
    "霓虹蒸汽波",
    "Synthwave",
    "迷幻 · 音乐",
    "赛博 复古 夜景 发光 扫描线",
    "用透视网格带出前进感，切割日轮与扫描线强化电子质感。适合音乐段落和超现实空间。",
    ["#090526", "#7531ad", "#ff2485", "#fff781", "#73faff"],
    ["ShockLens", "DemoShaft", "SwingPulse"],
  ],
  [
    "CoastPaper",
    "paper",
    "层叠剪纸",
    "Cut paper",
    "温暖 · 绘本",
    "儿童 手作 纸雕 童话",
    "用投影分开纸层，让四道浪先后起伏。适合轻松的寓言与日常故事。",
    ["#ffeebb", "#f1955c", "#b04b3a", "#80d6bf", "#112f48"],
    ["WarpDive", "MotionLayers", "DemoContact"],
  ],
  [
    "CoastWood",
    "wood",
    "双色木刻",
    "Woodcut",
    "厚重 · 历史",
    "版画 雕刻 排线 印刷",
    "天空用放射刻线，海水用横向留白。每三帧更新一次，适合历史题材和章节开场。",
    ["#ffe5b5", "#ed7342", "#142f39"],
    ["EmberCut", "DemoPress", "IrisTransition"],
  ],
  [
    "CoastPop",
    "pop",
    "网点波普",
    "Pop comic",
    "夸张 · 喜剧",
    "漫画 美漫 粗描边 喜剧 爆点",
    "放大拟声词，倾斜主体，放射线聚焦光源。四帧一跳的动作适合反转和重音。",
    ["#ffdf30", "#fe3928", "#008bf2", "#fff0cb", "#161722"],
    ["WindDust", "TypeStamp", "MotionBeatImpact"],
  ],
  [
    "CoastGrid",
    "grid",
    "工程蓝图",
    "Blueprint",
    "理性 · 科普",
    "科技 机械 设计图 网格 测量",
    "用刻度、剖面和同心圆建立空间参照。适合拆解机械与解释原理，示意标注不代表实测数据。",
    ["#0c3770", "#11529a", "#9ceaff", "#d0f5ff"],
    ["ReedGlass", "TraceHandoff", "MotionMatrix"],
  ],
  [
    "CoastSwiss",
    "swiss",
    "几何字排",
    "Graphic poster",
    "鲜明 · 宣言",
    "瑞士 平面 海报 大字 极简",
    "用圆、斜切面和大字建立主次，灯塔简化为几何符号。适合标题、数字和观点开场。",
    ["#ede7d7", "#fe3928", "#161722"],
    ["ReedGlass", "TypeRoll", "DemoSlotChange"],
  ],
] as const;
export const styleInfo = new Map<string, (typeof treatments)[number]>(
  treatments.map((row) => [row[0], row]),
);
export function drawStyle(
  g: CanvasRenderingContext2D,
  finish: Finish | Material,
  frame: number,
  spread = 100,
  texture = true,
) {
  if (isMaterial(finish)) materialFrame(g, finish, frame, spread, texture);
  else coast(g, finish, frame, spread, texture);
}
export function StyleFrame({
  finish,
  frame,
  spread = 100,
  texture = true,
}: {
  finish: Finish | Material;
  frame: number;
  spread?: number;
  texture?: boolean;
}) {
  return (
    <FrameCanvas
      frame={frame}
      paint={(g, f) => drawStyle(g, finish, f, spread, texture)}
    />
  );
}
export const styleStudies: Study[] = treatments.map(
  ([id, finish, title, name, mood, tags, note]) => {
    const textured =
      isMaterial(finish) || ["print", "ink", "wood", "wave"].includes(finish);
    return {
      id,
      group: "视觉风格",
      title,
      name,
      note,
      tags: mood + " " + tags,
      ...landscape,
      poster: 46,
      file: isMaterial(finish) ? "CoastMaterials.ts" : "StyleStudies.tsx",
      defaults: textured ? { spread: 100, texture: true } : { spread: 100 },
      ranges: { spread: { min: 40, max: 160, label: "光束开角", unit: "%" } },
      switches: textured
        ? { texture: isMaterial(finish) ? materialLabels[finish] : "表面纹理" }
        : undefined,
      cues: [
        [0, "向右"],
        [30, "收光"],
        [60, "向左"],
        [90, "回转"],
      ],
      component: function StyleClip(v) {
        return (
          <StyleFrame
            finish={finish}
            frame={useCurrentFrame()}
            spread={Number(v.spread ?? 100)}
            texture={v.texture !== false}
          />
        );
      },
    };
  },
);

export const styleEntries = styleStudies.map(catalogRow);
