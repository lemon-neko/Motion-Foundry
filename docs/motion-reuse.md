# 动效复用规则

先确定画风，再用一句话说明动作要改变什么、什么必须保持稳定。例如“镜头靠近时让背景收缩，主体大小不变”。这样可以直接找到反向变焦的投影计算，保留自己的构图。

以下路径以 [monty-hall/src](../monty-hall/src/) 为起点。

## 先选复用的层级

| 需求 | 首选入口 | 改动范围 |
| --- | --- | --- |
| 只换颜色、纹理、内容或速度 | [StyleStudies.tsx](../monty-hall/src/lab/StyleStudies.tsx) 的 drawStyle 和已有 Study 参数 | 先换参数或绘制回调，同一动作的参数变体共用一个 ID |
| 沿用动作，换主体或布局 | [kinetics.ts](../monty-hall/src/motion/kinetics.ts)、[fields.ts](../monty-hall/src/motion/fields.ts)、[presets.ts](../monty-hall/src/motion/presets.ts) | 只取数值和坐标，构图留在调用方 |
| 组合两个运动镜头 | [FrameCanvas.tsx](../monty-hall/src/lab/FrameCanvas.tsx) 和 [OpticalScenes.ts](../monty-hall/src/lab/OpticalScenes.ts) | 前后镜各画到一层，合成函数只读取当前帧 |
| 修改节奏 | [FieldStudies.tsx](../monty-hall/src/lab/FieldStudies.tsx) 的 events 和 [wav.ts](../monty-hall/src/motion/wav.ts) | 同一组帧号驱动画面、定位点和合成音轨 |

已有函数能表达变化时直接调用。第二处需要同一段逻辑时，先找出共同输入、输出和不变量，再把计算移入 motion/，让两个调用方都接入。计算不读 DOM、系统时间或上次绘制结果。只在一处使用的特殊排版留在场景内。跨作品专用画法放在 local-only/shared/motion/，作品文案、人物和时间线留在作品目录。公开代码不能反向依赖这些文件。

## 六个动作怎么换参数

默认实验为 800×450、30 fps、120 帧。F0 是第一帧，F119 是最后一帧。表中范围是实验控件的有效范围，直接调用时由调用方保证。

| 分类与 ID | 参数范围（默认值） | 换对象时要保持的条件 | 对照帧 |
| --- | --- | --- | --- |
| 运镜 DollyLock | 推进行程 100–425（360） | dollyScale(d,z) 的 d 和 d+z 均大于零。主体放在 z=0，远景用正深度 | 0、31、54 |
| 转场 TileCascade | 整数列数 4–18（10） | 两层同尺寸。tileTurn 的进度和位置均归一到 0–1，正面读前镜，负面读后镜 | 38、42、46 |
| 动态效果 DepthKnot | 整数起伏次数 1–11（6） | 改曲线后按相机深度重新排序线段，检查交叉处遮挡 | 8、26、49 |
| 图形演示 ArmTrace | 整数倍速 2–9（5） | arms 的角度用弧度，一圈为 2π。按当前角度重建轨迹 | 1、37、69 |
| 文字动效 TypeFlex | 增量 50–500%（340%） | elasticWidths 接受正整数单元数、可用总宽、弧度、增量除以 100。先扣字距，再分配字宽，换字体后重测字形 | 0、39、73 |
| 声画节奏 CrossBeat | 右轨每圈 3–7 拍（3） | 左轨固定两拍，60 帧一圈，两圈共 120 帧。重合时保留重音 | 0、20、30 |

单镜绘制见 [KineticScenes.ts](../monty-hall/src/lab/KineticScenes.ts)。竖屏复用时重新安排焦点、半径和文字安全区，遵守[竖屏规范](douyin.md)。只改画布尺寸不会自动重排固定坐标。

## 示例：同一个翻片转场接两种画风

以下 TSX 放在 src/lab/ 同级模块中使用。画风参数用绘制键 island、pixel，工作台选择器保存的是 CoastIsland、CoastPixel 等稳定 ID，两者通过 styleInfo 映射。

```tsx
import { useCurrentFrame } from "remotion";
import { FrameCanvas, type Paint } from "./FrameCanvas";
import { drawStyle } from "./StyleStudies";
import { tileFlip } from "./TileFlip";
import { cutPhase } from "../motion/optics";

const paint: Paint = (g, f, layer) => {
  const a = layer(0), b = layer(1);
  drawStyle(a, "island", f);
  drawStyle(b, "pixel", f);
  tileFlip(g, a, b, cutPhase(f), 10);
};

export function FlipDemo() {
  const frame = useCurrentFrame();
  return <FrameCanvas frame={frame} paint={paint} />;
}
```

- cutPhase 在 F18–66 正向换景，F66–84 保持后镜，F84–116 退回。单向剪辑可用 presets.ts 的 glide(f, start, end)，并保证 start 小于 end。两镜使用各自的局部帧号，避免切换瞬间重启。
- 每个 FrameCanvas 实例独享缓冲层。同一帧重复调用 layer(0) 会取回同一内容，下次绘制会清空。局部变换和裁剪必须成对 save/restore。不要跨帧缓存上下文、截图或靠上一帧累积拖尾。
- 声画共用 crossBeat(n) 返回的 weak、strong。调用 clickTrack(120, weak, strong) 得到单声道 WAV 数据地址。帧号取区间 [0,120) 内的整数。当前实现固定 24 kHz、30 fps，每帧 800 个采样。改变帧率时同步修改事件换算和 PCM 起点，并按新时长重算拍点。

## 从实验到复用

1. 在本地 reference-study.md 记录表达问题、风格编号、参考时码、沿用函数和参数、替换对象、对照帧。先在 lab/ 做可独立跳帧的纯代码实验。只允许字体、音频和依赖库作为非画面输入。
2. 同帧同参数应产生相同画面。比较起止帧、峰值、最小与最大参数，再按“峰值 → 起点 → 峰值”回看。转场核对两端与同帧原镜一致，文字检查边界，音效检查重音、重复拍和末帧截断。记录结果后再接入作品。
3. 通用实验按用途接入 FieldStudies 或 OpticalStudies。沿用已有元数据结构，填写稳定 ID、分类、标题、检索词、参数上下限与单位、默认值、海报帧和定位点。拍点随参数变化时提供 cuesFor。列表由 catalogRow 从 Study 派生，避免另写一份标题和分类。
4. 仅在通过[公开审查](public-release.md)后登记 public-registry.tsx，更新根 README 的链接和计数。逐项审核新增文件及依赖，将确切路径加入 public-files.txt，在仓库根目录执行 `node scripts/check-public.mjs --write-ignore`。
5. 在 monty-hall/ 执行 `npm run check:public`，核对类型、注册表、参数恢复、测试和独立页面构建。自动检查之外仍需看实际画面，验证暂停、拖动和回放。发布另按公开检查清单执行。
