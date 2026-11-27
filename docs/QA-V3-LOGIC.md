# QA-V3-LOGIC 验收报告

> 项目：`<repo-root>`  
> 预览：`http://localhost:4175/ai-drama-investigation/`（现有 build，未重 build / 未起服务）  
> 验收：QA-LOGIC-V3，2026-11-27  
> 结论：**PASS（10 / 10，0 FAIL，0 console error）**  
> 边界：只验收，不改源码；未执行 `build` / `dev` / `git`。  
> **重要**：逻辑 QA 运行于 20:17 构建；之后只有 `base.css` 纹理与 `BootCover/FloodOverlay` 警告栏布局的 CSS 变更，不触及场景/重置/文案逻辑。最终 21:14 构建由 QA-VISUAL 复验视觉与 390 几何。

## 1. 结果总表

| # | 验收项 | 结果 | 主要证据 |
|---|---|---|---|
| 1 | 全量重置 / 无持久化 / 静态文档流 | **PASS** | `01-reset-static.mjs`；`01-reset-*.png`、`00c-nav-click-panel.png` |
| 2 | 封面选中 chip 琥珀底 + 深字 | **PASS** | `02-boot-chip-flood.mjs`；`02-chips-dark-selected.png`、`02-chips-light-selected.png` |
| 3 | FloodOverlay 顶部警告栏 1440 / 390 | **PASS** | `02-flood-1440.png`、`02-flood-390.png`；DOM 量测见 §2.3 |
| 4 | 法官手册 DOM 顺序与纵向排版 | **PASS** | `04-judge-book.mjs`；`04-judge-book.png` |
| 5 | 同一张脸九宫格缩略图不再被覆盖 | **PASS** | `05-face-grid.mjs`；`05-face-overlay-done-tray.png` |
| 6 | 05 高质量空章 | **PASS** | `09-full-flow.mjs`；`09-full-quality.png` |
| 7 | 证物 5-2 两张翻转卡 | **PASS** | `07-08-boundary-evidence11.mjs`；`07-52-static-1440*`、`07-52-static-390.png` |
| 8 | 证物 1-1 双图、无图注 / 三帧 / 轮播 | **PASS** | `07-08-boundary-evidence11.mjs`；`08-evidence11-static-1440/390.png` |
| 9 | 完整幕流回归、三卡自由、显式返回、页脚钉证据、计时器 | **PASS** | `09-full-flow.mjs`；`09-full-*.png` |
| 10 | 文案 / DIFF | **PASS** | `10-copy-diff.mjs`；`copy-dom-v3.json`、`copy-diff-v3.json` |

## 2. 逐项结果

### 2.1 全量重置

预置：

- `drama-scene-v1`：`current=pleasure`、`visited=[hero,pleasure]`、`cards` 全 `true`
- `drama-progress-v1`：`pinned=['pleasure']`、`cards` 全 `true`
- `drama-theme=light`、`drama-boot-theme=light`
- 旧 hash `#scene-pleasure`，然后 reload（full motion）

结果：

| 检查 | 结果 |
|---|---|
| reload 后、点 skip 前 hash | `#scene-hero` |
| 点 skip 后 current | `hero` |
| 点 skip 后 visited（导航开放态） | 仅 `["卷宗"]`，其余 11 项为 `???` / `aria-disabled=true` |
| 点 skip 后 hash | `#scene-hero` |
| 点 skip 后主题 | `dark` |
| 四个旧键 | `[]`（`drama-scene-v1` / `drama-progress-v1` / `drama-theme` / `drama-boot-theme` 均被 removeItem） |
| `pinned` 运行时反证 | 重置后在 pleasure 幕页脚仍是 `把爽感证据贴上线索板 →`，不是“已钉上 · 继续” |
| `cards` 运行时反证 | 进入 hub 后三张卡均显示 `准予查证`，没有旧 `已归档` |
| 持久化探针 | `Storage.prototype` 的 `setItem/getItem` 调用 = **0**；只有 removeItem（4 键） |
| 源码 grep | `src/stores/*.js`、`useTheme.js`、`index.html` 只有 `localStorage.removeItem`，无 set/get |

进入 `intake → 法庭 → homogeneous → vulgar → pleasure`，再切 `light` 后 reload：

- hash = `#scene-hero`
- theme = `dark`
- current = `hero`
- 导航仍只有 `卷宗` 真名
- 旧键仍为空
- 主题切换后再次抽查 `setItem/getItem` = 0

`?static=1`：

- `[data-static-scene]` = 12，顺序为 `hero,intake,homogeneous,vulgar,pleasure,creator,capacity,quality,boundary,board,ending,sources`
- 无 `.scene-stage` / `[data-scene-id]` / `.scene-nav` / `.scene-footer`
- 普通锚点 `#ev21`：hash 保持 `#ev21`，滚动到 y=2610、元素 top≈108，舞台未接管
- 静态下把 hash 改成 `#scene-pleasure`，hash 原样保留，仍 12 幕文档流

截图：`01-reset-seeded-boot.png`、`01-reset-hero.png`、`01-reset-nav.png`、`01-reset-hub-after-court.png`、`01-reset-pleasure-unpinned.png`、`01-reset-light-hub.png`、`01-reset-reload-hero.png`、`01-static-12acts-top.png`、`01-static-anchor-ev21.png`；`00c-nav-click-panel.png` 为导航开放态。

### 2.2 封面选中 chip

在开屏 CRT 生成器中选择第 1 个关键词 / 第 1 个模板，取 computed style：

| 主题 | 选中背景 | 选中文字 | 对比度 | 未选中 / hover |
|---|---|---|---|---|
| 暗房 | `rgb(232, 182, 76)` = `--crt-accent` | `rgb(26, 18, 6)` = `--crt-on-accent` | **9.91:1** | 未选中：深棕底 + 暖白字；hover 背景变亮；对比度 17.54:1 |
| 档案纸 | `rgb(224, 180, 92)` = `--crt-accent` | `rgb(26, 18, 6)` = `--crt-on-accent` | **9.58:1** | 未选中：深棕底 + 暖白字；hover 正常 |

- 选中态 `background-color` 与 `.crt-screen` 的 `--crt-accent` 逐值相等。
- 选中态 `color` 与 `--crt-on-accent` 逐值相等。
- 无黑棕底黑字；未选中和 hover 都有足够对比度。
- 两套主题均实测；切主题不丢选中。

截图：`02-chips-dark-selected.png`、`02-chips-dark-hover.png`、`02-chips-light-selected.png`。

### 2.3 顶部警告栏 / FloodOverlay

通过“生成作品 → 让这部剧上线”真实进入 FloodOverlay，先 1440×900，再 390×844：

| 量测 | 1440 | 390 |
|---|---|---|
| `.flood__warning` top | **0** | **0** |
| warning bottom | 38.03 | 46.78 |
| 主题开关 rect | left 1162.39 / top 20 / bottom 70.03 | left 112.39 / top 20 / bottom 70.03 |
| 警告文字 rect 与主题开关重叠 | 0 处 | 0 处 |
| `.flood__tags` top | 48.0 | 48.0 |
| tags 在 warning 之下 | 是（48 > 38.03） | 是（48 > 46.78，余量 1.22px） |
| tag 与 warning 重叠 | 0 | 0 |
| 横向溢出 | docW=1440=innerW；flood scroll=client=1440 | docW=390=innerW；flood scroll=client=390 |

- 主题切换栏 fixed 定位，没有推挤 warning。
- 警告文字没有被主题开关覆盖。
- tags 在 warning 之下、无横向溢出。
- 390 下主题开关浮层覆盖 tags 顶部区域（tags 从 48px 开始，开关到 70px）；这是浮层叠放，不影响本轮“warning 文字不重叠 / tags 在 warning 之下”的判定。详见 §3.2。

截图：`02-flood-1440.png`、`02-flood-390.png`。

### 2.4 法官手册

真实从 intake 点“穿 上 法 袍”打开法庭，量测 `.book3d__lines`：

- DOM 文本：`["法","官","手","册"]` → `法官手册`（正序）
- computed `flex-direction: column`
- 每个 `.book3d__line`：`writing-mode: vertical-rl`、`text-orientation: upright`
- 四个字的 top 依次：387.57 → 431.76 → 463.69 → 495.64（从上到下）
- 字框宽 22.9–31.9px，不是横向排列
- 四行均在 `.book3d__frame` 内：
  - frame：x 593.72–845.60，y 303.34–654.91
  - lines：x 703.07–734.98（首字），y 387.57–523.01
- 封面可见，无横向倒序，无“出烫金框”。

截图：`04-judge-book.png`。

### 2.5 同一张脸九宫格

进入 `homogeneous`，打开 `#ev22` 换脸子幕，检查 9 张 `.face-card img`：

- 打开时：`currentSrc` **9 个全部不同**；`naturalWidth` 全部 496
- 9 个都与主舞台素颜图 `face-plain-*.avif` 不同
- 依次点击 9 张后再取：`currentSrc` **仍 9 个全部不同**；`naturalWidth` 仍全部 496
- 点击过程中主舞台：上妆时 `.face-experiment__plain` 为 `aria-hidden=true`、`.is-hidden`；约 1.1s 后回到 `aria-hidden=false`，盖章 `.is-visible`
- 判词变为完成态；`complete` 事件正常触发
- 完成托盘出现且停留：按钮 `返回三选一 →`；未自动关闭
- 点击返回后 overlay 关闭，hub 的 `#ev22` 章变为 `已归档`，场景仍是 `homogeneous`

截图：`05-face-overlay-before.png`、`05-face-overlay-done-tray.png`、`05-face-returned-hub.png`。

### 2.6 05 高质量

进入 `quality` 幕：

- 可见 `.quality-blank__status`：文本 `证据待上传`，`role=img`、`aria-label=证据待上传`
- 祖先链 `aria-hidden=true`：**0 个**（空数组）
- 装饰纸面 `.quality-blank` 本身为 `aria-hidden=true`；状态是其兄弟节点，不被吞
- `#quality` 可见文本 = 3 行：
  1. `05`
  2. `AI 短剧的内容春天 · 高质量内容`
  3. `证据待上传`
- `p` 数量 0、`.section-lead` 0、`.chapter-body/.record/.hook` 0；无 lead / 正文
- 页脚：`继续到结案陈词 →`，点击后进入 `boundary`

截图：`09-full-quality.png`。

### 2.7 证物 5-2

静态与幕式都检查：

- `.flip-card` 数量 = **2**
- 正面文字：`证物 5-2（壹）`、`证物 5-2（贰）`
- 页面无 `（叁）`；无 `三张卡片`
- 导语：`查到结尾，还有两张卡片没翻开——它们记的是这条流水线的另一种可能。逐一点开。`
- 1440：`.flip-grid` = 2 列（549.80px × 2），两张卡 top 相同、左右并排
- 390：`.flip-grid` = 1 列（320.81px），两张卡上下排列
- 翻转：第一张点击后 `.is-open`、`aria-expanded=true`、背面 `aria-hidden=false`，背面显示 `就业 / 200 万+ 人 / …`；再点恢复；无自动关闭/自动推进
- 当前 DOM 中翻转后的 sr-only `aria-live` 会复述当前卡背文本（读屏播报），不是第三张卡；`.flip-card` 仍为 2

截图：`07-52-static-1440.png`、`07-52-static-1440-flipped.png`、`07-52-static-390.png`。

### 2.8 证物 1-1

静态 1440 / 390 与幕式 intake 均检查：

- `.evidence-pair__img` 数量 = **2**，`currentSrc` 两个不同：
  - `evidence11-stigma-*.avif`（短剧截图 / 污名化画面）
  - `evidence11-compare-*.avif`（真人与 AI 角色对比）
- `naturalWidth > 0`：1400×1240、1600×800
- 无可见图注：`figcaption/.caption` = 0
- 文本中无：`①/②/③`、`重放`、`三帧`、`分镜一`、`原创发布 ——`、`舆论反噬`、`轮播`
- `.sb__frame` / storyboard / replay / video = 0
- `EvidencePair.vue` / `IntakeChapter.vue` 无 `setInterval` / `setTimeout` / rAF；`ThreeFrameStoryboard` 未被引用
- 保留：
  - `.evidence__title` = `（1）被偷走的脸`
  - `.evidence__lead` = `群众举报时收集的证据记录在这里。`
  - `.evidence__visual-title` = `证物 1-1 ｜ 取证影像：一张脸被「偷走」的十秒`
  - `FACE-THEFT TRACE · B-01` / `取证记录 B-01 · 一张脸的十秒去向`
- 1440：2 列（543px × 2），左右并排
- 390：1 列（316px），上下排列
- 图片显示比例与 natural 比例一致（误差 < 2%）：未裁切
- `docW=innerW`、pair 无横向溢出

截图：`08-evidence11-static-1440.png`、`08-evidence11-static-390.png`、`09-full-intake-ev11.png`。

### 2.9 完整幕流回归

`09-full-flow.mjs` 实际走通：

`hero → intake → 法庭 → homogeneous → wash → vulgar → pleasure → creator → capacity → quality → boundary → board → ending → sources → hero`

| 检查 | 结果 |
|---|---|
| hero 页脚 | `进入案件导览 →` |
| 法庭完成 | 阅卷 3 条 → 呈证 3 份 → 裁决一/二 → 敲槌 → 收槌；进入 homogeneous |
| hub 三卡 | 3 张，全部 `<button>`；`disabled=false`、无 `aria-disabled=true`；初始章 `准予查证` |
| face 显式返回 | 完成 → 停留 → `返回三选一` → 回 hub，章 `已归档` |
| voice 显式返回 | 完成 → overlay 仍在、场景仍 homogeneous → `返回三选一` → 回 hub，章 `已归档` |
| wash | 5 组完成 → 法院结论 → `前往低俗化` → vulgar |
| 页脚证据 | vulgar/pleasure/creator/capacity/boundary 依次钉；board 显示 `已拼合 6 / 6`、`.eb-frame[data-pinned="6"]` |
| quality | 只有 05 + 标题 + 证据待上传；页脚继续 |
| 5-2 | 2 张卡，桌面两列；翻转正常 |
| board | 9 张视觉卡、6/6、红丝线；页脚 `查看结案陈词` |
| ending → sources | 页脚 `查看证据清单`；sources 标题 `证据清单 · 数据来源与说明`、38 个链接、页脚 `回到卷宗` |
| sources → hero | 返回 hero；导航 12 项全部解锁，当前 `卷宗` |
| 计时器 | capacity 时钟 `0 分 29 秒`；2.4s 后 `0 分 32 秒`；整数计数从 `0` 到 `1`（1 分 07 秒，约 66 秒/部，符合 1300 部/天） |
| console error | **0**（7 个脚本 + 4 个探针均为空） |

- 所有推进均通过按钮点击；未发现 1.2s / 300ms 自动跳幕。
- 页脚钉证据、证据板 6/6、三卡完成章、显式返回均工作。
- 计时器只有一个共享 interval（`useSessionClock`）；CapacityAct 不创建自己的 interval。

截图：`09-full-hero.png`、`09-full-intake-ev11.png`、`09-full-hub.png`、`09-full-voice-summary.png`、`09-full-vulgar.png`、`09-full-pleasure.png`、`09-full-capacity-timer.png`、`09-full-quality.png`、`09-full-boundary.png`、`09-full-board.png`、`09-full-ending.png`、`09-full-sources.png`、`09-full-hero-return.png`、`09-full-nav-visited.png`。

### 2.10 文案 / DIFF

方法：

- 以 V2 的 DOM 文案快照 `_work/qa-v2/logic/copy-dom.json` 为基线（12 幕 scene 模式可见块）。
- 本轮重新走完整幕流，按同一套 `p/h1–h4/li/blockquote/figcaption/th/td` 可见块抽取到 `copy-dom-v3.json`。
- 对动态值做归一：计时、Live 计数、拼板 meter、三卡状态（`准予查证/已归档/封存中`）；creator 工资条的数字滚动动画只归一当前帧数字，另用最终帧核对。
- `added block` 若已存在于 V2 快照 `text` 中，则判为抽取差异；04 伞标题单独按 V2 已授权结构标题处理。

逐幕结果：

| 场景 | text 是否等 | 变更 | 判定 |
|---|---|---|---|
| hero | 是 | 无 | 未改 |
| intake | 否 | 删 2 个旧图注块；`frames` 3→0；文本 1222→1128 | **用户授权**：1-1 三帧旧图注 / 重放 / 三帧说明移除 |
| homogeneous | 是 | 无（三卡状态词归一） | 未改 |
| vulgar | 是 | 无 | 未改 |
| pleasure | 是 | 无 | 未改 |
| creator | 仅 04 伞标题 | 新增 `AI 短剧的内容春天 · 产能的狂飙`；工资条动画帧数字归一 | **V2 已授权结构标题，不是 V3 新增**（`COPY-DIFF.md` V2 §2.1；`QA-V2-LOGIC.md` §15.2）；最终值 8,000 / 10,000 / 7,000 |
| capacity | 仅 04 伞标题 | 同上 | **V2 已授权结构标题**（同上） |
| quality | 否 | 21→27 字，追加 `证据待上传` | **用户要求** |
| boundary | 否 | 翻转卡 3→2；旧导语“三张卡片” → “两张卡片” | **用户要求** |
| board | 是 | 无 | 未改 |
| ending | 是 | 无 | 未改 |
| sources | 是 | 无 | 未改 |

具体 diff：

- intake 删除块：
  - `① 原创发布 —— 发布时仅 38 个赞的汉服写真，成了流水线的原材料`
  - `三帧分镜 · 原创发布 → 被盗用 → 舆论反噬 ｜ 情境化 AI 演绎 · 非真实素材`
  - 文本 diff 还移除了 `① ② ③ ↻ 重放三帧` 这组旧控件文字
- intake 新增块：0；`FACE-THEFT TRACE · B-01 / 取证记录 B-01 · 一张脸的十秒去向` 在 V2 快照 text 中已存在，只是 V2 抽取块时未捕获，判为抽取差异
- boundary：
  - 移除：`查到结尾，还有三张卡片没翻开——它们记的是这条流水线的另一种可能。逐一点开。`
  - 新增：`查到结尾，还有两张卡片没翻开——它们记的是这条流水线的另一种可能。逐一点开。`
  - `.flip-card` 3→2；页面无 `（叁）`
- quality：
  - 前：`05 AI 短剧的内容春天 · 高质量内容`
  - 后：`05 AI 短剧的内容春天 · 高质量内容 证据待上传`
- 其余正文、数据、引文、结论：逐幕 `text/blocks/headings/counts` 全等；7 个未授权场景没有任何新增或改写。
- 注：`intake.js` 数据中仍保留 `frames` / `caption` 字段，但当前组件不再渲染；可见文案已无旧图注。若要求“数据也删”，需另行派单。

机器结果：`copy-diff-v3.json`；当前快照：`copy-dom-v3.json`。

## 3. 问题 / 风险

### 3.1 无阻断问题

- 10 项全部 PASS；没有需要修复的 FAIL。
- 所有测试脚本最终 console error / pageerror = 0。
- 本会话未修改 `src/`；只写 `_work/qa-v3`、`_ops/qa-v3` 与本报告。QA 期间外部对 `src/styles/base.css` 的写入见 §3.3；未 build。

### 3.2 观察（非阻断）

1. **390 FloodOverlay 的 tags 顶部余量很小**：warning bottom 46.78px，tags top 48px，只有 1.22px；主题开关浮层覆盖 tags 顶部区域（开关 20–70px，tags 从 48px 开始）。本轮要求只检查“warning 文字不被重叠 / tags 在 warning 之下 / 无横向溢出”，均满足；375 抽查也通过（warning bottom 94.41 / tags top 99.19）。若后续要求 tags 完全避开主题开关，可把 ≤899 的 `.flood__tags` 顶部 inset 从 `3rem` 提到约 `4.5rem`（或按主题开关底边让位）。文件：`src/components/cover/FloodOverlay.vue`。
2. **计时器整数计数约 66 秒才 +1**：按 1300 部/天换算，属于数据口径，不是计时器故障；短时间观察会看到 `0`。
3. **creator 工资条是数字滚动动画**：V2 快照与 V3 截图会落在不同中间帧；本轮已用 animation 归一 + 最终帧（8,000 / 10,000 / 7,000）核对，未发现数据改写。
4. **5-2 翻转后的 sr-only `aria-live` 会复述卡背全文**：这是读屏播报，不是可见第三张卡；`.flip-card` = 2、页面无 `（叁）`。

### 3.3 QA 期间源码漂移（需主会话知悉）

- 2026-11-27 **20:47:16**，`src/styles/base.css` 被外部写入（新增 `--cork-45-layer`、`.scene-stage::after`、`.hero__inner::after` 等纹理层，约在当前文件 79–120 行附近）。
- 该写入**不是本 QA 会话产生**；本会话只读 `src/`，只写 `_work/qa-v3`、`_ops/qa-v3` 与本报告。
- preview `dist/assets/index-DwQl6uzo.js` 仍是 **20:17:32**，未包含这次 CSS 改动；本报告所有 UI 数字与截图对应 20:17:32 的 dist。
- 逻辑 / 文案数据源未被改动（`base.css` 不承载正文）；但若以当前 `src/` 为准，需要重新 build 后再做一次视觉 / 回归复核。
- 检查范围内未发现其他 `src/` 文件在 QA 期间被改。

## 4. DONE / PARTIAL / BLOCKED

**DONE**（以 20:17:32 的 preview dist 为准；QA 期间外部 `base.css` 漂移待重建复核，见 §3.3）

- 10 项必测全部 PASS。
- 全量重置、无 setItem/getItem、静态 12 幕与普通锚点均实测通过。
- 完整幕流、三卡自由、显式返回、页脚钉证据、证据板 6/6、计时器、console 0 均通过。
- 文案 diff 只出现用户授权 / V2 已授权的变更。

## 5. FILES

### 脚本（`<repo-root>/../_work/qa-v3/logic/`）

- `lib-v3.mjs`
- `01-reset-static.mjs`
- `02-boot-chip-flood.mjs`
- `04-judge-book.mjs`
- `05-face-grid.mjs`
- `07-08-boundary-evidence11.mjs`
- `09-full-flow.mjs`
- `10-copy-diff.mjs`
- 辅助探针：`00-probe.mjs`、`00b-judge-probe.mjs`、`00c-nav-probe.mjs`、`00d-flood-375.mjs`
- 输出：`*.out.txt`、`copy-dom-v3.json`、`copy-diff-v3.json`

### 截图（`<repo-root>/../_ops/qa-v3/logic/`）

- 重置：`01-reset-seeded-boot.png`、`01-reset-hero.png`、`01-reset-nav.png`、`01-reset-hub-after-court.png`、`01-reset-pleasure-unpinned.png`、`01-reset-light-hub.png`、`01-reset-reload-hero.png`、`01-static-12acts-top.png`、`01-static-anchor-ev21.png`、`00c-nav-click-panel.png`
- 封面：`02-chips-dark-selected.png`、`02-chips-dark-hover.png`、`02-chips-light-selected.png`
- 洪水：`02-flood-1440.png`、`02-flood-390.png`
- 法庭：`04-judge-book.png`
- 九宫格：`05-face-overlay-before.png`、`05-face-overlay-done-tray.png`、`05-face-returned-hub.png`
- 5-2 / 1-1：`07-52-static-1440.png`、`07-52-static-1440-flipped.png`、`07-52-static-390.png`、`08-evidence11-static-1440.png`、`08-evidence11-static-390.png`
- 完整幕流：`09-full-*.png`（hero / intake / hub / voice / vulgar / pleasure / capacity / quality / boundary / board / ending / sources / return / nav）

## 6. SELF-CHECK

- [x] 已读 `QA-V2.md`、`SCENE-V2.md`、`DESIGN-V2.md`、`scene.js`、`progress.js`、`useTheme.js`、`index.html`、`IntakeChapter`、`EvidencePair`、`FaceExperiment`、`QualityChapter`、`FlipEvidenceCards`、`FloodOverlay`、`Book3D`、`base.css`
- [x] 预览 200；dist `index-DwQl6uzo.js` 时间 2026-11-27 20:17:32；未再 build
- [x] 7 个正式脚本最终均无 FAIL，均 `errors.0 PASS`
- [x] 全量重置用 localStorage seed + reload + skip；同时用 Storage 探针记录运行时调用
- [x] 完整幕流真实点击推进，未用源码 / store 注入绕过
- [x] 5-2 / 1-1 在静态 1440、390 两档量测布局
- [x] 九宫格 before / after 均量测 `currentSrc` 与 `naturalWidth`
- [x] 文案 diff 对 V2 快照逐幕比对，动态值与 V2 已授权项单独归类
- [x] 只写 `_work/qa-v3`、`_ops/qa-v3` 与本报告；本会话未写 `src/`
- [!] 检测到外部写入 `src/styles/base.css`（20:47:16），dist 未重建；见 §3.3
- [ ] 未重跑 build / dev / git（按任务要求）

## 7. RISKS

- 390 下 tags 与主题开关浮层有叠放关系；本轮要求均满足，但视觉余量仅约 1px，若后续改字号 / 文案可能越界。
- 计时器整数计数需要等待约 66 秒才进位；短时自动化容易误判为“不增长”。
- creator / capacity 含动画中间帧，做文案 diff 时必须归一，否则会误报。
- 5-2 的 sr-only live 文本会复述卡背；grep 到重复授权文案时需区分可见正文与读屏播报。
- 本轮只覆盖 Edge headless；Safari / Firefox、真实 safe-area、触屏 hover 未覆盖。
- **源码 / dist 漂移**：`src/styles/base.css` 在 QA 期间被外部写入（20:47:16），但 dist 仍是 20:17:32；当前 `src/` 的纹理改动尚未经过 build / 视觉复核。

## 8. BOUNDARY

- 只验收现有 preview，不验证 `npm run build`、静态资源 200/206、音频实际播放。
- 未测 `?motion=reduced`（本轮只测 full + `?static=1`）。
- 未测移动端导航抽屉 / Esc / 遮罩、hash 回跳、跨幕滚轮等 V2 项；这些不在 V3 必测清单。
- 未在真实 390 设备上测 safe-area；headless 的 `env(safe-area-inset-*)` 为 0。
- 本报告基于 20:17:32 的 dist；20:47:16 的外部 `base.css` 改动未进入 dist，未复核。
- 未修改源码；所有截图来自当前 dist。

## 9. 复跑

```powershell
cd <repo-root>/../_work/qa-v3/logic
node 01-reset-static.mjs
node 02-boot-chip-flood.mjs
node 04-judge-book.mjs
node 05-face-grid.mjs
node 07-08-boundary-evidence11.mjs
node 09-full-flow.mjs
node 10-copy-diff.mjs
```

最终结论：**DONE / PASS**。
