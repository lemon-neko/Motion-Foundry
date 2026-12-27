import { FrameCanvas, catalogRow } from "./FrameCanvas";
import { useCurrentFrame } from "remotion";
import type { Study } from "./study";
import { preview } from "./motion-preview.mjs";
const demos = [
  [
    "DemoFocusPull",
    "focusPull",
    "运镜",
    "锁点旋转拉远",
    "Pivot zoom",
    48,
    "盯住橙色圆心。放大倍率和角度同时变化，圆心始终在画面正中。",
  ],
  [
    "DemoHelix",
    "helix",
    "运镜",
    "螺旋升至俯视",
    "Helix",
    24,
    "从侧面升到顶视，相隔一圈的点逐渐重合。",
  ],
  [
    "DemoShaft",
    "shaft",
    "运镜",
    "竖井坠落",
    "Free fall",
    64,
    "比较上下两段时间内掠过的楼层数量，观察加速与滚转。",
  ],
  [
    "DemoSlotChange",
    "slotChange",
    "文字动效",
    "单字掉落替换",
    "Glyph swap",
    37,
    "问号离场，留出七帧空位再补入叹号。前两个字保持原位。",
  ],
  [
    "DemoPress",
    "press",
    "动态效果",
    "纸面落印",
    "Seal press",
    49,
    "接触瞬间留下印迹，随后纸面回弹，印迹保持不动。",
  ],
  [
    "DemoFlip",
    "flip",
    "转场",
    "舞台翻转",
    "Stage flip",
    34,
    "观察旋转中段的放大补偿，结束时恢复原始比例。",
  ],
  [
    "DemoContact",
    "contact",
    "动态效果",
    "接触回弹",
    "Recoil",
    39,
    "圆球先触碰挡板，挡板延迟响应，再逐渐回到原位。",
  ],
  [
    "DemoTransport",
    "transport",
    "动态效果",
    "沿程延迟",
    "Path delay",
    45,
    "两段信号沿曲线传递。前后两段的持续时间不同。",
  ],
  [
    "DemoDays",
    "days",
    "动态效果",
    "螺旋散页",
    "Spiral",
    40,
    "观察纸片的旋转半径、大小与透明度如何随深度改变。",
  ],
  [
    "DemoStairs",
    "stairs",
    "图形演示",
    "阶梯展开",
    "Staircase",
    56,
    "色块从同一点出发，按顺序错开，最终排列成阶梯。",
  ],
] as const;
export const samples: Study[] = demos.map(
  ([id, key, group, title, name, poster, note]) => ({
    id,
    group,
    title,
    name,
    poster,
    note,
    width: 640,
    height: 440,
    fps: 30,
    durationInFrames: 90,
    file: "MotionSamples.tsx",
    defaults: { scale: 100 },
    ranges: { scale: { label: "画面缩放", min: 75, max: 125, unit: "%" } },
    cues: [
      [0, "起始"],
      [poster, "观察点"],
      [89, "结束"],
    ],
    component: function Sample({ scale = 100 }) {
      return (
        <FrameCanvas
          width={640}
          height={440}
          frame={useCurrentFrame()}
          paint={(ctx, frame) => {
            ctx.fillStyle = "#101827";
            ctx.fillRect(0, 0, 640, 440);
            const z = Number(scale) / 100;
            ctx.save();
            ctx.translate(320, 220);
            ctx.scale(z, z);
            ctx.translate(-320, -220);
            preview(ctx, key, frame);
            ctx.restore();
          }}
        />
      );
    },
  }),
);
export const sampleEntries = samples.map(catalogRow);
