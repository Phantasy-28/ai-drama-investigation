# QA 验收清单

> Phase 3 由 QA 子会话执行；主会话在每 30 分钟检查时抽查。所有结论必须附命令、截图或计数，不接受“看起来没问题”。

## 1. 构建与运行

```powershell
cd "D:\orca_workspace\AI 短剧狂飙\ai-drama-investigation"
npm ci
npm run build
npm run preview
```

- `npm run build` 0 error / 0 warning（warning 需列出并解释）。
- `npm run preview` 打开 `http://localhost:4173/ai-drama-investigation/`。
- 首屏无 404；所有 `src/assets` 资源 200。
- console 无 error；允许的 warning 只有 ECharts 容器尺寸/浏览器特性提示。

## 2. 资源

- `dist` 与 `src` 中搜索 `data:image/(jpeg|png);base64` → 0。
- `src/assets/images` 20 个角色 × `.avif` + `.webp` = 40 文件（去重后允许少 1 组）。
- `src/assets/audio/voice-a.mp3`、`voice-b.mp3` 存在；`ffprobe` 时长 ≈ 7s。
- 所有图片尺寸与 manifest 一致；无 0 字节；AVIF/WebP 都能被浏览器解码。
- 总体积：图片转换后 ≤ 原图 35%；若超标，列出最大 3 个文件与原因。

## 3. 文案审计

1. 用 `scripts/verify-copy.mjs` 从 `src/data` 与组件模板抽取可见文本。
2. 与 `_analysis/html/*.html` 的可见文本做归一化比对（去标签、去空白、统一标点）。
3. 允许的 diff 只来自 `docs/COPY-DIFF.md`；逐条核对。
4. 重点检查：
   - 举报记录 ①/② 序号已删除；证物 1-1 已并入第一条；重复事实已删；38.2 万、原作名/日期仍在。
   - 四个结构标题、三张卡标题、01–06 序号。
   - `六张证据`、`已拼合 x/6`、`第 x 站 / 共 5 站` 未被误改。
   - 所有百分比、金额、日期、判决结果、URL、机构名与原文一致。
5. 不得出现“编者按/解读/待续说明/高质量内容正文/新增结论”。
6. 高质量页只允许标题与章序号；若出现正文段落 → FAIL。

## 4. 三卡强制流程

- 清空进度：打开 `?reset=1`。
- 初始：卡 1 可点；卡 2/3 灰色封存，点击无反应。
- 卡 1：进入证物 1-2 完整内容；9 张设定卡全部点过 → 自动返回 hub；卡 2 解锁。
- 卡 2：盲测 A/B 提交 → 显示结果 → 自动返回；卡 3 解锁。
- 卡 3：5 组全部判定 → 显示法院结论 → 自动返回；三卡完成 → 自动滚到低俗化章。
- 刷新：完成状态保留；未完成的卡不误解锁。
- `?reset=1` 后恢复初始。
- 提前 Esc/返回：不标记完成、不解锁下一张。
- 重复打开/关闭 5 次：无重复 overlay、无背景滚动、焦点回到触发卡。

## 5. ScrollTrigger 清理

在浏览器 console 记录基线：

```js
ScrollTrigger.getAll().length
```

- 打开/关闭三个子幕各 5 次；切换主题 5 次；滚到页尾再回顶部。
- 每次操作后计数回到基线 ±0；无重复 pin spacer、无 `pin` 残留。
- `document.querySelectorAll('.pin-spacer').length` 与设计 pin 数一致（桌面 4）。
- 卸载/热更新后无 “ScrollTrigger: invalid trigger” 报错。
- 移动端/ reduced-motion：pin 数 = 0。

## 6. Pin 验收

桌面 1440×900：
1. Hero pin 期间标题/印章入场，滚动不跳。
2. 三卡 hub pin 期间卡片入场；三卡未完成时下一章不可达；完成后 pin 释放。
3. 产能 LIVE pin 期间计数器增长、数字不抖。
4. 拼板 pin 期间红丝线按链绘制，结束盖“全案证据拼合完毕”。
- 每个 pin 的 start/end 合理；无突然跳页；pin 结束后内容不被裁切。
- `prefers-reduced-motion` 下 4 个 pin 全部不生效。

## 7. 主题与色相

- 封面切换“深 · 暗房 / 浅 · 档案纸” → 全站立即切换；刷新保留；导航切换器同步。
- 两主题下：正文、按钮、图表、锁定卡、overlay、拼板都随主题变化；无“只变封面”的残留。
- 对比度：正文 ≥ 4.5:1；弱化文字 ≥ 3:1；按钮/焦点可见。
- `scripts/audit-hue.mjs` 对以下截图逐张统计高饱和像素（S>0.25, V 0.15–0.9）的色相：
  - 深色：boot、hero、hub、pleasure、capacity、board
  - 浅色：同上
  - 目标：30–45° 占比 < 60%（每张与总体都报）。
- 若某张 > 60%，列出主要贡献色块并调整（金/棕面积过大是常见原因）。

## 8. 响应式

- 1440×900、1280×800、768×1024、390×844。
- 无横向滚动条；无文字被裁切；图表不溢出。
- 移动端三卡横滑（scroll-snap），卡宽 ≥ 80vw，指示点/进度可见。
- 移动端导航可打开/关闭；锁定章仍可见封存态。
- 拼板在移动端改为卡片流，红丝线不错位；若隐藏 SVG，必须有等价信息。
- overlay 内部可滚动，底部按钮不被 safe-area 遮挡。

## 9. 静态降级

- `?static=1`：无 pin、无自动播放；所有章节内容完整；三卡内容直接展开；图表最终态；生成器最终态；红丝线完整。
- `prefers-reduced-motion: reduce`：同上，且不自动播放音频。
- 关闭 JS / GSAP 失败模拟：`html[data-gsap="off"]` 下正文可见，不出现大片空白。
- 每个章节在静态模式下都有内容，不得只剩标题（高质量空章除外）。

## 10. 交互与可访问性

- 键盘：Tab 顺序合理；overlay 焦点陷阱；Esc 关闭；按钮有 focus-visible。
- 音频：只有用户点击才播放；同时只播一条；切换/关闭时暂停。
- 图片 alt：信息图有 alt；装饰图 alt="".
- 表单/按钮：`button` 不是可点击 div；`aria-pressed`/`aria-expanded` 正确。
- 颜色不是唯一状态提示（锁定卡还有图标/文字/灰度）。

## 11. GitHub Pages

- `npm run build` 后 `dist/index.html` 的资源路径以 `/ai-drama-investigation/` 开头。
- Actions 成功；Pages URL 200；首屏、图片、音频、图表都能加载。
- 手机 4G 模拟下首屏 LCP 可接受（demo 目标 < 4s，非硬性）。

## 12. 报告格式

`docs/QA.md`：
- 结论：PASS / PASS WITH NOTES / FAIL
- 命令与输出摘要
- 截图路径（`docs/qa-shots/`）
- 色相表
- 文案 diff 核对表
- ScrollTrigger 计数表
- 未解决项 + 责任会话
- 是否可进入部署
