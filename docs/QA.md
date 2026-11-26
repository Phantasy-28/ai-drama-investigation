# QA 验收报告 · AI 短剧狂飙

- 验收日期：2026-11-27（Asia/Shanghai）
- 验收对象：`ai-drama-investigation` QA 收口工作树（提交 `86d08f3`）
- 部署状态：已部署到 <https://phantasy-28.github.io/ai-drama-investigation/>；GitHub Actions build/deploy 成功（2026-11-27）。
- 结论：**PASS WITH NOTES**
- 是否可进入部署：**是**（构建、运行时、核心交互与视觉验收均通过；部署由主会话执行）

---

## 0. 摘要

- `npm run build`：0 error，734 modules，约 4.1s；仅 1 条 ECharts chunk > 500 kB 的体积 warning（见 §1）。
- 预览地址：`http://localhost:4174/ai-drama-investigation/`（未占用 4173）。
- 全量浏览器回归（1440×900 / 390×844）：console error 0；无 404；图片请求全部 200，音频 Range 请求 206（`?static=1` 预载 abort 见 §11）。
- 三卡强制流程、`?reset=1`、刷新持久化、Esc 不完成、5 次开关清理、焦点回归均通过。
- `?static=1` 与 `prefers-reduced-motion`：pin 0、三卡文档流展开、图表最终态、CHASE 全图、拼板 6/6。
- 色相审计：16 张截图全部 < 60%（最高 36.1%），达到 BRIEF 目标，也满足“<38%”的收口口径。
- 修复了验收中发现的 P0 视觉/交互问题：标题断行、默认主题、移动端横向溢出、焦点回归、静态生成器最终态、LIVE 舞台首屏裁切、浅色主题暖色大面积、拼板棕底、图表标注遮挡。

---

## 1. 构建与运行

### 命令

```powershell
npm run build
npm run preview -- --port 4174 --strictPort
```

### 结果

- `npm run build`：**EXIT 0**，`✓ 734 modules transformed`，`✓ built in 4.05s`。
- warning（唯一）：`echarts-DcRbWSSB.js 549.58 kB │ gzip: 184.71 kB`，超过默认 500 kB 提示线。属于 ECharts 按需引入后的单 chunk 体积提示，不是构建错误；未在 QA 阶段改打包策略。
- `dist/index.html` 资源路径为 `/ai-drama-investigation/assets/...`，base 正确。
- `src` / `dist` 中 `data:image/(jpeg|png);base64` 命中数 = 0。
- 资源：`src/assets/images` 22 个 AVIF + 22 个 WebP；`src/assets/audio` 2 个 MP3。
- 全程 console error 0；`requestfailed` 只出现在 `?static=1` 下音频预载被浏览器主动 abort（子幕内点击播放时为 206 且 `currentTime` 正常推进，见 §7）。

### 首屏/运行

- 全新 profile、系统为浅色偏好时，首访 `<html data-theme="dark">`，开屏为「深 · 暗房」；`localStorage` 无主题键。
- 开屏主题切换「深 · 暗房 / 浅 · 档案纸」即时生效；导航切换器与开屏共用同一状态，刷新保留。
- 生成器 chips / 模板 buttons / 生成按钮在 1440 与 390 均可读、可点；跳过按钮可用。
- 跳过/立案进入正文后：`.boot` 移除、`body` 内联 `overflow` 清空、`#hero` 可见、`ScrollTrigger.refresh()` 已执行。
- 立案完整路径也已实测：选择关键词 + 模板 → 生成 → 结果 → “让这部剧上线，看看会发生什么 →” → 热搜洪水 → “立案调查 →”；最终 `.boot`/`.flood` 均移除、body 解锁、焦点落到 `#main`、console error 0。截图：`_ops/qa/boot/`。

---

## 2. 双主题与视觉

### 覆盖范围

封面、导航、导览、三卡 hub、三个子幕、低俗化、爽感、创作者、产能、高质量、边界、拼板、结尾、来源均随主题切换。深浅两套截图见：

- `_ops/qa/static/dark/` 与 `_ops/qa/static/light/`
- `_ops/qa/hue/*.png`（boot / hero / hub / pleasure / capacity / board 双主题）
- `_ops/qa/visual2/capacity-*-static-*.png`（LIVE 舞台修复后）

### 图表

- 5 张 ECharts 在 `?static=1` 下均渲染 canvas；容器背景透明，衬在浅纸/暗房底色上，不存在“亮色主题图表容器/画布是深色底”的问题。
- 图表 option 含 `animation: false`（reduced/static）；实际截图见 `_ops/qa/hue/pleasure-chart-*.png`、`capacity-chart-*.png`。
- 修复：`chartMarket` 的“2024 年电影票房 425 亿元” markLine 标签由右上角改为左侧起点，避免压住 2024/2025 柱体；文字与虚线保留。

### 标题断行

- 1440×900 下所有 H2（含 05、06）与 04 子幕 H3（含「狂飙的产能：被 AI 改写的生产逻辑」「被挤压的创作者：技术红利下的劳动困境」）均为**单行**。
- 全局 `.section-title` 去掉 22ch/34ch 截断，改为占满 58rem 章节头；移动端用 `<wbr>` 在「：，、；」后提供自然断行点，并加 `word-break: keep-all`；`textContent` 未变，未新增/改写文案。
- 390×844 实测断行示例：
  - 举报：一张脸，／演了一部她不知道的戏
  - AI 短剧的侵权温床／· 同质化内容
  - AI 短剧的内容春天／· 高质量内容
  - 边界与归途：／在狂奔中锚定方向
  - 六张证据，／拼回这条流水线
- 未使用逐字 `<br>`。

### 对比度（计算值，正文 ≥ 4.5:1）

| 主题 | 选择器 | 对比度 |
|---|---|---:|
| dark | `.section-title` | 14.83 |
| dark | `.section-lead` / `.evidence__detail` | 9.22 |
| dark | `.hub-card__meta` | 8.12 |
| dark | `.theme-toggle--nav` | 9.22 |
| light | `.section-title` | 12.07 |
| light | `.section-lead` / `.evidence__detail` | 4.62 |
| light | `.hub-card__meta` | 5.21 |
| light | `.theme-toggle--nav` | 4.62 |
| light | `.eb-card__cap`（浅纸卡） | 7.47 |

- 亮色主题最低正文对比度 4.62:1，仍高于 AA 4.5:1。
- 锁定卡同时有「封存中」文字、灰度图片、`aria-disabled`，不只靠颜色表达状态。

---

## 3. 三卡强制流程（桌面 full-motion，1440×900）

测试脚本：`_work/qa-tools/audit-flow.mjs`；报告：`_ops/qa/flow/report.json`。

| 步骤 | 实测结果 |
|---|---|
| `?reset=1` 首访 | 卡 1 `is-available`（准予查证）；卡 2/3 `is-locked`（封存中，`aria-disabled="true"`） |
| 点击锁定卡 2 | overlay 数 0，无跳转 |
| 钉上导览证据（#intake pinbar） | 同质化 hub 挂载；卡 1 可点；卡 2/3 仍封存 |
| 卡 1：证物 1-2 | overlay 打开；9 张设定卡全部点击后判词变为“9 部剧 · 9 套妆造…”；1.35s 后完成 + 1.2s 收束，自动回 hub |
| 卡 1 完成态 | 卡 1 `is-done`；卡 2 `is-available`；store `cards.face=true`；焦点回卡 1 |
| 卡 2：盲测 | A/B 选择后显示“✔ 答对了！真声是 A，B 是 AI 语音克隆…”；自动收束回 hub；卡 3 解锁 |
| 卡 3：洗稿 | 5 组检材全部判定；提交按钮可用；法院结论/得分显示（本次 4/5）；自动收束回 hub |
| 三卡完成 | 3 张卡全部 `is-done`；store 三卡 true；hub pin 销毁，`.pin-spacer` 2；自动滚到 `#vulgar`（scrollY 6697，vulgarTop 6721，差 24px） |
| 刷新 | 三卡完成态保留；`store.cards` 全 true；`pinned:["intake"]`；hub 不再创建 pin；无 boot 遮挡（跳过后） |
| 提前 Esc | 卡 1/2/3 均在未完成时关闭：overlay 0、body 解锁、无完成标记、不误解锁下一张 |
| 连续开关 5×3 | 15 次全部：overlay 始终 0、ST 计数稳定 10、`.pin-spacer` 稳定 2、body 内联 overflow 清空、焦点 15/15 回到对应触发卡 |

结论：强制顺序、完成判定、自动返回、自动滚章、持久化、Esc 回退、焦点/滚动清理全部通过。

---

## 4. 静态降级（`?static=1`）

测试脚本：`_work/qa-tools/audit-static.mjs`；报告：`_ops/qa/static/report.json`。

- `data-motion="static"`；`ScrollTrigger` 实例 0，`.pin-spacer` 0。
- Boot 以内联文档流呈现；生成器直接显示最终结果（`genTitle: 《山海奇镜之劈波斩浪》`），不跑打字机/假进度，不自动播放音频。
- 11 个章节全部解锁，`.chapter.is-locked` 0；每章高度/文本量见报告，不存在空白幕（05 高质量空章除外，仅标题）。
- 三卡：`.hub-expanded__item` 3；9 张设定卡、2 条音轨、5 组洗稿检材全部展开；hub 顶部三卡保留为锚点目录。
- 图表 5 张 canvas；CHASE 进度 100，9/9 事件可见，末条旁白“规则晚了三年才到齐——但它到了。”
- 拼板：9 张卡、6 个圆点全亮、10 条红丝线、`data-complete="true"`、“已拼合 6 / 6”。
- 来源：32 `<li>`、38 `<a>`、36 个唯一 URL。
- 390×844 下同样无横向溢出，图表宽度 309/332 ≤ 390。

---

## 5. 移动端 390×844

测试脚本：`_work/qa-tools/audit-mobile.mjs`；报告：`_ops/qa/mobile/report.json`；截图：`_ops/qa/mobile/`。

| 项目 | 实测 |
|---|---|
| 横向溢出 | `scrollWidth = 390`，`innerWidth = 390`，overflow 0（深浅主题一致） |
| 三卡横滑 | `.hub-cards` display flex，scrollWidth 1008 / clientWidth 390；`scroll-snap-type: x mandatory`；单卡 326px = 83.5vw（≥80vw）；3 个指示点，滚动后 active dot 正确切换 |
| 子幕 overlay | 面板 844px 全屏；内部滚动 clientHeight 673 / scrollHeight 1629；滚动后关闭按钮仍在首屏；body 锁滚动→关闭恢复；焦点回卡 |
| 导航 | 汉堡按钮打开抽屉，10 条链接；body 锁滚动；Esc 关闭，样式恢复 |
| 拼板 | 卡片流 grid，9 张卡、无超出视口；SVG 红丝线 `display:none`，等价信息由卡片标题/图注保留 |
| 图表 | 5 张 canvas，宽度 309/332，均在 390 内，不裁切 |
| 移动端标题 | 全部 2 行，断点仅在标点/分隔符，无词中断行 |

---

## 6. ScrollTrigger / pin 计数

测试桌面 1440×900，full-motion，Edge headless。

| 场景 | ST 实例数 | pin 数 | `.pin-spacer` |
|---|---:|---:|---:|
| `?reset=1` + 跳过后 | 9 | 2（hero / board） | 2 |
| 钉上 intake 后 | 12 | 3（hero / hub / board） | 3 |
| 三卡全部完成后 | 9 | 2（hero / board，hub pin 已销毁） | 2 |
| 全章节解锁 + 全组钉上后 | 17 | 3（hero / capacity / board） | 3 |
| 滚到页尾 | 9 | 3 | 3 |
| 回到顶部 | 9 | 3 | 3 |
| 子幕 5×3 开关后 | 10 | 2 | 2（稳定） |
| `?static=1` | 0 | 0 | 0 |
| `?motion=reduced` | 0 | 0 | 0 |
| 390×844（static） | 0 | 0 | 0 |

**说明（已在 BRIEF 同步口径）：** 桌面为 **4 个 pin 点位**（hero/hub/capacity/board），但 hub pin 在三卡完成时按 ARCHITECTURE §5.3 动态销毁，capacity pin 需要三卡完成并逐组钉上后才创建，两者互斥；因此**同时最多 3 个**，组合随状态在 hero+hub+board 与 hero+capacity+board 之间变化。这是设计口径，不是泄漏。

其他清理：打开/关闭子幕各 5 次、主题切换 5 次、滚到页尾再回顶部，未出现重复 overlay、重复 pin spacer 或 console error；ST 计数回到所在状态基线。

---

## 7. P1 交互抽查

| 项目 | 结果 |
|---|---|
| CHASE 拖动 | range 0→100：9/9 事件显示，末条旁白正确 |
| CHASE 自动推演 | 点击播放后 range 0→13（1.2s 采样），按钮“暂停 ⏸”；到 100 显示“重新推演 ▶” |
| 5-2 三卡翻转 | 前两张 `is-open`，第三张 `flip-card--blank` 点击不变、不补背面 |
| LIVE 计数器 | pin 住时 console 完整可见（340–577px）；时钟从 0 分 00 秒→0 分 02 秒；“约 0 部”在 2s 内保持 0 是 1300 部/天（≈0.015 部/秒）的取整结果，未改数据 |
| 拼板红丝线 | `.eb-strings.is-on`，10 条 path 的 `stroke-dashoffset` 到 0，印章显示，meter “已拼合 6 / 6” |
| 归档封存 | 点击“归档封存”→“本案已结”；`.sealbox.is-sealed`、`.sb-stamp.is-shown` 为真 |
| 音频 | 两个 mp3 均 206（Range）；点击 A 轨播放，`paused:false`、`currentTime:1.01`；B 轨保持暂停 |
| 键盘 | 聚焦 hub 卡按 Enter 打开 overlay；初始焦点关闭按钮；Esc 关闭；焦点回卡；body 解锁 |
| reduced-motion | `?motion=reduced`：boot 内联、0 pin、0 locked、hub 展开 3 项、9 卡、5 图、无音频播放 |

---

## 8. 色相审计

- 工具：Playwright（Edge）+ `sharp`，读 raw 像素。
- 统计口径：HSL `S > 0.25`、`L 0.15–0.90` 中 hue 30–45° 的占比；同时给出 QA.md 原口径 HSV（`S > 0.25`、`V 0.15–0.90`）的 `goldV` 交叉核验。
- 截图：1440×900，`_ops/qa/hue/`；报告：`_ops/qa/hue/hue-report.json`。
- 目标：每张 < 60%；收口目标 < 38%。

| 截图 | 高饱和像素数 | goldPct（HSL） | goldV（HSV） | 结论 |
|---|---:|---:|---:|---|
| boot-dark | 26,734 | 13.8% | 3.7% | PASS |
| boot-light | 19,800 | 16.2% | 4.7% | PASS |
| hero-dark | 27,209 | 14.0% | 3.6% | PASS |
| hero-light | 17,247 | 3.8% | 3.2% | PASS |
| homogeneous-dark | 21,713 | 23.6% | 5.3% | PASS |
| homogeneous-light | 6,478 | 17.8% | 10.9% | PASS |
| pleasure-dark | 19,433 | 36.1% | 4.1% | PASS |
| pleasure-light | 18,377 | 13.0% | 7.7% | PASS |
| capacity-dark | 27,300 | 10.4% | 2.5% | PASS |
| capacity-light | 13,661 | 4.9% | 4.7% | PASS |
| board-dark | 288,885 | 20.3% | 20.5% | PASS |
| board-light | 249,168 | 22.0% | 20.8% | PASS |
| pleasure-chart-dark | 124,576 | 2.4% | 0.6% | PASS |
| pleasure-chart-light | 113,547 | 0.7% | 0.7% | PASS |
| capacity-chart-dark | 83,986 | 5.6% | 3.0% | PASS |
| capacity-chart-light | 68,098 | 3.7% | 3.6% | PASS |

最高 36.1%，全部 < 38%，更低于 60% 目标。

### 为达标做的调整

- 浅色主题基础色由暖米色改为低饱和冷纸：`#e6e8e3 / #dde1dc / #f4f5f1 / #edf0ea`；`useTheme` 图表 palette、`theme-color`、`site.js` 同步。
- 拼板软木底改为青灰/深青纸板，`cork.svg` 改为青灰纹理；卡片纸改为冷白；红丝线、红章保持酒红。
- 三卡 hub 的照片降饱和（`grayscale(.68) sepia(.06) saturate(.72)`），保留档案/暗房气质，减少大面积肤色/棕调。
- LIVE 时钟、增速数字、waffle 年份由金色改为青绿主色；容量章金色只留在边线与按钮边框。
- 以上均未改正文/数据/引文/结论。

---

## 9. 文案核对

来源：DOM 实测（`?static=1`）+ `docs/COPY-DIFF.md` 对照。QA 未改写任何正文、数据、引文、结论、URL。

| 核对项 | 结果 |
|---|---|
| 两条“举报记录：”无 ①/② | PASS（`举报记录：一张 38 个赞…`、`举报记录：某短剧 44 集…`；`record1NoCircle=true`） |
| 证物 1-1 三帧在导览内 | PASS（`#intake .sb__frame` = 3） |
| 1-1 删重后保留“2024 年 2 月 19 日发布，被盗用并经媒体关注后…38.2 万” | PASS；无“桃花簪/反派/三个月无商拍/起初 38 赞”重复事实 |
| hub 三卡标题/标签 | PASS（同一张脸/换脸；被克隆的声音/声音；被打劫的创意/洗稿） |
| 02 低俗化 H2 + 八条红线 | PASS（`#vulgar` 内 H2 正确，`.vulgar-grid__item` = 8） |
| 03 爽感不再含低俗化块 | PASS（`#pleasure` 无 `.vulgar-fold` / `#redlineFold`） |
| 04 新 H2 + 两个子幕 | PASS（H2“AI 短剧的内容春天 · 产能的狂飙”；`#creator`、`#capacity` 均存在） |
| 05 只有章标题 | PASS（`#quality` 文本长度 17，无 `.chapter-body`，无正文/待续） |
| 边界 5-2 第三张空卡 | PASS（第三张仅正面「结案前 · 勿拆 / 证物 5-2（叁）」） |
| 拼板仍写“六张证据” | PASS（H2“六张证据，拼回这条流水线”；meter“已拼合 6 / 6”） |
| 来源 32 li / 38 a / 36 唯一 URL | PASS |
| 四个结构标题、01–06 序号 | PASS |
| 无新增“编者按/解读/待续/高质量正文” | PASS（全局检索未出现新增文案） |
| 未改 `package.json` / 文案数据 / 引文 URL | PASS |

---

## 10. 本地 QA 证据（未随仓库发布）

以下路径为本地验收产物，不含本机用户名；仓库只保留本报告与源码。

- 构建日志：`_ops/qa/final-build.log`
- 色相：`_ops/qa/hue/`（16 张）+ `_ops/qa/hue/hue-report.json`
- 静态/双主题：`_ops/qa/static/dark/`、`_ops/qa/static/light/` + `_ops/qa/static/report.json`
- 三卡流程：`_ops/qa/flow/` + `_ops/qa/flow/report.json`
- 开屏立案路径：`_ops/qa/boot/` + `_ops/qa/boot/report.json`
- 移动端：`_ops/qa/mobile/` + `_ops/qa/mobile/report.json`
- CHASE / 5-2 / 拼板丝线 / 归档：`_ops/qa/misc/`
- 标题与 LIVE 修复复验：`_ops/qa/visual2/` + `_ops/qa/visual2/report.json`
- 对比度原始数据：`_ops/qa/contrast.json`

---

## 11. 未解决 / Notes

1. **桌面 pin 同时 3 个**：BRIEF 已明确为“4 个 pin 点位、同时最多 3 个”，hub pin 与 capacity pin 因解锁链路互斥；不保留已完成三卡的 hub pin。
2. **LIVE 整数计数首分钟可能一直是 0**：数据为 1300 部/天，约 66 秒才到 1；时钟每秒增长。未改数据；若演示需要更直观，需要产品决定是否改口径。
3. **音频响应为 206（Range）**，不是 200；属于正常分段响应，播放/进度/暂停均通过。`?static=1` 页面卸载/滚动时预载请求会被浏览器 abort，不产生 console error。
4. **构建 warning**：ECharts chunk 549.58 kB > 500 kB；非错误。若要清零，可在主会话决定是否拆分/调高 `chunkSizeWarningLimit`。
5. **首访固定深色**：已同步 ARCHITECTURE §4.2 为“无存储时默认 dark”；用户选择仍写入 `drama-theme`，刷新保留。
6. **静态生成器自动展示一组最终结果**：使用现有 `crt.kw[0] × crt.tpl[0]` 数据（《山海奇镜之劈波斩浪》），不跑动画；未新增文案。属于静态最终态实现方式，供主会话知悉。
7. **GitHub Pages 已由主会话部署并验证**：线上首页 200，JS/图片/音频抽检 200；Actions build+deploy 成功。QA 阶段的本地 preview 只用于验收。
8. **工作树中的既有改动已随提交 `86d08f3` 一并入库**：`docs/BRIEF.md`、`docs/ASSET-MANIFEST.md`、`docs/DEPLOY.md`、`docs/SOURCE-MAP.md`、`.github/workflows/deploy.yml` 为 QA 前主会话的规范/部署改动；QA 未改写其内容。

---

## 12. 结论

**PASS WITH NOTES**。所有 P0 验收项通过；3 个 note 属于规范口径/构建提示/静态实现方式，不影响页面可演示性。已由主会话完成最终 commit、GitHub Pages 部署与线上 URL 抽检。
