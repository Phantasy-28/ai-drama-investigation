# AI 短剧狂飙 · 调查卷宗

Vue 3 + Vite + GSAP 的单页数据新闻交互工程。页面以长滚动为主，包含全屏子幕、章节门闩、线索板、双主题与静态降级路径。

## 技术栈

- Vue 3（`<script setup>`）+ Vite 7
- GSAP 3 + ScrollTrigger（CSS 变量与 scoped CSS，无 UI 框架）
- ECharts 5.5.1（`echarts/core` 按需注册，CanvasRenderer）
- 无 Vue Router / Pinia；锚点导航，进度使用 `reactive` 单例 + `localStorage`

## 环境

- Node.js 24（与 GitHub Actions 一致）
- npm 11+

## 命令

```bash
npm install     # 安装依赖
npm run dev     # 本地开发，默认 http://localhost:5173
npm run build   # 生产构建，输出 dist/
npm run preview # 预览生产构建
```

构建使用 `/ai-drama-investigation/` 作为 base，开发服务器使用 `/`。

## 目录

```text
.
├─ index.html                 # 预绘制主题/动效脚本、站点 meta
├─ vite.config.js             # base、@ alias、echarts/gsap 分包
├─ public/favicon.svg
├─ .github/workflows/deploy.yml
├─ docs/                      # 简报、架构、任务矩阵与来源图
└─ src/
   ├─ main.js                 # 样式与主题初始化、Vue 挂载
   ├─ App.vue                 # 固定挂载顺序
   ├─ styles/
   │  ├─ tokens.css           # 双主题色板 + spacing/type/motion/shadow/z-index
   │  ├─ base.css             # reset、纸张噪点、可访问性基础
   │  ├─ layout.css           # 容器、章节、侧栏、移动端抽屉、overlay 基础
   │  └─ motion.css           # reveal 初始态 / 静态与减弱动效
   ├─ data/site.js            # 站点、导航、章节 meta、主题、证据组、站序
   ├─ stores/progress.js      # 卡片顺序、证据钉、章节门闩、localStorage
   ├─ composables/            # 主题、动效、GSAP 场景、滚动锁、焦点陷阱
   ├─ components/
   │  ├─ layout/              # 导航、主题切换、进度、章节壳、门闩按钮等
   │  ├─ ui/                  # 章节标题、印章、卷宗标签、封存章
   │  ├─ charts/EChart.vue    # 按需 ECharts 包装（懒初始化 + resize + dispose）
   │  ├─ cover/               # 开屏与封面（功能会话实现）
   │  ├─ chapters/            # 章节与子幕（功能会话实现）
   │  ├─ board/               # 线索板（功能会话实现）
   │  └─ ending/              # 结案与证据清单（功能会话实现）
   └─ icons/
```

## 运行约定

- 主题存储在 `localStorage` 的 `drama-theme`（兼容旧键 `drama-boot-theme`），由 `<html data-theme="dark|light">` 驱动全站。
- 动效模式写在 `<html data-motion="full|reduced|static">`；`?static=1` 强制静态，`?motion=full` 显式切回完整动效。
- 进度存储在 `drama-progress-v1`；`?reset=1` 清空进度，供演示重置。
- 地图式导航的锁定章仅显示封存状态，不会自动补钉或自动解锁。
- GSAP 场景必须通过 `useActReveal` 创建，卸载时由其统一 revert context 与 matchMedia；不要在全局清理所有 ScrollTrigger。

## 部署

推送到 `main` 后，GitHub Actions 会安装依赖、构建并发布到 GitHub Pages：

- 仓库：<https://github.com/Phantasy-28/ai-drama-investigation>
- 站点：<https://phantasy-28.github.io/ai-drama-investigation/>

首次部署需在仓库 Settings → Pages 中将 Source 设为 GitHub Actions。
