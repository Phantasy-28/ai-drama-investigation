# 架构与协作契约

> **V2 说明（2026-11-27）**：长滚动/`useActReveal` pin 方案已被幕式舞台取代；场景状态、导航、页脚、静态阅读见 `docs/SCENE-V2.md`，视觉/3D 见 `docs/DESIGN-V2.md`。本文件保留数据、资源、清理与协作底线。

## 1. 技术栈

- Vue 3（`<script setup>`）+ Vite 7
- GSAP 3 + ScrollTrigger（不引入付费插件；不引入 Lenis/Locomotive）
- ECharts 5.5.1（按需引入：Bar/Line/Pie + Grid/Tooltip/Legend/Graphic + CanvasRenderer）
- 无 Vue Router：单页 + 全屏 overlay 子幕；锚点用 `#id`
- 无 Pinia：`src/stores/progress.js` 用 `reactive` 单例 + `localStorage`
- 样式：原生 CSS + CSS 变量 + 组件 scoped；不引入 Tailwind/Sass
- 图标：内联 SVG 抽成 Vue 图标组件 / `src/assets/icons/*.svg`
- 构建产物部署 GitHub Pages（project site，base `/ai-drama-investigation/`）

依赖只允许：`vue`、`gsap`、`echarts`；devDependencies：`vite`、`@vitejs/plugin-vue`、`sharp`、`playwright-core`（QA 用，可后装）。新增依赖必须经主会话批准。

## 2. 目录结构（固定）

```
ai-drama-investigation/
├─ index.html
├─ package.json
├─ vite.config.js
├─ .gitignore
├─ README.md
├─ .github/workflows/deploy.yml
├─ public/
│  └─ favicon.svg
├─ scripts/
│  ├─ audit-hue.mjs
│  └─ verify-copy.mjs
├─ docs/
│  ├─ BRIEF.md
│  ├─ ARCHITECTURE.md
│  ├─ TASKS.md
│  ├─ COPY-DIFF.md
│  ├─ ASSET-MANIFEST.md
│  └─ QA.md
└─ src/
   ├─ main.js
   ├─ App.vue
   ├─ assets/
   │  ├─ images/*.avif|*.webp
   │  ├─ audio/*.mp3
   │  ├─ icons/*.svg
   │  ├─ textures/*.svg
   │  └─ media.js                 # 资源清单（asset 独占）
   ├─ styles/
   │  ├─ tokens.css               # 双主题变量（foundation 独占）
   │  ├─ base.css                 # reset/排版/纸张/噪点
   │  ├─ layout.css               # 容器/章节/导航
   │  └─ motion.css               # reveal 初始态/减少动效
   ├─ data/
   │  ├─ site.js                  # 站点标题/nav/theme 文案（foundation 独占）
   │  ├─ charts.js                # 5 张 ECharts option（chart 独占）
   │  ├─ boot.js                  # 生成器/热搜池（content 独占）
   │  ├─ face.js                  # 九宫格 9 条（content）
   │  ├─ voice.js                 # 盲测（content）
   │  ├─ wash.js                  # 洗稿 5 组（content）
   │  ├─ timeline.js              # 2023–2026 规则节点（content）
   │  ├─ board.js                 # 线索板 6 组/位置/连线（content）
   │  ├─ sources.js               # 证据清单（content）
   │  ├─ ending.js                # 结案陈词/归档（content）
   │  └─ chapters/
   │     ├─ intake.js
   │     ├─ infringement.js
   │     ├─ vulgar.js
   │     ├─ pleasure.js
   │     ├─ spring.js
   │     ├─ quality.js
   │     └─ boundary.js
   ├─ stores/
   │  └─ progress.js              # 完成/解锁/贴证/门闩（foundation 独占）
   ├─ composables/
   │  ├─ useTheme.js
   │  ├─ useReducedMotion.js
   │  ├─ useActReveal.js          # gsap.context + matchMedia + 清理
   │  ├─ useScrollLock.js
   │  └─ useFocusTrap.js
   ├─ components/
   │  ├─ layout/
   │  │  ├─ AppNav.vue
   │  │  ├─ ThemeToggle.vue
   │  │  ├─ ReadingProgress.vue
   │  │  ├─ BackToTop.vue
   │  │  ├─ ChapterShell.vue
   │  │  ├─ PinBar.vue
   │  │  └─ StaticFallback.vue
   │  ├─ ui/
   │  │  ├─ SectionHead.vue
   │  │  ├─ Stamp.vue
   │  │  ├─ DossierTag.vue
   │  │  └─ LockStamp.vue
   │  ├─ cover/
   │  │  ├─ BootCover.vue
   │  │  ├─ CrtGenerator.vue
   │  │  ├─ FloodOverlay.vue
   │  │  └─ HeroSection.vue
   │  ├─ chapters/
   │  │  ├─ intake/
   │  │  │  ├─ IntakeChapter.vue
   │  │  │  ├─ ThreeFrameStoryboard.vue
   │  │  │  └─ JudgeScene.vue
   │  │  ├─ infringement/
   │  │  │  ├─ HomogeneousChapter.vue
   │  │  │  ├─ InfringementOverlay.vue
   │  │  │  ├─ FaceExperiment.vue
   │  │  │  ├─ VoiceBlindTest.vue
   │  │  │  ├─ WashTest.vue
   │  │  │  └─ VulgarChapter.vue
   │  │  ├─ pleasure/PleasureChapter.vue
   │  │  ├─ spring/
   │  │  │  ├─ SpringChapter.vue
   │  │  │  ├─ CreatorAct.vue
   │  │  │  └─ CapacityAct.vue
   │  │  ├─ quality/QualityChapter.vue
   │  │  └─ boundary/BoundaryChapter.vue
   │  ├─ board/EvidenceBoard.vue
   │  ├─ ending/
   │  │  ├─ EndingSection.vue
   │  │  └─ SourcesSection.vue
   │  └─ charts/
   │     ├─ EChart.vue            # foundation 独占
   │     ├─ GenreStructChart.vue
   │     ├─ GenreSupplyChart.vue
   │     ├─ ScissorsChart.vue
   │     ├─ JobsChart.vue
   │     ├─ MarketChart.vue
   │     └─ SalaryBars.vue
   └─ icons/*.vue
```

## 3. App 挂载顺序（App.vue 不因功能改）

```vue
<BootCover />
<AppNav />
<ReadingProgress />
<main>
  <HeroSection />
  <IntakeChapter />
  <HomogeneousChapter />
  <VulgarChapter />
  <PleasureChapter />
  <SpringChapter />
  <QualityChapter />
  <BoundaryChapter />
  <EvidenceBoard />
  <EndingSection />
  <SourcesSection />
</main>
<BackToTop />
```

- foundation 为以上每个功能组件创建**可构建的 stub**；功能会话只替换自己名下的文件。
- 不允许功能会话改 `App.vue` 的导入顺序；需要新增组件时，加在自己 feature 目录内，由自己的父组件导入。

## 4. 数据/状态契约

### 4.1 进度 store（`src/stores/progress.js`）

```js
state = {
  version: 1,
  cards: { face: false, voice: false, wash: false },
  pinned: [], // ['intake','infringement','pleasure','creator','capacity','boundary']
}
```

- localStorage key：`drama-progress-v1`
- `isCardUnlocked('face'|'voice'|'wash')`：face 恒 true；voice 需 face；wash 需 voice。
- `completeCard(id)`；`allCardsComplete`。
- `pinGroup(id)` / `isPinned(id)` / `pinnedCount`。
- `?reset=1` 清空进度；`?static=1` 强制静态模式。
- 恢复时做 schema 校验，坏数据回退默认值，不抛异常。
- 门闩：`isChapterUnlocked(chapterId)` 由上一证据组是否 pinned 推导。
- 不改用 Pinia；不把 store 拆成多文件。

### 4.2 主题（`useTheme.js`）

- `<html data-theme="dark|light">`；key `drama-theme`；兼容迁移旧 key `drama-boot-theme`。
- 无保存值时默认 **dark**（侦探暗房基调）；用户切换后写入 `drama-theme`，刷新保留。系统偏好只在用户未显式选择时作为可选初始值，不在首访强制覆盖 dark。
- 封面切换器与导航切换器共用同一 composable，不各自写状态。
- 切换时同步 `<meta name="theme-color">`；ECharts 通过 `palette` 重绘。
- `data-motion="full|reduced|static"` 由 `useReducedMotion` 写到 `<html>`。

### 4.3 子幕 overlay 契约

- `HomogeneousChapter` 拥有 `InfringementOverlay`，通过 `Teleport to="body"` 渲染。
- `InfringementOverlay` props：`card: 'face'|'voice'|'wash'|null`；emits：`close`、`complete`。
- `FaceExperiment` / `VoiceBlindTest` / `WashTest` props：`active: Boolean`；emits：`complete`。
- 子幕内部**不使用 ScrollTrigger**；只用入场 timeline + IntersectionObserver（可清理）。
- 打开：锁 body 滚动、焦点陷阱、Esc 关闭（未完成不标记）；关闭：恢复焦点到触发卡。
- 完成：子组件 emit `complete` → overlay 播 1.2s 收束 → emit `close` → 父级 `completeCard` + 解锁下一张。
- 卡片 1 完成判定：9 张设定卡全部点过；卡片 2：提交盲测并显示结果；卡片 3：5 组全部判定并显示结果。
- 子幕内容可滚动，高度 `100dvh`，移动端底部留 safe-area。

## 5. GSAP / ScrollTrigger 规则（验收重点）

1. 每个组件用 `useActReveal(rootRef, setup)`；内部 `gsap.context()`，`onBeforeUnmount` 必须 `ctx.revert()`。
2. Pin 只允许在 `(min-width: 900px) and (prefers-reduced-motion: no-preference) and (pointer: fine)`；用 `gsap.matchMedia()` 创建，revert 自动清理。
3. 动态 pin（三卡完成时销毁）：保存 `ScrollTrigger` 实例，`kill()` 后 `ScrollTrigger.refresh()`。
4. overlay 打开/关闭、主题切换、图片加载、字体加载后调用 `ScrollTrigger.refresh()`；用 `requestAnimationFrame` 防抖。
5. 禁止在 `window` 上挂匿名 scroll/resize 监听而不清理；统一用 `useActReveal` 的 context 或 `onBeforeUnmount`。
6. 任何 `setInterval/setTimeout` 必须存 id 并在卸载时清理（生成器、计数器、自动返回）。
7. 内容默认可见；GSAP 只在挂载后 `gsap.set` 初始态。`html[data-motion="reduced|static"]` 或 `data-gsap="off"` 时不得隐藏内容。
8. 移动端不 pin；三卡横滑用 CSS `scroll-snap`，JS 只做锁定/索引。
9. 页面卸载/热更新时 `ScrollTrigger.getAll().forEach(t => t.kill())` 不做全局暴力清理；只 revert 自己的 context。QA 用实例计数验证。

## 6. 静态降级

- `?static=1` / `prefers-reduced-motion: reduce` / `data-motion="static"`：
  - 全部 pin、scrub、自动播放关闭；
  - 三个子幕内容直接在 hub 下方以文档流展开（三卡变成锚点目录）；
  - 图表 `animation:false`，直接显示最终态；
  - 生成器直接显示最终结果，不跑打字机/热搜洪水；
  - 红丝线直接显示完整路径，不做绘制动画。
- `StaticFallback.vue` 提供统一提示与“切换完整动效”按钮（仅静态模式显示）；文案用最小功能词，不写解读。
- `html[data-gsap="off"]`：GSAP 加载失败时内容仍完整可见。

## 7. 双主题 token（foundation 定稿，功能只用变量）

深色 `[data-theme="dark"]`：
- `--bg #07110f` / `--bg-2 #0b1815` / `--paper #10201c` / `--paper-2 #142823`
- `--ink #e9e2d0` / `--ink-dim #a7b8ae` / `--line rgba(120,190,175,.22)`
- `--accent #5cc9b8`（teal 172）/ `--accent-2 #7fa8c9`（blue 210）
- `--alert #c8563f`（red 14）/ `--gold #c9a15a`（38，仅印章/钉）
- `--string #b33b32`

浅色 `[data-theme="light"]`：
- `--bg #e9e2d2` / `--bg-2 #ded4bf` / `--paper #f7f1e3` / `--paper-2 #f1e8d5`
- `--ink #1c2a27` / `--ink-dim #5b6a62` / `--line rgba(28,42,39,.18)`
- `--accent #0e6e64`（teal 174）/ `--accent-2 #2f5c86`（blue 208）
- `--alert #a63b2b`（red 10）/ `--gold #8a6a34`（40，仅印章/钉）
- `--string #9e2f27`

规则：
- 大色块只用 `--bg/--paper`；金色不得用于大面积背景、正文、按钮底色。
- 交互/链接/图表主色用 `--accent`；第二序列用 `--accent-2`；警示/红线用 `--alert`。
- 两主题都要过 WCAG AA；正文对比度 ≥ 4.5:1。
- 高饱和像素中 30–45° 占比必须 < 60%（QA 用截图 + `scripts/audit-hue.mjs` 验证）。

## 8. 资源契约

- `src/assets/media.js` 导出：
  ```js
  export const media = {
    storyboard: [{ avif, webp, alt, width, height, caption }],
    face: { styled, plain, looks: [{ avif, webp, alt }] },
    voice: { a: { mp3, duration }, b: { mp3, duration } },
    clues: { ev21, ev22, ev23, ev24, evidenceF, evidenceG, ev11, ev5 },
    textures: { grain, scanline }
  }
  ```
- 每张图：`<picture><source type="image/avif" :srcset="..."><source type="image/webp" :srcset="..."><img :src="webp" ...></picture>`；小缩略图可用 WebP 单源。
- 音频：`<audio preload="metadata" :src="...">`；只允许用户点击播放；不自动播放。
- 禁止 base64 图片；噪点/扫描线用 `src/assets/textures/*.svg` 或 CSS `url()`。
- 图标用 `src/icons/*.vue` 或 `src/assets/icons/*.svg`，不重复内联大段 SVG。

## 9. ECharts 契约

`EChart.vue`（foundation）：
- props：`option`（Object）、`height`（String，默认 `360px`）、`ariaLabel`、`lazy`（默认 true）。
- 用 `echarts/core` 按需注册；`CanvasRenderer`；`devicePixelRatio` 上限 2。
- `IntersectionObserver` 懒初始化；`ResizeObserver` resize；`onBeforeUnmount` dispose + disconnect。
- `option` deep watch → `setOption(option, { notMerge: true })`。
- 主题切换：父组件用 `useTheme().palette` 重新生成 option；EChart 不直接读 CSS 变量。
- `prefers-reduced-motion` / static：`animation: false`。
- 图表容器必须有固定高度，避免 CLS；移动端字号/legend 单独适配。

## 10. 并行冲突规避（硬规则）

1. **文件独占**：每个文件同一时间只有一个 owner；owner 清单见 `TASKS.md`。功能会话不得改 foundation/content/asset/chart 独占文件。
2. **共享文件只读**：`App.vue`、`package.json`、`vite.config.js`、`index.html`、`src/styles/**`、`src/stores/**`、`src/composables/**`、`src/components/layout/**`、`src/components/ui/**`、`src/components/charts/EChart.vue`、`src/data/site.js`、`src/assets/media.js` 对功能会话只读。
3. **固定接口**：跨会话协作只通过已定义的 props/emits/import 路径；不得临时改接口。需要改接口 → 先报主会话，由主会话串行协调。
4. **不跑安装/不跑 dev server/不 commit**：功能会话不得 `npm install`、不得起 5173 dev server、不得 `git commit/push`。需要新依赖 → 报主会话。
5. **构建串行**：同一时间只允许一个会话跑 `npm run build` 写 `dist`；功能会话如要自检，用 `npx vite build --outDir .verify/<agent> --emptyOutDir`，且不得并发 `npm install`。
6. **同目录不同文件可并行**；同文件/同接口/同构建资源必须串行。
7. **波次门禁**：Phase 1（foundation/assets/content）完成并主会话验收后才放 Phase 2；Phase 2A 完成关键接口后才放 Phase 2B；Phase 3 QA 独占，功能会话全部停止写文件后再开始。
8. 功能会话发现需要改别人文件 → 立即停止并 `send_message` 主会话；不得“顺手改一下”。
