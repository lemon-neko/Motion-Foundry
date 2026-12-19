# 公开范围与发布检查

Motion Foundry 对外展示独立的通用动效。正式作品的本地制作工程与公开工作台使用不同的注册入口。图形、数据、文字和声音均用于展示机制，所有参考关系及作品研究留在本地。

| 内容 | 公开位置或处理 |
| --- | --- |
| 本地学习研究 | `docs/motion-learning.md`、`docs/creative-references.md`、`docs/style-studies.json` 保留在本地，禁止纳入公共源码和页面 |
| 独立无剧情关联的通用动效 | `monty-hall/src/lab/public-registry.tsx` 明确登记，经审查的必要源码、参数、通用计算和测试 |
| 公开页面 | `monty-hall/studio/` 的明确入口与必要组件，页面只加载已批准源码 |
| 作品本地制作 | `local-only/` 或保持原本路径但在 Git 中忽略。正式脚本、完整故事、角色素材、时间轴、字幕、源视频、参考视频、音频、导演单、制作日志、审核图、剪辑工程、未审查的新动作 |
| 公开发布产物 | `gh-pages` 分支的 `index.html` 和 `LICENSE`。本地缓存、原始素材、审核和渲染产物禁止上传 |

## 本地文件准入

- 白名单 [public-files.txt](../public-files.txt) 列出所有允许跟踪的具体文件。`.gitignore` 由此生成，未登记的文件默认忽略，包括工作区现有的未审查实验。新增文件先逐项阅读，并核查所有导入依赖、画面、名称、源码注释、数据和声音是否含有作品、人物、出处或叙事关联。
- 只在完成审查后加入确切文件路径，执行 `node scripts/check-public.mjs --write-ignore`，逐项暂存，并在提交前运行 `node scripts/check-public.mjs --index`。已批准内容发生修改时同样须人工复查差异。
- 安装本地推送阻断检查 `git config core.hooksPath "$(pwd)/.githooks"`。它遍历源分支本次将发送的提交，核对清单和禁止路径，单独检查页面分支只包含 HTML 和许可证。远程 CI 同时重新检查当前 Git 树与公开构建依赖。

## 公开部署

从经审核的 Git 版本导出干净副本（`git archive`），安装依赖，在 `monty-hall/` 中运行 `npm run check:public`。构建器检查 esbuild 实际输入文件均在白名单或已锁定的 npm 依赖内。即使本地存在未追踪的制作文件，也不会因为新增 import 自动加入公开产物。

核对并发布干净副本的 `studio/build/Motion-Foundry.html`（作为 `index.html`）与根 `LICENSE`。留存发布对应的源提交 SHA，复查线上机制库和实验链接。推送前执行 `node scripts/check-public.mjs --pages <页面提交>`。

学习手册、来源映射、原始研究数据及完整作品源码放在本地，不接入公开注册表或浏览器构建。
