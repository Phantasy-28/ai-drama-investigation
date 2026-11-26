# 任务矩阵与波次门禁

## 0. 总原则

- 主会话只做：需求分析、规范、派单、验收、git/gh、最终构建与部署。**不写业务代码**。
- 每个子会话有**独占文件清单**；只改自己名下的文件。
- 同一文件/同一接口/同一构建资源只能串行。发现交叠 → 停止并报主会话，由主会话串行安排。
- 子会话不 `npm install`、不 commit/push、不起 dev server。需要新依赖/改共享文件 → 报主会话。
- 每个子会话结束必须报告：改了哪些文件、如何自检、未解决风险、是否越界。

## 1. 波次

### Phase 1 — 地基（3 并行，文件不交叠）

| 会话 | 独占文件 | 交付 |
|---|---|---|
| FOUNDATION | `package.json` `vite.config.js` `index.html` `.gitignore` `README.md` `src/main.js` `src/App.vue` `src/styles/**` `src/stores/**` `src/composables/**` `src/components/layout/**` `src/components/ui/**` `src/components/charts/EChart.vue` `src/data/site.js` `src/icons/**` `public/**` `.github/workflows/deploy.yml` 所有功能组件 stub | 可构建壳、双主题 token、进度/门闩、GSAP 工具、overlay 基础、EChart 包装、固定导入路径 |
| ASSETS | `src/assets/**`（含 `media.js`）、`docs/ASSET-MANIFEST.md` | 20 图 → AVIF+WebP；2 音频 → MP3；SVG/纹理抽取；资源清单 |
| CONTENT | `src/data/**` 除 `site.js`、`charts.js`、`assets/media.js`；`docs/COPY-DIFF.md` | 章节数据、动态数组、图表文案、线索板、来源、时间线；精确 copy diff |

Phase 1 验收：`npm run build` 通过；stub 可渲染；asset/content 产物落在约定路径；无 base64 图片；copy diff 可复核。

### Phase 2A — 核心互动（6 并行，文件不交叠）

| 会话 | 独占文件 | 依赖 |
|---|---|---|
| COVER | `src/components/cover/**` | FOUNDATION / ASSETS / CONTENT |
| INTAKE | `src/components/chapters/intake/**` | FOUNDATION / ASSETS / CONTENT |
| HUB-FACE | `src/components/chapters/infringement/HomogeneousChapter.vue` `InfringementOverlay.vue` `FaceExperiment.vue` | FOUNDATION / ASSETS / CONTENT |
| VOICE-WASH | `src/components/chapters/infringement/VoiceBlindTest.vue` `WashTest.vue` | FOUNDATION / ASSETS / CONTENT |
| CHARTS | `src/components/charts/**` 除 `EChart.vue`；`src/data/charts.js` | FOUNDATION / CONTENT |
| BOARD-ENDING | `src/components/board/**` `src/components/ending/**` | FOUNDATION / CONTENT |

接口冻结（不得改）：
- `HomogeneousChapter` 导入 `VoiceBlindTest.vue` / `WashTest.vue`，传 `active`，收 `complete`。
- `PleasureChapter` 导入 `GenreStructChart` / `GenreSupplyChart` / `ScissorsChart`。
- `SpringChapter` 导入 `SalaryBars` / `JobsChart` / `MarketChart`。
- `Board` 只读 `progress` store，不改 store。

Phase 2A 验收：六路产物均可独立构建；HUB 的三卡流程与两个子幕接口打通；图表 5 张渲染；拼板 6 组/红丝线可运行；无重复 pin、无 console error。

### Phase 2B — 余下章节（3 并行，文件不交叠）

| 会话 | 独占文件 | 依赖 |
|---|---|---|
| VULGAR-PLEASURE | `src/components/chapters/infringement/VulgarChapter.vue` `src/components/chapters/pleasure/**` | Phase 2A CHARTS + HUB-FACE 接口 |
| SPRING | `src/components/chapters/spring/**` `src/components/chapters/quality/**` | Phase 2A CHARTS |
| BOUNDARY | `src/components/chapters/boundary/**` | FOUNDATION / CONTENT |

Phase 2B 验收：低俗化承接侵权证据 pinbar；爽感两图；创作者/产能两个子幕 + 高质量空章；边界时间线与 5-2 三卡；均可构建。

### Phase 3 — QA（独占）

| 会话 | 权限 | 交付 |
|---|---|---|
| QA | 所有源码只读审查；在功能会话全部停止后可做小修 | `docs/QA.md` 报告、截图、hue 审计、copy 审计、ScrollTrigger 清理测试、移动端检查、构建 |

Phase 3 通过后主会话：最终 build → preview 截图 → git commit → gh repo create/push → Pages → URL 验证。

## 2. 文件独占清单（速查）

| 路径 | Owner |
|---|---|
| `package.json` `vite.config.js` `index.html` `src/main.js` `src/App.vue` | FOUNDATION |
| `src/styles/**` `src/stores/**` `src/composables/**` `src/components/layout/**` `src/components/ui/**` `src/icons/**` | FOUNDATION |
| `src/components/charts/EChart.vue` | FOUNDATION |
| `src/data/site.js` | FOUNDATION |
| `src/assets/**` `src/assets/media.js` | ASSETS |
| `src/data/**` 除 `site.js` `charts.js` `assets/media.js` | CONTENT |
| `src/data/charts.js` `src/components/charts/*Chart.vue` `SalaryBars.vue` | CHARTS |
| `src/components/cover/**` | COVER |
| `src/components/chapters/intake/**` | INTAKE |
| `HomogeneousChapter.vue` `InfringementOverlay.vue` `FaceExperiment.vue` | HUB-FACE |
| `VoiceBlindTest.vue` `WashTest.vue` | VOICE-WASH |
| `VulgarChapter.vue` `src/components/chapters/pleasure/**` | VULGAR-PLEASURE |
| `src/components/chapters/spring/**` `src/components/chapters/quality/**` | SPRING |
| `src/components/chapters/boundary/**` | BOUNDARY |
| `src/components/board/**` `src/components/ending/**` | BOARD-ENDING |
| `docs/COPY-DIFF.md` | CONTENT |
| `docs/ASSET-MANIFEST.md` | ASSETS |
| `docs/QA.md` `scripts/audit-hue.mjs` `scripts/verify-copy.mjs` | QA |
| `.github/workflows/deploy.yml` | FOUNDATION |

> 说明：`src/components/chapters/infringement/` 目录下 HUB-FACE、VOICE-WASH、VULGAR-PLEASURE 各自文件不同，可并行；不得互相覆盖。

## 3. 子会话交付格式

每个子会话最后一条消息必须包含：

```
DONE / PARTIAL / BLOCKED
FILES: <列表>
SELF-CHECK: <构建/静态检查/截图结果>
RISKS: <未解决项>
BOUNDARY: <是否触碰非独占文件；无则写 none>
```

主会话每 30 分钟检查：
1. 交付物是否落在约定路径；
2. `npm run build` 是否通过（主会话串行跑）；
3. `git diff --stat` 是否越界；
4. 子会话输出是否有重复/自我怀疑/上下文吃紧信号。

## 4. 禁止事项

- 不得改原文案/数据/引文/结论；只允许 `BRIEF.md` 第 6 节列出的 diff。
- 不得新增“解读/编者按/结语/高质量内容正文”。
- 不得把 ECharts 全量包 import 进业务组件。
- 不得用 `v-html` 渲染未清洗的原文（除必须保留的富文本片段，需在组件内白名单化）。
- 不得在组件里直接读 `document.querySelector` 操作别的章节 DOM；用 refs/scope。
- 不得用全局 `ScrollTrigger.getAll().kill()` 做清理。
- 不得在功能会话里改 `src/data/site.js`、`src/styles/tokens.css`、`src/App.vue`。
