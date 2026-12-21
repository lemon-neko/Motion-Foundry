<p align="center"><img src="docs/brand/motion-foundry-dark.png" width="360" alt="Motion Foundry"></p>

# Motion Foundry

独立可调、可逐帧查看的通用动效机制库。

[打开工作台](https://lemon-neko.github.io/Motion-Foundry/) · [下载离线版](https://github.com/lemon-neko/Motion-Foundry/raw/refs/heads/gh-pages/index.html) · [贡献约定](CONTRIBUTING.md)

## 6 类机制 · 17 个交互示例

| 类型 | 独立实验 |
| --- | --- |
| 运镜 | [微距推拉](https://lemon-neko.github.io/Motion-Foundry/#study=MacroDive)、[稳定跟拍](https://lemon-neko.github.io/Motion-Foundry/#study=MotionStableCamera) |
| 转场 | [回拉接线](https://lemon-neko.github.io/Motion-Foundry/#study=TraceHandoff)、[穿孔换景](https://lemon-neko.github.io/Motion-Foundry/#study=IrisTransition) |
| 动态效果 | [落水涟漪](https://lemon-neko.github.io/Motion-Foundry/#study=DropRipple)、[裂纹生长](https://lemon-neko.github.io/Motion-Foundry/#study=CrackBloom)、[粒子聚合](https://lemon-neko.github.io/Motion-Foundry/#study=MotionAggregate)、[路径分流](https://lemon-neko.github.io/Motion-Foundry/#study=MotionBranch)、[波纹扩散](https://lemon-neko.github.io/Motion-Foundry/#study=MotionWave)、[像素伙伴](https://lemon-neko.github.io/Motion-Foundry/#study=ClaudePixel) |
| 图形演示 | [矩阵定位](https://lemon-neko.github.io/Motion-Foundry/#study=MotionMatrix)、[切片展开](https://lemon-neko.github.io/Motion-Foundry/#study=MotionLayers) |
| 文字动效 | [大字回贴](https://lemon-neko.github.io/Motion-Foundry/#study=TypeStamp)、[字幕交接](https://lemon-neko.github.io/Motion-Foundry/#study=MotionCaptionHandoff) |
| 声画节奏 | [词拍联动](https://lemon-neko.github.io/Motion-Foundry/#study=BeatSync)、[逐拍扣合](https://lemon-neko.github.io/Motion-Foundry/#study=LatchRhythm)、[关键落拍](https://lemon-neko.github.io/Motion-Foundry/#study=MotionBeatImpact) |

每个实验均提供关键观察帧，可暂停、调参、分享、导出并检查效果。聚焦播放器后用 ← / → 逐帧移动，按住 Shift 可每次移动十帧。

[竖屏构图与安全区](docs/douyin.md) · [音乐选段、动作卡点与字幕配音](docs/audio-timing.md)

## 本地运行

Node.js 22.13+ 的 22 系列或 24+。

```sh
cd monty-hall
npm ci
npm run studio
npm run check:public
npm run lab:render -- MotionBranch renders/branch.mp4
```

打开 `studio/build/Motion-Foundry.html`。像素伙伴版（Claude 像素机器人主持、同一套机制的像素皮肤）构建为 `studio/build/ClaudePixel.html`，入口为 `studio/pixel.html`，与主版共用机制注册表与导出命令。公开源码使用独立实验注册表，正式作品的本地制作工程使用各自的本地入口。

## 公开范围

公开内容为独立通用机制、必要源码和测试，以及可分发的页面资源。演示使用抽象图形、通用文字和合成音效。[公开范围与发布检查](docs/public-release.md)列出具体边界，文件逐项登记于 [public-files.txt](public-files.txt)。原创作品、脚本、导演单、分镜、时间轴、原始素材、配乐、正式片源及审核产物均留在本地制作环境。

页面发布产物仅包含独立 HTML 与许可证。

## License

公开示例代码和文档采用 [MIT](LICENSE)。第三方工具和资料遵守其各自许可。
