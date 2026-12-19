# 竖屏动效安全区

模板采用 1080 × 1920 母版，按整数帧驱动。安全区左上角 (100, 200)、右下角 (900, 1480)。背景可铺满画布，关键图形和文字在安全区内运动。

工作台提供可选的竖屏安全区、模拟界面和逐帧检查。安全区为通用预览辅助，实际平台布局随设备和版本变化。

[portraitStudy](../monty-hall/src/lab/portrait.tsx) 为独立示例注册纯帧函数。源画布使用母版一半的设计坐标时传入第三参数 2。可以使用 [DouyinCanvas 和 SafeContent](../monty-hall/src/motion/DouyinCanvas.tsx) 组织图形。对需要测量的关键图形使用 `data-safe` 标记，对标签容器使用 `data-container`，对互斥图元使用 `data-collision`。
