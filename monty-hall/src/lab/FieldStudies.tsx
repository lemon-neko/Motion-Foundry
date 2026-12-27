import { useMemo } from "react";
import { FrameCanvas, catalogRow, landscape } from "./FrameCanvas";
import { crossBeat } from "../motion/kinetics";
import * as kinetic from "./KineticScenes";
import { Audio, useCurrentFrame } from "remotion";
import { clickTrack } from "../motion/wav";
import { strikes } from "../motion/fields";

import type { Study } from "./study";
import * as original from "./FieldScenes";
const scenes = { ...original, ...kinetic };
function events(key: string, value: number) {
  if (key === "polybeat") return crossBeat(value);
  if (key === "rhythm") {
    const beats = strikes(value);
    return {
      strong: beats.filter((_, i) => i % 2 === 0),
      weak: beats.filter((_, i) => i % 2 === 1),
    };
  }
  return null;
}

const definitions = [
  [
    "DollyLock",
    "dolly",
    "运镜",
    "反向变焦",
    "Dolly zoom",
    "希区柯克 推轨 眩晕 透视 空间",
    "球体尺寸保持不变，摄影机推进时同步缩短焦距，远端拱门向中心收缩。适合表现突然的不安。",
    "推进行程",
    100,
    425,
    360,
    "单位",
    33,
    [
      [12, "推进"],
      [30, "拉开纵深"],
      [48, "停驻"],
      [72, "回撤"],
    ],
  ],
  [
    "DepthKnot",
    "knot",
    "动态效果",
    "流光绳结",
    "Light knot",
    "三维 立体 曲线 环绕 深度 遮挡",
    "沿曲线改变管径，按深度逐段绘制。观察交叉处的遮挡如何随转动改变。",
    "起伏次数",
    1,
    11,
    6,
    "次",
    49,
    [
      [8, "正面"],
      [26, "侧面"],
      [49, "交叠"],
    ],
  ],
  [
    "ArmTrace",
    "trace",
    "图形演示",
    "双臂绘迹",
    "Harmonic trace",
    "数学 轨迹 曲柄 谐波 花瓣",
    "两根转臂反向旋转，端点画出闭合曲线。提高内臂转速，观察花瓣数量。",
    "转速倍数",
    2,
    9,
    5,
    "倍",
    37,
    [
      [0, "起点"],
      [30, "四分之一圈"],
      [60, "半圈"],
      [90, "回转"],
    ],
  ],
  [
    "TypeFlex",
    "stretch",
    "文字动效",
    "弹性字宽",
    "Elastic type",
    "文字 波浪 挤压 拉伸 排版",
    "三行字的两端保持不动，某个字母变宽，邻字就为它让出空间。适合短标题。",
    "伸展增量",
    50,
    500,
    340,
    "%",
    39,
    [
      [0, "起始"],
      [40, "传递"],
      [80, "错位"],
    ],
  ],
  [
    "CrossBeat",
    "polybeat",
    "声画节奏",
    "双轨复节奏",
    "Polyrhythm",
    "节拍 卡点 三对二 节奏 鼓点",
    "左轨每圈两拍，右轨可分三到七拍。音画共用帧表，重合时只播放重音。",
    "右轨拍数",
    3,
    7,
    3,
    "拍",
    20,
    [
      [0, "同拍"],
      [20, "右轨"],
      [30, "左轨"],
      [60, "同拍"],
    ],
  ],
  [
    "LayerPass",
    "parallax",
    "运镜",
    "山谷横移",
    "Layered parallax",
    "视差 多层 景深 跟拍",
    "固定视线在日轮上。远山轻移，近处树梢快速扫过。把行程调到零作对照。",
    "横移行程",
    0,
    280,
    190,
    "px",
    31,
    [
      [6, "起步"],
      [30, "掠过"],
      [48, "停驻"],
    ],
  ],
  [
    "SplitDusk",
    "shutters",
    "转场",
    "昼夜交错",
    "Staggered shutters",
    "百叶窗 遮罩 切片 换景",
    "让日月共用轮廓。相邻遮罩从上下两侧交错进入，最后一列合上才切完夜景。",
    "切片数量",
    3,
    25,
    13,
    "列",
    32,
    [
      [6, "开合"],
      [32, "交错"],
      [58, "入夜"],
    ],
  ],
  [
    "Alloy",
    "liquid",
    "动态效果",
    "液态金属",
    "Liquid metal",
    "流体 融合 黏连 高光 metaballs",
    "看两滴之间的间隙。轮廓先接通，高光再沿表面滑动。调整间距可改变分离时长。",
    "分离半径",
    110,
    240,
    190,
    "px",
    21,
    [
      [0, "分散"],
      [21, "黏合"],
      [30, "汇合"],
      [60, "分离"],
    ],
  ],
  [
    "SeedGrid",
    "seeds",
    "图形演示",
    "方阵开花",
    "Phyllotaxis",
    "点阵 黄金角 叶序 螺旋 重排",
    "跟住左上角的橙点。它先进入花心，余下的点依次按黄金角排布，数量不变。",
    "每边点数",
    9,
    31,
    19,
    "点",
    58,
    [
      [6, "方阵"],
      [30, "重排"],
      [58, "成形"],
    ],
  ],
  [
    "TypeRoll",
    "drum",
    "文字动效",
    "滚筒排字",
    "Type cylinder",
    "字轮 立体 透视 动态排版",
    "观察中间一行。字母接近上下边缘时压扁，回到正面时恢复字高。延迟设为零可同步翻动。",
    "列间延迟",
    0,
    4,
    3,
    "帧",
    55,
    [
      [0, "正面"],
      [29, "错列"],
      [59, "对齐"],
    ],
  ],
  [
    "SwingPulse",
    "rhythm",
    "声画节奏",
    "反拍摇摆",
    "Swing timing",
    "节拍 音效 延迟 切分 律动",
    "橙球固定在正拍，绿球随偏移推迟。打开声音，对比零帧的均分和五帧的长短拍。",
    "弱拍延迟",
    0,
    6,
    5,
    "帧",
    26,
    [
      [6, "正拍"],
      [26, "弱拍"],
      [36, "下一拍"],
    ],
  ],
] as const;
export const fields: Study[] = definitions.map(
  ([
    id,
    key,
    group,
    title,
    name,
    tags,
    note,
    label,
    min,
    max,
    amount,
    unit,
    poster,
    cues,
  ]) => ({
    id,
    group,
    title,
    name,
    tags,
    note,
    file: key in kinetic ? "KineticScenes.ts" : "FieldScenes.ts",
    ...landscape,
    poster,
    cues,
    defaults: { amount },
    ranges: { amount: { min, max, label, unit } },
    sound: !!events(key, amount),
    cuesFor: events(key, amount)
      ? (v) => {
          const { strong, weak } = events(key, Number(v.amount))!;
          return [...new Set([...strong, ...weak])]
            .sort((a, b) => a - b)
            .slice(0, 4)
            .map(
              (f) =>
                [
                  f,
                  strong.includes(f)
                    ? weak.includes(f)
                      ? "同拍"
                      : key === "rhythm"
                        ? "正拍"
                        : "左轨"
                    : key === "rhythm"
                      ? "弱拍"
                      : "右轨",
                ] as const,
            );
        }
      : undefined,
    component: function FieldClip(v) {
      const frame = useCurrentFrame(),
        value = Number(v.amount ?? amount);
      const audio = useMemo(() => {
        const hits = events(key, value);
        return hits
          ? clickTrack(landscape.durationInFrames, hits.weak, hits.strong)
          : null;
      }, [value]);
      return (
        <>
          <FrameCanvas
            frame={frame}
            paint={(g, f) => scenes[key](g, f, value)}
          />
          {audio && <Audio src={audio} />}
        </>
      );
    },
  }),
);
export const fieldEntries = fields.map(catalogRow);
