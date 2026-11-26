# 内容数据模块说明（CONTENT-NOTES）

> 供 Phase 2A / 2B 组件会话对接。所有模块均为 ESM 纯数据，不 import 任何 Vue 组件、不读写 DOM、不含图片 / 音频 URL 或 base64。
> 除 `src/data/site.js`、`src/data/charts.js`、`src/assets/media.js` 外，`src/data/**` 均由 CONTENT 独占。

## 0. 全局约定

### 0.1 导出形状

- 每个模块同时提供 **named exports** 与 **default export**；default 是聚合对象。
- 章节模块（`src/data/chapters/*.js`）统一带 `meta`，其余键按章不同：
  - `meta`：`{ id, chapter, eyebrow, title, originalTitle?, leadHtml?, leadText? }`
  - `blocks`：按页面顺序排列的块描述数组（块对象带 `type`）
  - `interactions`：该章交互所需的文案 / 配置
  - `evidence`：证据组、pinbar、锚点
- `title` 是页面上要显示的主标题；`originalTitle` 是原文 H2，只在需要作为副标题 / lead 时使用，**不要丢弃**。
- 章节 id 与 `src/data/site.js` 对齐：`intake`、`homogeneous`（01 侵权章文件仍名 `infringement.js`）、`vulgar`、`pleasure`、`spring`（含 `creator`、`capacity` 两个子幕）、`quality`、`boundary`。
- `meta.chapter` 只是 01–06 序号；`meta.eyebrow` 是 `CHAPTER 0x · …` 眉题。`site.js` 的 `chapters[]` 是导航 / ChapterShell 的权威元数据，`chapters/*.js` 的 `meta` 用于组件内部；若两处都渲染章节头，只渲染一次。
- `nextLead` 同时给 `target`（父章节 id）、`href`（直接可用的锚点）与 `anchor`（子幕 id，可为 null）；`CTA` 给 `target` / `href`。不依赖原始 `#ch1..#ch5`。

### 0.2 富文本字段

- `html`：保留原文语义标签 `<b> / <br> / <a> / <em> / <i> / <span>`；已去掉 `data-page-node-id`、内联 style 与 base64。
- `text`：同一段落的纯文本，供搜索、朗读、`aria-label` 或 copy 审计使用。
- 渲染 `html` 时请在组件内做白名单清洗（只放行上述标签与 `class="li-sub" / "lead-big"` 等必要 class）；不要直接 `v-html` 未清洗的外部输入。
- 模板字符串中的 `{name}` / `{kw}` / `{tpl}` / `{n}` / `{total}` / `{agree}` / `{left}` / `{drama}` / `{role}` 由组件替换；数据里不写函数。

### 0.3 资源键

数据只写 `imageKey` / `audioKey`，由组件映射到 `src/assets/media.js`。当前约定：

| 数据 key | 建议对接 |
|---|---|
| `storyboard-01` ~ `storyboard-03` | `media.storyboard[0..2]` |
| `face-styled` / `face-plain` | `media.face.styled` / `media.face.plain` |
| `look-01` ~ `look-09` | `media.face.looks` 中 `id` 相同的项（也可用 `media.looks`）；`look-01` 复用 `face-styled` 图源 |
| `face-card-plain` | `media.face.cardPlain`（九宫格每张卡的素颜底图，纯装饰 alt 为空） |
| `voice-a` / `voice-b` | `media.voice.a` / `media.voice.b` |
| `clue-ev21` / `clue-ev22` / `clue-ev23` / `clue-ev24` | `media.clues.ev21` … `ev24` |
| `clue-evidenceF` / `clue-evidenceG` | `media.clues.evidenceF` / `evidenceG` |
| `clue-ev11` / `clue-ev5` | `media.clues.ev11` / `ev5` |

> 如 `media.js` 实际键名不同，请在组件内做一张映射表，**不要改数据**。图片必须走 `<picture>`（AVIF + WebP），音频只允许点击播放。

### 0.4 图表

图表 option 归 CHARTS 会话（`src/data/charts.js` 与 `src/components/charts/*`）。本目录只保留图题、注释、统计文字与 `chartId`：

- `chartGenreStruct`、`chartGenreSupply`、`chartScissors`（03 爽感）
- `chartJobs`、`chartMarket`（04 内容春天 · 产能）
- `salaryBars` 为工资条组件，数据在 `spring.js` 的 `CREATOR.salary.bars`。

---

## 1. 全局数据模块

### 1.1 `src/data/boot.js`

- **named**：`TPL`、`KW`、`REAL_POOL`、`HOT_TAGS`、`HEAT`、`GEN_LOGS`、`BOOT`
- **default**：`BOOT`
- **使用方**：`components/cover/BootCover.vue`、`CrtGenerator.vue`、`FloodOverlay.vue`
- **静态来源**：`_analysis/html/_boot.html`（开屏标题 / 案由 / 题注 / 生成器 UI / 热搜洪水 UI）
- **动态来源**：`_analysis/js/script-2.js` 1–330 行（`TPL` / `KW` / `REAL_POOL` / `HOT_TAGS` / `HEAT` / 生成日志 / 动态文案）
- **形状要点**：
  - `BOOT.crt.typeText` 保留 `\n`，组件自行转 `<br>`。
  - `BOOT.generator.*` 是模板字符串；`kinCount: 5`；`floodTagTemplate: '#《{name}》#'`。
  - `BOOT.flood.totalDesktop: 120`、`totalMobile: 56`；`heat` 与 `badgeLabels` 对应 爆/热/新。
  - `BOOT.theme.storageKey` 为 `drama-boot-theme`（兼容 foundation 的主题迁移逻辑，不要在组件里另写 key）。

### 1.2 `src/data/face.js`

- **named**：`FACE_IMAGES`、`OF`、`FACE_COPY`；**default**：`{ images, cards, copy }`
- **使用方**：`FaceExperiment.vue`、`HomogeneousChapter.vue`（卡 1 完成判定 = 9 张全点过）
- **静态来源**：`_analysis/html/homogeneous.html`（实验 lead / 说明 / 判词 / tag）
- **动态来源**：`_analysis/js/script-2.js` 1174–1242 行（`OF` 9 条）
- **形状**：`OF[] = { no, drama, role, imageKey, plainImageKey }`；`FACE_COPY` 含 `stamp` / `tagInitial` / `tagRoleTemplate` / `tagCleanTemplate` / `verdict*` / `alt*`。
- **注意**：卡 1 的 H3「（1）被偷走的脸」已迁入 `intake.js`，本模块不再重复。

### 1.3 `src/data/voice.js`

- **named**：`VOICE_ANSWER`、`VOICE_TRACKS`、`VOICE_COPY`；**default**：`{ answer, tracks, copy }`
- **使用方**：`VoiceBlindTest.vue`
- **静态来源**：`_analysis/html/homogeneous.html`（盲测题面 / 注释）
- **动态来源**：`_analysis/js/script-2.js` 530–588 行（正确答案 / 结果文案 / 播放按钮三态）
- **形状**：`VOICE_TRACKS[] = { id, label, audioKey, duration, guess, play, pause, replay }`；`VOICE_COPY.resultRight/resultWrong/resultShared` 由组件拼接。

### 1.4 `src/data/wash.js`

- **named**：`WASH_GROUPS`、`WASH_COPY`；**default**：`{ groups, copy }`
- **使用方**：`WashTest.vue`（卡 3 完成判定 = 5 组全部判定并提交）
- **静态来源**：`_analysis/html/homogeneous.html` 五组检材
- **动态来源**：`_analysis/js/script-2.js` 1452–1500 行（判定 / 盖章 / 计分 / 提交按钮）
- **形状**：`WASH_GROUPS[] = { id, no, name, hint, left:{side,text}, right:{side,text}, keyPoint, question, options[], answer, courtLabel }`
- **注意**：第 1 组法院章沿用脚本逻辑显示「构成重合」（脚本对非末组统一如此），不要自行改成「接触过」。

### 1.5 `src/data/timeline.js`

- **named**：`MESH`、`MESH_UI`、`CHASE`；**default**：`{ mesh, meshUi, chase }`
- **使用方**：`BoundaryChapter.vue`（当前实际使用 `CHASE`）；`MESH` 为遗留三线咬合仪数据，待主会话确认是否渲染
- **来源**：`_analysis/js/script-2.js` 656–855 行（MESH）；`_analysis/html/boundary.html` + `script-2.js` 1550–1641 行（CHASE）
- **形状**：
  - `MESH[] = { id, t, sub, status, lanes:[{x,s,u?,e?}], l1, l2, chain[], more?:[{tag,cls,txt,src[]}] }`
  - `MESH_UI`：轨道名、状态模板、条文要点按钮、空态文案。
  - `CHASE`：`title` / `leadHtml` / `years` / `range` / `play` / `events[9]` / `notes[7]` / `conclusion`。
- **注意**：`MESH` 5 个节点在原页面没有对应 DOM（遗留代码），`CHASE` 才是 5-1 可见 UI；两套数据均保留。

### 1.6 `src/data/board.js`

- **named**：`CLUES`、`THREADS`、`INTAKE_CARD`、`BOARD_GROUPS`、`BOARD_COPY`、`GATE_COPY`、`BOARD_SVG`；**default**：聚合对象
- **使用方**：`EvidenceBoard.vue`、`PinBar.vue`（门闩）、`AppNav` 的线索板进度
- **静态来源**：`_analysis/html/board.html`
- **动态来源**：`_analysis/js/script-2.js` 311–385 行（CLUES / THREADS）、387–480 行（贴证 / 计数）、1834–2031 行（门闩仪式的 GATE 文案）
- **形状要点**：
  - `CLUES` 8 条：`{ id, g, anchor, imageKey, cap, x, y, w, rot, pin, ar?, person?, no?, name?, meta?, quote?, pos? }`。
  - `INTAKE_CARD`：文字卡，`style: { left, top, width, rot }`，不计入 `CLUES` / `THREADS` 下标。
  - `THREADS` 10 对下标，对应 `CLUES` 顺序，**不得重排**。
  - `BOARD_GROUPS` 6 组：`{ id, order, chapter, label, pinKicker, slot, cardK, cardQ, after, seal, next, nextGroup, nextAnchor }`；`chapter` 与 `site.js` 的 `evidenceGroups[].chapter` 对齐；`label` 是章节组标签，`pinKicker` 是 pinbar 眉题（`接案证据` / `本章结案证据`），`cardK` 同时可作 pinbar 值。`next` 为下一章 DOM id（与 `site.js` 对齐），`nextGroup` 为下一证据组，`nextAnchor` 用于 `creator` / `capacity` 子幕。
  - `GATE_COPY`：贴证仪式的按钮 / 进度 / 封条 / 收束文案。
  - `BOARD_SVG`：`width:1200`、`height:1070`、`viewBox:'0 0 1200 1070'`、`markupViewBox:'0 0 1200 860'`（两套坐标差异见 COPY-DIFF 待确认第 7 条）。
- **注意**：`ev21` 锚点已移到导览内，但 `g` 仍为 `infringement`；`evidenceF` → `pleasure`，`evidenceG` → `creator`，`ev11` → `capacity`，`ev5` → `boundary`。

### 1.7 `src/data/sources.js`

- **named**：`SOURCES_TITLE`、`SOURCES_HINT`、`SOURCE_CATEGORIES`、`SOURCE_STRUCTURE`、`SOURCE_NOTES`、`SOURCE_CREDIT`、`SOURCE_LINK_COUNT`、`SOURCE_UNIQUE_LINK_COUNT`、`SOURCE_ENTRY_COUNT`；**default**：聚合对象
- **使用方**：`SourcesSection.vue`
- **来源**：`_analysis/html/_sources.html`（`footer#sources` 全部内容）
- **形状**：
  - `SOURCE_CATEGORIES[] = { id, title, declaredCount, items[] }`
  - `items[] = { id, html, text, links:[{label,url}] }`；`html` 保留 `<a target="_blank" rel="noopener">`、`<b>`、`<em>`、`<span class="li-sub">`。
  - `SOURCE_STRUCTURE`：原文「共 40 条 / 36 条附链接」+ 四类 13/12/12/3。
  - `SOURCE_NOTES`：调查方法 / 制作说明（含 AIGC 声明）。
- **统计**：3 类、32 个 `<li>`、38 个 `<a>`、36 个唯一 URL；原文口径「40 条来源 / 36 条附原文链接」保留，40 的分类计数（13/12/12/3）无法按 `<li>` 逐类复算，未换算。URL 已逐条与 `_sources.html` 比对，一条不漏、一字不改。
- **注意**：`li-sub` 是同题报道 / 时评 / 并列链接，不能删；`国家电影局` 与 `团队采访` 两条本来无链接。

### 1.8 `src/data/ending.js`

- **named**：`VERDICT`、`ARCHIVE`、`REGISTER`；**default**：聚合对象
- **使用方**：`EndingSection.vue`
- **来源**：`_analysis/html/_ending.html`；`script-2.js` 1500–1548 行（RB 登记簿）、1648–1666 行（逐行陈词）
- **形状**：
  - `VERDICT.lines[7]`，第 7 行 `strong: true`；`ornament` / `seal` / `caseClose`。
  - `ARCHIVE.generator[]`：关键词 / 模板（`strike[]` 四条）/ 署名；`button` / `buttonDone` / `stamp` / `verdictHtml` / `after`。
  - `REGISTER.rows[5]`：日期 + 报案内容；`blankText` / `hint` / `closeLine` / `filledText`。

---

## 2. 章节模块

### 2.1 `src/data/chapters/intake.js`

- **named**：`META`、`RECORD_1`、`RECORD_2`、`JUDGE_ENTRY`、`HOOK`、`CTA`、`SOURCE_NOTE`、`PINBAR`、`SB_CAPS`、`JUDGE`；**default**：聚合对象
- **使用方**：`IntakeChapter.vue`、`ThreeFrameStoryboard.vue`、`JudgeScene.vue`
- **静态来源**：`_analysis/html/intake.html`；证物 1-1 / 三帧来自 `homogeneous.html`
- **动态来源**：`script-2.js` 1243–1283 行（SB_CAPS）、1668–1832 行（法官判案全部文案）
- **形状要点**：
  - `RECORD_1.evidence`：`{ anchor, eyebrow, lead, title, dossier, frames[3], note, replay, detail, victimNote }`；`frames[] = { no, imageKey, alt, caption }`。
  - `RECORD_2.rules[2]`：裁判要点。
  - `JUDGE.scenes`：`read / evidence / rule1 / rule2 / verdict / end`，含法条、证物台、两次裁决、判决书、退庭文案。
  - `CTA.target: 'homogeneous'`、`href: '#homogeneous'`；`PINBAR.group: 'intake'`。
- **注意**：第一条记录已合并 1-1；`detail` 是删重后的文本（仅删重复事实，见 COPY-DIFF）。`（1）被偷走的脸` 与「群众举报时收集的证据记录在这里。」在 `evidence` 内，不要漏渲染。

### 2.2 `src/data/chapters/infringement.js`

- **named**：`META`、`CARDS`、`FLOW`、`CALLIGRAPHY`；**default**：聚合对象
- **使用方**：`HomogeneousChapter.vue`、`InfringementOverlay.vue`
- **静态来源**：`_analysis/html/homogeneous.html`（hub lead / 买脸产业链 / 声音段 / 洗稿段 / 案例 / calligraphy）
- **动态来源**：`script-2.js` 1174–1242（OF）、530–588（盲测）、1452–1500（洗稿）
- **形状**：
  - `CARDS[3] = { id:'face'|'voice'|'wash', order, no, title, tag, eyebrow, evidenceNo, anchor, evidenceTitle, state, paragraphs[], caseFile? }`
  - `FLOW = { order, unlock, closeLabel, completeLabel }`；`state = { locked:'封存中', available:'准予查证', done:'已归档' }`。
  - `evidence.pinbarIn: 'vulgar'`，本章**没有** pinbar；`anchors` 含 `ev21..ev24`。
- **注意**：`META.id` 为 `homogeneous`（对齐 `site.js` 的 section id），但证据组仍是 `evidence.group: 'infringement'`；原 H2 同时放在 `META.originalTitle` 与 `META.subtitle`，作为 hub 副标题 / lead 显示。`META.leadHtml` 是原章 lead（最初登记的那张照片……）。卡 1 的 `eyebrow` 为 `null`（原 H3 已迁 intake）；卡 2/3 的 `eyebrow` 保留原 H3。三张卡强制顺序：face → voice → wash。

### 2.3 `src/data/chapters/vulgar.js`

- **named**：`META`、`REDLINE`、`PARAGRAPHS`、`CALLIGRAPHY`、`PINBAR`、`NEXT_LEAD`；**default**：聚合对象
- **使用方**：`VulgarChapter.vue`
- **静态来源**：`_analysis/html/pleasure-vulgar.html`，边界为 `#redlineFold` 到 `calligraphy` 结束；**不含** ch3 自己的 pinbar / next-lead
- **迁移来源**：`homogeneous.html` 末尾的原 ch2 pinbar 与 next-lead
- **形状**：
  - `REDLINE = { icon, kicker, value, toggleOpen, toggleClose, leads[3], items[8], trackHtml }`
  - `PARAGRAPHS[4]`：低俗化议论；第一段 `isChapterLead: true`，与 `site.js` 的 `vulgar.lead` 同文，二选一渲染，避免重复。
  - `PINBAR.group: 'infringement'`；`NEXT_LEAD.target: 'pleasure'`、`href: '#pleasure'`。
- **注意**：`META.lead` 与 `PARAGRAPHS[0]` 同文（`isChapterLead: true`），二选一渲染，避免重复；八条红线中 07 低俗片名 / 08 侵权盗版带 `linkBack: true`；`治理实绩` 数字不可改。原 ch2 的 next-lead 文案保留「第 2 站 / 线索二」。

### 2.4 `src/data/chapters/pleasure.js`

- **named**：`META`、`TESTIMONY`、`EVIDENCE_21`、`EVIDENCE_22`、`PINBAR`、`NEXT_LEAD`；**default**：聚合对象
- **使用方**：`PleasureChapter.vue`、`GenreStructChart.vue`、`GenreSupplyChart.vue`、`ScissorsChart.vue`
- **静态来源**：`_analysis/html/pleasure-vulgar.html`（张阿姨 / 2-1 / 2-2 / 平台自认 / 艾媒 / ch3 pinbar / ch3 next-lead）
- **形状**：
  - `EVIDENCE_21.charts[3]`：前两个 `chartId`，第三个供需对照为纯文字条。
  - `EVIDENCE_22.platform` + `conclusionHtml`；`chartId: 'chartScissors'`。
  - `PINBAR.group: 'pleasure'`；`NEXT_LEAD.target: 'spring'`、`href: '#spring'`、`anchor: 'creator'`（`href` 为兜底章节锚点，子幕定位用 `anchor`）。
- **注意**：`48,917`、`7,389 亿`、`68 种`、`15%`、`40%+`、`95.7 → 120.5`、`20,426`、`59.62%` 均按原文；图表 option 不在这里。

### 2.5 `src/data/chapters/spring.js`

- **named**：`META`、`CREATOR`、`CAPACITY`；**default**：聚合对象
- **使用方**：`SpringChapter.vue`、`CreatorAct.vue`、`CapacityAct.vue`、`SalaryBars.vue`、`JobsChart.vue`、`MarketChart.vue`
- **静态来源**：`_analysis/html/creator.html`、`_analysis/html/capacity.html`
- **动态来源**：`script-2.js` 511–528 行（工资条）、609–628 行（LIVE 计数器）
- **形状**：
  - `CREATOR`：`testimony` / `salary.bars[3]` / `jobs` / `calligraphy` / `pinbar` / `nextLead`。
  - `CAPACITY`：`live` / `speed.steps[5]` / `waffle` / `metrics.rows[3]` / `market` / `conclusion` / `calligraphy` / `pinbar` / `nextLead`。
  - `META.eyebrow: 'CHAPTER 04 · 内容春天'`；子幕 `CREATOR.eyebrow: 'CHAPTER 03 · 线索三'`、`CAPACITY.eyebrow: 'CHAPTER 04 · 线索四'`。
- **注意**：`salary.bars[].valueText` 用千分位（脚本 `toLocaleString()`）；`delta` 只有「现在」为 `▼30%`；`speed.steps` 第 5 项 `count: null`，显示 `约 1 部`；LIVE 用 `perSecond = 1300 / 86400`。两个子幕各自有 pinbar 与 next-lead：`CREATOR.nextLead` 的 `href: '#spring'`、`anchor: 'capacity'`；`CAPACITY.nextLead` 的 `href: '#boundary'`。

### 2.6 `src/data/chapters/quality.js`

- **only**：`{ meta }`；**named**：`META`（与 default 内的 meta 同一对象）
- **使用方**：`QualityChapter.vue`
- **来源**：新增空章（BRIEF §3）
- **注意**：不要补 lead / 正文 / 解释 / pinbar / 证据卡。`meta = { id:'quality', chapter:'05', eyebrow:'CHAPTER 05', title:'AI 短剧的内容春天 · 高质量内容' }`。

### 2.7 `src/data/chapters/boundary.js`

- **named**：`META`、`INTRO`、`EVIDENCE_51`、`EVIDENCE_52`、`PINBAR`、`CONCLUSION`；**default**：聚合对象
- **使用方**：`BoundaryChapter.vue`
- **静态来源**：`_analysis/html/boundary.html`
- **动态来源**：`script-2.js` 1550–1641 行（CHASE 事件与旁白，来自 `timeline.js`）
- **形状**：
  - `EVIDENCE_51 = { type:'chaseBlock', id:'ev5', anchor:'ev5', title:'规则一直在追赶', chase: CHASE }`
  - `EVIDENCE_52.cards[3]`：前两张有 `back`，第三张 `back: null`（原页面即空卡）。
  - `PINBAR.group: 'boundary'`；`CONCLUSION` 取自 CHASE 最后一条旁白。
- **注意**：`META.eyebrow` 已改 `CHAPTER 06 · 结案陈词`；5-2 不补写第三张卡；5-1 的 9 个事件 / 7 条旁白在 `timeline.js` 的 `CHASE`。

---

## 3. 对接检查清单

- [ ] 三卡：`CARDS` 顺序 + `FLOW.unlock`；完成判定由子组件负责（face 9 张 / voice 提交 / wash 5 组）。
- [ ] 三卡 overlay 关闭文案用 `FLOW.closeLabel`；不要另造「返回」。
- [ ] 05 低俗化章末尾用 `vulgar.js` 的 `PINBAR`（group=`infringement`），不要用 `pleasure.js` 的 pinbar。
- [ ] 06 边界章 pinbar（group=`boundary`）贴完后触发 `board.js` 的第 6 组，再到拼板。
- [ ] 拼板：8 条 `CLUES` + `INTAKE_CARD` = 9 张；`THREADS` 画 10 条红线；6 组圆点。
- [ ] 来源页 38 个 `<a>` 全部可点；`li-sub` 不丢；URL 不改。
- [ ] 结尾 `ARCHIVE` / `REGISTER` 的按钮文案只在交互后切换（`归档封存` → `本案已结`；空白登记栏 → `报案人：下一个人`）。
- [ ] 所有 `html` 字段走白名单清洗；`<script>` / `<style>` / `data-page-node-id` / base64 均不得进入 DOM。
