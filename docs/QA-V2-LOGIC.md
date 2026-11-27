# QA-V2-LOGIC · 幕式舞台逻辑 / 文案 / diff 验收

> 验收对象：`http://localhost:4175/ai-drama-investigation/`（preview 已启动，本轮未 build、未重启服务、未改源码）
> 验收时间：2026-11-27 17:22–17:45（Asia/Shanghai）
> 视口：1440×900（主流程）、390×844（移动端）
> 浏览器：Microsoft Edge（Playwright `chromium.launch({ executablePath: msedge.exe })`）
> 脚本：`_work/qa-v2/logic/*.mjs`；截图：`_ops/qa-v2/logic/*.png`
> 结论：**初验 FAIL；修复后复验 PASS**。主流程、后续页脚、滚动、计时器、静态/减弱、移动端均通过；初验唯一的阻断项为“三卡乱序完成不持久化”（BUG-01），已修复并复验通过（§15）。另有 3 条 COPY-DIFF 文档与实现不一致项（低），已更新文档。
>
> **复验状态（2026-11-27 18:07 后，修复已合并并重新 build）：BUG-01 已修复，当前复验 PASS；见 §15。§1–§11 保留初验记录。**

---

## 1. 结果总表

| # | 验收项 | 结果 | 证据（脚本/截图） |
|---|---|---|---|
| 1 | 首访：开屏 → hero；导航只有「卷宗」真名，其余 `???`；visited 才可点 | **PASS** | `01-first-flow.mjs` 1.1–1.10；`01-boot.png`/`01-hero.png`/`01-nav-locked.png` |
| 2 | hero 页脚 → intake；intake 内部滚动、body 不滚；法庭入口 | **PASS** | `01-first-flow.mjs` 2.1–2.10；`01-intake-top.png`/`01-intake-scrolled.png` |
| 3 | 法庭阅卷→呈证→裁决一/二→敲槌→收槌；最后按钮 `pinAndGo('intake','homogeneous')` | **PASS** | `01-first-flow.mjs` 3.1–3.10；`01-judge-read.png`/`01-judge-laws.png`/`01-judge-evidence.png`/`01-judge-paper.png`/`01-judge-end.png` |
| 4 | 三卡全部可点、无灰锁/aria-disabled；任意顺序 | **PASS** | `02-cards.mjs` 4.1–4.3；`02-hub-initial.png` |
| 5 | face/voice 完成停留总结、按钮「返回三选一」，不自动 | **PASS** | `02-cards.mjs` 5.1–5.5、7.1–7.4；`02-face-summary.png`/`02-voice-summary.png` |
| 6 | wash 完成停留法院结论/得分、按钮「前往低俗化」→ vulgar | **PASS** | `02-cards.mjs` 6.1–6.6；`02-wash-summary.png`/`02-vulgar-after-wash.png` |
| 7 | 三卡乱序持久化：先 voice（face 未完成）再刷新 | **FAIL（BUG-01）** | `02-cards.mjs` 7.5/7.8；`02-hub-after-refresh.png` |
| 8 | 后续页脚 pin/推进全链路；pinned 与拼板 6/6 | **PASS** | `03-later-flow.mjs` 8.1–10.4；`03-vulgar.png`…`03-board-full.png` |
| 9 | 场景/滚动：一次 1 幕、body 不滚、只有 `.scene-scroll`、跨幕滚轮不切、切幕回顶 | **PASS** | `04-timer-state.mjs` 5.1–5.13；`04-scroll-check-hero.png` |
| 10 | 进度：刷新保留、`?reset=1`、hash、未 visited 不可进 | **PASS** | `04-timer-state.mjs` 6.1–6.4；`03-after-reset.png` |
| 11 | 计时器：从刷新起算、容量幕 0 起、无双时钟 interval、不跳秒 | **PASS** | `04-timer-state.mjs` 8.1–8.8；`04-capacity-clock.png`/`04-capacity-enter.png` |
| 12 | 文案/diff：两条举报、1-1 三帧、八条红线、爽感无低俗块、05 只有标题、6 证据、来源 32/38/36 | **PASS（正文）/ 3 条文档差异** | `07-copy-diff.mjs`；`copy-dom.json` |
| 13 | 静态/减弱：12 幕文档流、无锁、拼板 6/6、图表/CHASE 最终态 | **PASS** | `05-static-reduced.mjs` 10.1–10.14；`05-static-top.png`/`05-static-board.png`/`05-static-chase.png` |
| 14 | 390 移动端：抽屉、页脚、内部滚动、三卡横滑、无横向溢出 | **PASS** | `06-mobile.mjs` 12.1–12.12；`06-hero.png`/`06-drawer.png`/`06-hub-slide.png`/`06-wash-overlay.png`/`06-board-drawer.png` |
| 15 | 锁定内容不泄露：只当前幕挂载 | **PASS（有 DOM 残留备注）** | 每幕 `[data-scene-id]` = 1；见 §8 |
| 16 | console error | **PASS（0）** | 所有测试脚本 `ERRORS []` |

> 说明：`00-*`、`04b/04c`、`06b/06c/06d` 为定位用探针；`01-error/02-error/03-error/04-error/06-error` 是定位失败时的截图，不作为验收证据。

---

## 2. 首访 / hero / 导航

- 开屏 `.boot` 可见，按钮「跳过交互，直接阅读」；`?reset=1` 后 `drama-scene-v1`、`drama-progress-v1` 均为 `null`。
- 进入 hero：`[data-scene-id]` 唯一为 `hero`；`html[data-scene-mode="1"]`，body `overflow:hidden`，`window.scrollY=0`。
- 收起导航：`scene-nav__current-label` = 「卷宗」，11 个 `.is-locked`；每个锁定 dot 的 `aria-label` 均为「未解锁场景」，不含真名。
- 鼠标进入左缘 24px 热区：面板展开，12 项依次为 `卷宗 / ??? / … / ???`；当前项「当前」。
- 点击锁定项：仍为 hero，hash 保持 `#scene-hero`，出现 `???` tooltip；**不能进入**。
- hero 内容不含 `#intake`/`#homogeneous`/`#vulgar` DOM（后续幕未挂载）。
- hero 页脚按钮「进入案件导览 →」；点击后 `current=intake`，hash `#scene-intake`，`visited=["hero","intake"]`。

证据：`01-first-flow.out.txt`（1.1–1.10、2.1–2.3）；截图 `01-boot.png`、`01-hero.png`、`01-nav-locked.png`。

---

## 3. intake 与法庭

- intake 唯一挂载，`.scene-scroll` 高 3131 / 视口 900，内部可滚；滚轮滚动只改变 `.scene-scroll.scrollTop`（1200→2231），body 始终 `scrollY=0`，幕不切换。
- 两条举报记录（`.record`=2）；标题：
  - `举报记录：一张 38 个赞的汉服照，成了一部剧里的反派`
  - `举报记录：某短剧 44 集、约 90 分钟，其中两个片段用了 AI 换脸`
  - 均无 `①/②` 序号。
- 证物 1-1 三帧：`.sb__frame`=3；1-1 标题/lead/三帧/案件细节/受害注均在第一条记录内部。
- 「穿 上 法 袍」打开全屏法庭；完整点击链路：
  1. 法官手册点击 3 次 → 法条卡可见数 `1,2,3`；
  2. 本庭开庭 → 3 份证物全部呈堂 → 证据呈堂完毕；
  3. 「不成立」→ 继续审议；
  4. 「未尽审查义务，有责」→ 退庭宣判；
  5. 点击法槌 → 判决纸出现；约 5.4s（点击法槌后再计 1.2s 的观察窗口）后「回到卷宗 →」出现。
- 收槌段出现后等待 1.5s，仍停留 intake，不自动切幕；点击最后按钮后：
  - `current=homogeneous`，`visited` 增加 homogeneous；
  - `pinned` 包含 `intake`；
  - `.judge-overlay` 卸载，SceneStage 正常；切换前手动把 intake 的 `.scene-scroll` 置 700，切后 `scrollTop=0`。
- 全程无卡死/无重复推进；`SceneFooter` 不在 intake 显示（`showFooter=false`）。

证据：`01-first-flow.out.txt`（2.4–3.12）；截图 `01-intake-top.png`、`01-intake-scrolled.png`、`01-judge-read.png`、`01-judge-laws.png`、`01-judge-evidence.png`、`01-judge-paper.png`、`01-judge-end.png`、`01-hub.png`。

---

## 4. 三卡（含阻断 bug）

### 4.1 可点与自由顺序

- 初始三卡 `BUTTON`，class 均为 `is-available`；`disabled=false`、`aria-disabled=null`、`tabIndex=0`；无 `is-locked`。
- 逐张打开/关闭（✕）均成功，关闭后不标记完成；`cards.face/voice/wash` 仍为 false。
- 乱序实测：**voice → face → wash** 均能在当前会话内完成并显示「已归档」；没有灰锁/顺序提示。

### 4.2 face / voice 完成

- voice：点 A 判定后立即出现结果与注记；结果文本完整（含 `✔ 答对了！…` 与两条注记），overlay 保持打开 2.2s 以上，按钮「返回三选一 →」；不自动关闭。
- face：9 张设定卡全部点击，`clicked=9`，判词完成；约 1.35s 后完成托盘出现；等待 1.8s overlay 仍打开，按钮「返回三选一 →」；不自动关闭。
- 点击「返回三选一」回到 hub；本会话卡面显示「已归档」。

### 4.3 wash 完成

- 五组检材全部判定后提交；结果区出现「实质性相似成立」、法院认定全文与得分「4 / 5 项」；等待 1.8s 不自动跳转。
- 按钮「前往低俗化 →」点击后 `current=vulgar`，overlay 卸载；该步不 pin（infringement 由 vulgar 页脚 pin，符合 SCENE-V2）。

### 4.4 BUG-01：乱序完成不持久化

- **复现**：seed 到 homogeneous（pinned intake、cards 全 false）→ 打开声音 → 选 A → 完成 → 关闭 → 刷新。
- 完成时本会话 voice 卡显示「已归档」；但 `localStorage.drama-progress-v1.cards` 仍为 `{face:false,voice:false,wash:false}`。
- 刷新后 voice 卡回到「准予查证」，完成态丢失。
- 在 face 已完成、voice 未完成的情况下完成 wash，提交/结论均出现，但 `cards` 为 `{face:true,voice:false,wash:false}`，wash 同样丢失。
- 正序 face→voice→wash 则 `{face:true,voice:true,wash:true}`，刷新后三卡都保留。说明问题只在**乱序 + 旧 store 顺序门闩**。

证据：`02-cards.out.txt`（7.5、7.8、6.6）；刷新后截图 `02-hub-after-refresh.png`；正序对照 `08-inorder-footer.out.txt`（13.1–13.4）。

---

## 5. 后续页脚与证据

从 vulgar（仅 intake 已钉）真实点击页脚走完：

| 当前幕 | 页脚按钮 | 结果 | 新增 pinned |
|---|---|---|---|
| vulgar | 把侵权证据贴上线索板 → | pleasure | infringement |
| pleasure | 把爽感证据贴上线索板 → | creator | pleasure |
| creator | 把创作者证据贴上线索板 → | capacity | creator |
| capacity | 把产能证据贴上线索板 → | quality | capacity |
| quality | 继续到结案陈词 → | boundary | — |
| boundary | 把边界证据贴上线索板 → | board | boundary |
| board | 查看结案陈词 → | ending | — |
| ending | 查看证据清单 → | sources | — |
| sources | 回到卷宗 → | hero | — |

- 每次切换后：`[data-scene-id]` 唯一、body `overflow:hidden`、`scrollY=0`、`.scene-scroll.scrollTop=0`、hash 同步 `#scene-<id>`；无卡死。
- board：`data-pinned="6"`、`data-groups="6"`、`data-clues="8"`、`data-threads="10"`；meter「已拼合 6 / 6」+「六张证据到齐，推理链已连起」；9 张视觉卡（8 clue + 1 导览卡）全部 `is-pinned`；10 条红丝线与印章显示。
- 证据组最终 `["intake","infringement","pleasure","creator","capacity","boundary"]`。
- 已钉页脚复访：vulgar 且 infringement 已钉时，按钮显示「已钉上 · 继续 →」，点击直接到 pleasure，pinned 长度不变（不重复 pin）。

证据：`03-later-flow.out.txt`（8.1–12.4）、`08-inorder-footer.out.txt`（13.5–13.6）；截图 `03-vulgar.png`…`03-sources.png`、`03-board-full.png`、`08-footer-pinned.png`。

---

## 6. 场景 / 滚动 / 进度 / 计时器

### 6.1 单幕与滚动

- 12 幕逐一通过 hash 切换检查：每幕 `[data-scene-id]` 数量 = 1；body `overflow:hidden`、`scrollY=0`；页面级可滚元素扫描仅 `.scene-scroll`（其余可见 `overflow-y:auto/scroll` 且内容溢出的元素为 0）。
- 每幕把 `.scene-scroll` 滚到底再滚轮 1600：幕不变、body 不滚；切幕 `scrollTop=0`。
- sources 重点复核：等待 2.5s 后设 `scrollTop=1399`（max），连续 5 次滚轮 1200，`scrollTop` 保持 1399，scene 不变，body 0。
- 唯一的内部滚动子幕（法庭 / 三卡 overlay）打开时使用 `overflow:hidden` + `useScrollLock`；关闭后解锁（移动端 Esc 后 `body.classList` 无 `is-scroll-locked`）。

### 6.2 进度 / hash

- 刷新保留 `current` 与 `visited`：hero、intake、homogeneous、sources 均验证；hash 同步 `#scene-...`。
- `?reset=1`：清除 scene + progress，回到 hero，hash `#scene-hero`，导航重新变 11 个锁定点。
- 未 visited `#scene-intake` 直链：仍 hero，hash 回落 `#scene-hero`；未 visited `#scene-vulgar` 在 intake 中也被拒绝，hash 回落 `#scene-intake`。
- visited 后 hash 可回看；全 visited 时导航 12 个真名、0 锁定。
- **注意**：`?reset=1` 会留在 URL 上；之后刷新会再次清空，这是 reset 语义而非持久化失败（测试时已分离）。

### 6.3 计时器

- seed 直接以 capacity 刷新，首个采样（页面启动约 0.25s）为 `0 分 00 秒`；之后 300ms 采样 15 次：`0,0,0,1,1,2,2,2,2,3,3,3,4,4,4`，无跳秒；采样跨度 4.34s，显示跨度 4s（容差内）。
- 同一时刻只有 1 个 500ms `setInterval`（`useSessionClock`）；另有 GSAP 的 250ms active interval，与时钟无关。
- 刷新后归零；从 creator 停留约 3.2s 再点页脚进入 capacity，时钟显示 `0 分 04 秒`，证明不是进入 capacity 才起算。
- 全程只有一个 500ms interval，无双时钟。

证据：`04-timer-state.out.txt`（5.1–8.8）、`04c-interval-probe`（active `[250,500]`，500 的栈来自 session clock）。

---

## 7. 静态 / 减弱

`?static=1`：

- 12 个 `[data-static-scene]` 按 hero→sources 顺序存在；`data-motion="static"`、无 `data-scene-mode`；document `scrollHeight=31826`，body 可滚、未锁。
- 无 `.scene-nav` / `.scene-footer` / `.scene-stage`；`.static-reader__switch`「切换完整动效」存在。
- 三卡为 `<a>`，无 `is-locked`、无 `aria-disabled`；`.hub-expanded__item`=3（文档流展开）。
- board `data-pinned=6`、meter「已拼合 6 / 6」；CHASE `range=100`、`play.disabled=true`、9/9 事件可见；图表 5 个 `.echart` 滚入视口后 canvas 均有宽高。
- quality 文本仅「05 AI 短剧的内容春天 · 高质量内容」，`p=0`、`li=0`。
- sources 32 个 `.src-item`、38 个链接、36 个唯一 URL；结构头「共 40 条来源，其中 36 条附原文链接」保留。

`?motion=reduced`：

- 同样 12 幕文档流、无 nav/footer；board 6/6；CHASE 100%、9/9；图表 canvas 5 个；无 JS error。

证据：`05-static-reduced.out.txt`；截图 `05-static-top.png`、`05-static-board.png`、`05-static-chase.png`。

---

## 8. 锁定内容 / DOM 泄漏

- 首访 hero：无 `#intake`/`#homogeneous`/`#vulgar`，body text 无「举报记录」「AI 短剧的侵权温床 · 同质化内容」。
- 12 幕逐一检查，每幕只有当前 `[data-scene-id]`（1 个）。
- 备注：vulgar/pleasure/capacity 仍渲染旧 `PinBar` / `next-lead` / `vulgar-next` 节点，但 SceneStage 的 `display:none !important` 使它们不可见、不可点；这不属于另一幕组件挂载，但若“DOM 中不得有任何下一幕内容”按字面执行，需主会话决定是否改为 `v-if` 不渲染。当前屏幕上无泄漏。
- 所有 overlay 关闭后不残留（`.infringement-overlay`/`.judge-overlay` count=0）。

---

## 9. 文案 / diff

### 9.1 检查方法

用真实幕（seed 全 visited / 全 pinned，逐幕 hash 切换）抽取 DOM 可见文本。对 `src/data/**/*.js` 的所有字符串字面量去标签、去空白建立语料；另用 `_analysis/html` 的原始切片核对组件内硬编码的 hero 文案。`copy-dom.json` 保存了每幕 `text`、`blocks`、`buttons`、计数与初筛未命中块。

- 初筛 21 个“未命中”块，人工逐条分类：
  - hero 3 条：`_analysis/html/_hero.html` 第 4–8 行原始文案（仅删除旧 `.scroll-hint`）；
  - vulgar 8 条：`REDLINE.items` 的 `no + title + note` 字段拼接；
  - pleasure 4 条：证物 2-1 的 `no + title`，及供需对照行的 `label + value`；
  - creator 1 条：`TESTIMONY.name + meta`；
  - capacity 5 条：动态时钟/计数文本、两个 legend 拼接、ratio 与 fraction 拼接。
- **新增正文/解读：0 条**。

### 9.2 COPY-DIFF 对照表

| COPY-DIFF 条目 | 期望 | DOM / 数据实测 | 结果 |
|---|---|---|---|
| intake records[0].title | 删除 `①` | 「举报记录：一张 38 个赞的汉服照，成了一部剧里的反派」 | PASS |
| intake records[1].title | 删除 `②` | 「举报记录：某短剧 44 集、约 90 分钟，其中两个片段用了 AI 换脸」 | PASS |
| 证物 1-1 整块移入第一条举报记录 | H3 + P + 三帧 + 说明 + 案件细节 + 受害段 | `.record`=2；1-1 标题/lead/三帧均在第一条记录内；`.sb__frame`=3 | PASS |
| 案件细节删重复 | 不再有「被 AI 短剧《桃花簪》盗用生成反派角色，当事博主三个月未接到一单商拍；原帖起初只有 38 个赞」 | 该串不存在；存在「原作《痣是美貌的点缀》2024 年 2 月 19 日发布，被盗用并经媒体关注后，相关内容的获赞数已达 38.2 万。」 | PASS |
| infringement META.title | `AI 短剧的侵权温床 · 同质化内容` + 原 H2 副标题 | hub 标题 + 「隐形的侵权：看不见的「偷盗」路径」 | PASS |
| vulgar META.title | `AI 短剧的侵权温床 · 低俗化内容` | 幕头一致 | PASS |
| spring META.title | `AI 短剧的内容春天 · 产能的狂飙` | **DOM 中不存在**；creator/capacity 分别只显示子幕 H3 | **DIFF-DOC** |
| quality 空章 | 只有 `05` + 标题 | `05 AI 短剧的内容春天 · 高质量内容`；`p=0`、`li=0` | PASS |
| 三卡 title/tag | 同一张脸/换脸、被克隆的声音/声音、被打劫的创意/洗稿 | hub 三卡文本一致 | PASS |
| FLOW 状态词 | 封存中 / 准予查证 / 已归档 | 初始「准予查证」；完成后「已归档」；「封存中」数据保留但 V2 三卡无锁定态，未出现 | PASS（封存中未用） |
| FLOW.closeLabel | `回到卷宗 →` | `FLOW.closeLabel` 未被引用；三卡 overlay 实际为 `×` + aria「关闭」；法庭末按钮「回到卷宗 →」来自 `JUDGE.end.button` | **DIFF-DOC** |
| vulgar PINBAR 移到 02 末尾 | group `infringement` | vulgar 页脚 pin `infringement` → pleasure；旧 `.pinbar` display none | PASS |
| 章序号 | 01/02/03/04/05/06 | 01/02/03/05/06 章级可见；04 章级「CHAPTER 04 · 内容春天」未渲染，仅 creator/capacity 的子幕眉题「CHAPTER 03 · 线索三」「CHAPTER 04 · 线索四」 | PASS（04 章级缺，见 DIFF-DOC） |
| 1-1 三帧字幕 | SB_CAPS 原样 | 3 帧；字幕数据与 `intake.js` SB_CAPS 一致；场景内逐帧只显示当前字幕 | PASS |
| spring 两个原 H2 | 作为两个子幕标题 | creator「被挤压的创作者：技术红利下的劳动困境」；capacity「狂飙的产能：被 AI 改写的生产逻辑」 | PASS |
| boundary eyebrow | `CHAPTER 06 · 结案陈词` | 幕头可见 | PASS |
| 拼板 8 CLUES + 1 导览卡 | 9 张视觉卡、6 组、10 红丝线 | `.eb-card=9`、`data-clues=8`、`data-groups=6`、`data-threads=10` | PASS |
| 拼板六组中文标签 | 案件导览/侵权温床/复制的爽感/被挤压的创作者/狂飙的产能/边界与归途 | `BOARD_GROUPS.label` 未被 `EvidenceBoard.vue` 渲染/引用（只用 id）；六组中文标签在 DOM/aria 中不可见 | **DIFF-DOC** |
| 来源 32/38/36 | 32 li、38 a、36 unique URL；40/36 口径保留 | 32/38/36；结构头「共 40 条来源，其中 36 条附原文链接」 | PASS |
| 无新增正文/解读 | 只允许 COPY-DIFF 的结构/功能标签 | 21 个初筛未命中全部为字段拼接、动态值或原文 hero；0 新增散文 | PASS |

### 9.3 新功能标签（供补 COPY-DIFF）

| 标签 | 出现位置 | 来源 | 说明 |
|---|---|---|---|
| `返回三选一 →` | 三卡完成托盘 | `InfringementOverlay.vue:55` 硬编码 | COPY-DIFF 未列 |
| `前往低俗化 →` | 三卡完成托盘 | 同上 | COPY-DIFF 未列 |
| `关闭`（aria；可见为 ×） | 三卡 overlay 关闭 | `InfringementOverlay.vue:134` | COPY-DIFF 的 `FLOW.closeLabel` 未渲染，需改口径 |
| `证据托盘` / `待贴` / `已钉上` / `已钉上 · 继续` / `已钉` | 底部托盘 | `SceneFooter.vue:38,80,85,146,162` | COPY-DIFF 未列 |
| `案卷目录` / `展开场景导航` / `关闭场景导航` / `静态阅读` / `???` / `未解锁场景` / `当前` | 导航 | `SceneNavRail.vue:240,299,303,328,331,339` | COPY-DIFF 未列 |
| `进入案件导览` / `把侵权证据贴上线索板` / `把爽感证据贴上线索板` / `把创作者证据贴上线索板` / `把产能证据贴上线索板` / `继续到结案陈词` / `查看结案陈词` / `查看证据清单` / `回到卷宗` | 各幕页脚 | `src/data/scenes.js` `footerLabel` | COPY-DIFF 未列；属关键功能标签 |
| `已拼合` / `6 / 6` / `六张证据到齐，推理链已连起` / `全案证据 拼合完毕` | 拼板 | `src/data/board.js` `BOARD_COPY` | 进度/状态标签；COPY-DIFF 未列 |
| `归档封存` / `本案已结` / `报案人：下一个人` | 结案/登记簿 | `src/data/ending.js` | 交互功能标签；COPY-DIFF 未列 |
| `切换完整动效` | 静态阅读切换 | `src/data/site.js` + `StaticReader.vue` | COPY-DIFF 未列 |
| `准予查证` / `已归档` / `封存中` | 三卡状态 | `src/data/chapters/infringement.js` | COPY-DIFF 已列；`封存中` 当前不出现 |
| `跳过交互，直接阅读` / `立案调查 →` | 开屏/洪水 | `src/data/boot.js` | 原有功能词，可补 |
| `开屏风格` / `深 · 暗房` / `浅 · 档案纸` | 主题切换 | `src/data/site.js`/`boot.js` | 功能标签，可补 |
| `证据已钉上` | 托盘 live region | `SceneFooter.vue:84` | sr-only，不显示；可记 |

> 建议主会话在收口时补 `docs/COPY-DIFF.md`：至少补三卡托盘、导航、页脚、拼板进度、结案按钮五类；并把 `FLOW.closeLabel` 行改指向实际按钮或标注未使用。

---

## 10. 移动端 390×844

- 首访 hero：`docScrollWidth=390`、`bodyScrollWidth=390`、`scrollX=0`，无横向溢出。
- 导航：有 `.scene-nav__handle`；点击打开抽屉（`aria-modal=true`、scrim、body scroll lock）；标签同样「卷宗 + 11 个 ???」；Esc 关闭并解锁（`body.classList` 无 `is-scroll-locked`）。
- 页脚：可见，高 83px；`.scene-scroll` 底部安全区 136px > 83px；内部滚动可用、body 不滚。
- 12 幕逐一检查：`documentElement.scrollWidth=390`、body=390、scrollX=0；无横向溢出。
- 三卡：`.hub-cards` `scrollWidth=1008`、`clientWidth=390`、`scroll-snap-type: x mandatory`；可滑到 max 618（第 3 张），进度点同步第 3 个；三卡均为可点 `BUTTON`、无 disabled/aria-disabled。
- 打开 wash overlay：panel `scrollWidth=390/clientWidth=390`，关闭按钮可见，无横向溢出。
- 拼板 + 抽屉：无横向溢出；Esc/关闭按钮可收。
- 备注：`.scene-turn` 转场遮罩宽度约 484px 超出视口，但被 stage `overflow:hidden` 裁切，不形成页面横向滚动；`.chase__canvas` 760px 宽，在 boundary 绘图容器内裁切/缩放，页面宽度仍 390。视觉裁切由 QA-VISUAL 复核。

证据：`06-mobile.out.txt`；截图 `06-hero.png`、`06-drawer.png`、`06-hub-slide.png`、`06-wash-overlay.png`、`06-board-drawer.png`。

---

## 11. Bug 清单

### BUG-01 · 高 · 三卡乱序完成不持久化（阻断）

- **文件**：
  - `src/stores/progress.js:75-88`（`normalizeCards` 顺序推断）、`:183-202`（`isCardUnlocked` / `completeCard` 顺序门闩）；
  - `src/components/chapters/infringement/HomogeneousChapter.vue:186-194`（调用 `completeCard` 但忽略失败，`sessionReviewed` 只在内存）。
- **症状**：
  1. 先完成 voice（face 未完成）：界面显示「已归档」，但 `drama-progress-v1.cards.voice` 保持 false；刷新后回到「准予查证」。
  2. 先完成 voice/face 后完成 wash：wash 结论正常出现，但 `cards.wash` 不写入；刷新后 wash 也丢失。
  3. 仅正序 face→voice→wash 能全部持久化。
- **复现**：
  1. `?reset=1` → 进入 hero → 真实走到 intake 法庭收槌 → homogeneous；
  2. 打开「被克隆的声音」→ 选 A → 等待「返回三选一」出现；
  3. 关闭 overlay → `localStorage['drama-progress-v1'].cards` 仍全 false；
  4. 刷新 → voice 卡回到「准予查证」。
  （测试脚本 `02-cards.mjs`；写入前的截图 `02-hub-after-refresh.png`。）
- **建议修复**：
  - `completeCard(id)` 对合法 id 直接置 true，不再用 `isCardUnlocked` 阻断；`isCardUnlocked('face'|'voice'|'wash')` 全部返回 true（或删除该 API）。
  - `normalizeCards` 不要按顺序自动补齐（至少不要因为 voice=true 就强行 face=true；V2 需要保留独立完成态）。
  - 保持 `sessionReviewed` 作为当前会话即时反馈即可；权威 `progress.cards` 必须能独立记录任意顺序。
  - 不要改三卡 UI/文案；这是 store 层修复。

### BUG-02 · 低 · COPY-DIFF 与实现不一致（文档/结构）

- **位置**：
  1. `src/data/chapters/spring.js` `META.title`：`AI 短剧的内容春天 · 产能的狂飙` 未在任何 DOM 出现；creator/capacity 只渲染子幕 H3。
  2. `src/data/board.js` `BOARD_GROUPS[].label`：`EvidenceBoard.vue` 只用 `id`，六组中文标签未渲染/未进入 aria；COPY-DIFF 称用于分组/aria/进度。
  3. `src/data/chapters/infringement.js` `FLOW.closeLabel`：未被任何组件引用；三卡关闭实际是 `×` + aria「关闭」。
- **影响**：不影响主流程；影响文案对照表可信度与“可见结构标题”验收。
- **建议**：主会话拍板是补组件还是改 COPY-DIFF；若 04 章级标题必须可见，应在 creator/capacity 前增加统一章头，或在 COPY-DIFF 明确“章级标题仅用于导航/数据，不显示”。

> 本次未修改任何源码；以上为建议修复项。

---

## 12. 未测项 / 边界

- 未重跑 `npm run build` 与 preview 启动（按任务要求“勿再 build/起服务”）；因此构建 0 error、图片 200、音频 206、base64 命中 0 不在本轮证据内。
- 未做主题 light（档案纸）视觉、圆角/3D/hover/光标/印章对比度——归 QA-VISUAL。
- 未做完整键盘 Tab 顺序、focus ring 全链路（只验证了移动端抽屉 Esc/focus trap 与 overlay 关闭）。
- 未真实播放两条音频（只验证 A/B 判定与结果；音频资源状态未查）。
- 未测 `prefers-reduced-motion` 系统媒体路径；用 `?motion=reduced` 走了同一代码分支。
- 未测旧 `drama-progress-v1` 迁移、非法 `#scene-*`、多标签页同步。
- 移动端仅 390×844；未测 320/横屏。
- 图表只验证 canvas 有宽高与 CHASE 最终态，未逐项核对图表数据点（数据源本身未改，COPY-DIFF 未列图表数据变更）。
- 未把 `sources` 的 38 个外链逐个请求；只核对 DOM 计数/URL 去重。
- 静态页顶部的 inline 开屏生成器未做交互（只确认 12 幕文档流与最终态）。

---

## 13. 复跑方式

```powershell
# Playwright 依赖在 _work/qa-tools；脚本在 _work/qa-v2/logic
cd "<repo-root>"
node "_work\qa-v2\logic\01-first-flow.mjs"
node "_work\qa-v2\logic\02-cards.mjs"
node "_work\qa-v2\logic\03-later-flow.mjs"
node "_work\qa-v2\logic\04-timer-state.mjs"
node "_work\qa-v2\logic\05-static-reduced.mjs"
node "_work\qa-v2\logic\06-mobile.mjs"
node "_work\qa-v2\logic\07-copy-diff.mjs"
node "_work\qa-v2\logic\08-inorder-footer.mjs"
```

- 每个脚本末尾打印 `CHECKS` 与 `ERRORS`；`*.out.txt` 是最近一次实际输出。
- 复跑会覆盖 `_ops/qa-v2/logic/*.png` 与 `copy-dom.json`；不会改项目源码。

---

## 14. 截图索引（关键）

| 场景 | 文件 |
|---|---|
| 开屏 / hero / 锁导航 | `01-boot.png`、`01-hero.png`、`01-nav-locked.png` |
| intake 顶部 / 滚动 | `01-intake-top.png`、`01-intake-scrolled.png` |
| 法庭 阅卷/法条/呈证/判决/收槌 | `01-judge-read.png`、`01-judge-laws.png`、`01-judge-evidence.png`、`01-judge-paper.png`、`01-judge-end.png` |
| hub / 三卡总结 | `01-hub.png`、`02-hub-initial.png`、`02-face-summary.png`、`02-voice-summary.png`、`02-wash-summary.png` |
| 刷新后 voice 丢失 | `02-hub-after-refresh.png` |
| 后续幕 | `03-vulgar.png`、`03-pleasure.png`、`03-creator.png`、`03-capacity.png`、`03-quality.png`、`03-boundary.png`、`03-board-full.png`、`03-ending.png`、`03-sources.png` |
| 计时器 | `04-capacity-clock.png`、`04-capacity-enter.png` |
| 静态/减弱 | `05-static-top.png`、`05-static-board.png`、`05-static-chase.png` |
| 移动端 | `06-hero.png`、`06-drawer.png`、`06-hub-slide.png`、`06-wash-overlay.png`、`06-board-drawer.png` |

截图根目录：`<repo-root>/../_ops/qa-v2/logic/`（本地，未提交）

---

## 15. 复验（2026-11-27 18:07 后，修复合并 + 新 dist）

> 复验对象：主会话重新 build 后的 preview `http://localhost:4175/ai-drama-investigation/`。
> 复验方式：只验不修；未改源码，未 build。
> **复验结论：PASS。** 初验 BUG-01 已修复；未发现新增阻断项。§1–§11 保留初验记录，本节为当前状态。

### 15.1 三卡乱序持久化 — PASS

- 重跑 `02-cards.mjs`：
  - voice 先完成（face 未完成）：写入 `cards={face:false,voice:true,wash:false}`；刷新后 voice 卡仍「已归档」，face 卡仍「准予查证」。
  - 随后 face：`cards={face:true,voice:true,wash:false}`；再 wash：`cards={face:true,voice:true,wash:true}`，按钮进入 vulgar。
  - 三卡仍全部可点、无 `disabled`/`aria-disabled`/`is-locked`。
- `10-recheck.mjs` 补测 **wash 优先**：完成 wash 后用 × 关闭，`cards={face:false,voice:false,wash:true}`；刷新后 wash 卡「已归档」、face/voice 仍「准予查证」；三卡仍可点。
- 重跑 `08-inorder-footer.mjs`：正序 face→voice→wash 全部写入并刷新保留；已钉页脚「已钉上 · 继续」且不重复 pin。
- 初验的 `02-cards.mjs` 检查名仍写作「BUG」，但本次结果已为 PASS。

证据：`_work/qa-v2/logic/02-cards.recheck.txt`、`08-inorder-footer.recheck.txt`、`10-recheck.out.txt`；截图 `10-wash-first-refresh.png`。

### 15.2 04 伞标题 — PASS

- `creator` 幕：`.act-umbrella` = `AI 短剧的内容春天 · 产能的狂飙`。
- `capacity` 幕：`.act-umbrella` 同文。
- `?static=1` 全页：`creator` / `capacity` 两处 `.act-umbrella` 均存在且同文。
- 结论：D1 已完成，04 伞标题已落地；不再按“待补”记录。

证据：`10-recheck.out.txt` R2.1/R2.2/R4.1。

### 15.3 拼板卡 scene hash 回跳 — PASS

| 卡片 | scene 模式 href | 点击后 scene / hash |
|---|---|---|
| `ev21` | `#scene-intake` | intake / `#scene-intake` |
| `ev22` | `#scene-homogeneous` | homogeneous / `#scene-homogeneous` |
| `ev23` | `#scene-homogeneous` | homogeneous / `#scene-homogeneous` |
| `ev24` | `#scene-homogeneous` | homogeneous / `#scene-homogeneous` |
| `evidenceF` | `#scene-pleasure` | pleasure / `#scene-pleasure` |
| `evidenceG` | `#scene-creator` | creator / `#scene-creator` |
| `ev11` | `#scene-capacity` | capacity / `#scene-capacity` |
| `ev5` | `#scene-boundary` | boundary / `#scene-boundary` |

- `intake-card` 的 href 亦为 `#scene-intake`（仅校验 href，未点击）。
- 逐张从 board 点击，均完成场景切换，hash 同步到目标 scene，未卡死。
- `?static=1`：href 仍为内容锚点（`#ev21`、`#ev22`、`#ev23`、`#ev24`、`#evidenceF`、`#evidenceG`、`#ev11`、`#ev5`、`#intake`）；点击 `ev21` 后 hash 为 `#ev21`，滚到内容锚点，未走 scene 切换。

证据：`10-recheck.out.txt` R3.1–R3.4；截图 `10-board-hash-back.png`。

### 15.4 COPY-DIFF V2 小节 — PASS

- `docs/COPY-DIFF.md` 的「V2 功能标签 / 结构说明」已核对并更新：
  - `spring.js META.title` 由“待补”改为“**已补**（D1 已完成）”，指向复验 R2.1/R2.2。
  - `BOARD_GROUPS[].label` 明确为“仅作分组数据，不渲染、不进入 aria”；原第 7 条及原对照表行同步修正。
  - `FLOW.closeLabel` 明确“不再使用；三卡关闭为 × + aria 关闭”；原对照表行同步修正。
  - 正文 / 数据 / 引文 / 结论无新增。
- 文档改动仅 `docs/COPY-DIFF.md` 与本节；源码未改。

### 15.5 复验边界

- 只复验修复相关项（三卡乱序、04 伞标题、board 回跳、COPY-DIFF 当前口径），未重跑全量 01/03/04/05/06/07。
- 初验 §12「未测项 / 边界」仍然有效；build 与静态资源状态仍不在本轮证据内。
- 复验脚本：`_work/qa-v2/logic/10-recheck.mjs`；实际输出：`10-recheck.out.txt`。

当前复验结果：**PASS**。
