# 文案改动对照（COPY-DIFF）

> 依据：`docs/BRIEF.md` 第 6 节、`docs/ARCHITECTURE.md` 与主会话补充的 1-1 迁移边界。
> 原则：除下表列出的改动外，正文、数据、百分比、引文、结论、机构名、URL 一律未改。
> 表格中的「改前 / 改后」按可见文本记录；`<b>` / `<br>` 等富文本标记在数据 `html` 字段中保留。

| 文件 / 选择器 | 改前 | 改后 | 类型 | 理由 |
|---|---|---|---|---|
| `src/data/chapters/intake.js` · `records[0].title` | `举报记录 ①：一张 38 个赞的汉服照，成了一部剧里的反派` | `举报记录：一张 38 个赞的汉服照，成了一部剧里的反派` | 删除序号 | BRIEF §6.1，举报记录不再使用 ①/② 序号 |
| `src/data/chapters/intake.js` · `records[1].title` | `举报记录 ②：某短剧 44 集、约 90 分钟，其中两个片段用了 AI 换脸` | `举报记录：某短剧 44 集、约 90 分钟，其中两个片段用了 AI 换脸` | 删除序号 | BRIEF §6.2 |
| `src/data/chapters/intake.js` · `records[0].evidence` | 证物 1-1 原在 `homogeneous.html` 的 ch2 开头，独立成块，前置 `（1）被偷走的脸` 与 `群众举报时收集的证据记录在这里。` | 整块移入第一条举报记录：举报正文 → `（1）被偷走的脸` + 该 P → 证物 1-1 标题 / 三帧 / 说明 → 删重后的案件细节 → `七海不是唯一的受害者……` 段 | 合并 | BRIEF §6.3；主会话明确 H3 与 P 随 1-1 一起迁移，使「这里」指代正确 |
| `src/data/chapters/intake.js` · `records[0].evidence.detail` | `案件细节：原作《痣是美貌的点缀》2024 年 2 月 19 日发布，被 AI 短剧《桃花簪》盗用生成反派角色，当事博主三个月未接到一单商拍；原帖起初只有 38 个赞，被盗用并经媒体关注后，相关内容的获赞数已达 38.2 万。一条起初无人问津的照片，以「被偷」的方式被看见。` | `案件细节：原作《痣是美貌的点缀》2024 年 2 月 19 日发布，被盗用并经媒体关注后，相关内容的获赞数已达 38.2 万。一条起初无人问津的照片，以「被偷」的方式被看见。` | 删重复 | BRIEF §6.3：整段删除与第一条举报记录重复的 `被 AI 短剧《桃花簪》盗用生成反派角色，当事博主三个月未接到一单商拍；原帖起初只有 38 个赞，`；保留原作名/发布日期、38.2 万、末句。删除后剩余句子与标点未改 |
| `src/data/chapters/infringement.js` · `META.title` | 原 ch2 H2：`隐形的侵权：看不见的「偷盗」路径` | `AI 短剧的侵权温床 · 同质化内容`（原 H2 保留在 `META.originalTitle`） | 新增结构标题 | BRIEF §2.3 / §3，四个允许新增的结构标题之一 |
| `src/data/chapters/vulgar.js` · `META.title` | 无原章标题（由原 ch3 的 redlineFold + 低俗化议论拆出） | `AI 短剧的侵权温床 · 低俗化内容` | 新增结构标题 | BRIEF §2.3 / §3 |
| `src/data/chapters/spring.js` · `META.title` | 原 ch4 + 原 ch1 两个 H2（`被挤压的创作者……` / `狂飙的产能……`） | `AI 短剧的内容春天 · 产能的狂飙`（两个原 H2 保留为两个子幕标题） | 新增结构标题 | BRIEF §2.3 / §3 |
| `src/data/chapters/quality.js` · `META.title` | 无（新增空章） | `AI 短剧的内容春天 · 高质量内容` | 新增结构标题 | BRIEF §2.3 / §3 |
| `src/data/chapters/infringement.js` · `CARDS[0].title` / `.tag` | 原 H3：`（1）被偷走的脸`（该 H3 已随证物 1-1 移入 intake） | 卡面标题 `同一张脸`；标签 `换脸` | 新增结构标题 | BRIEF §2.4 / §4.2；卡 1 不再重复原 H3 |
| `src/data/chapters/infringement.js` · `CARDS[1].title` / `.tag` | 原 H3：`（2）被克隆的声音` | 卡面标题 `被克隆的声音`；标签 `声音`；原 H3 保留为子幕眉题 `eyebrow` | 新增结构标题 | BRIEF §2.4 / §4.2 |
| `src/data/chapters/infringement.js` · `CARDS[2].title` / `.tag` | 原 H3：`（3）被打劫的创意` | 卡面标题 `被打劫的创意`；标签 `洗稿`；原 H3 保留为子幕眉题 `eyebrow` | 新增结构标题 | BRIEF §2.4 / §4.2 |
| `src/data/chapters/vulgar.js` · `PINBAR` / `NEXT_LEAD` | 原 ch2 末尾的「本章结案证据 · 证物 1-1 ~ 1-4」pinbar 与「线索指向 · 第 2 站 / 共 5 站」next-lead | 移到 02 低俗化章末尾；pinbar `group` 仍为 `infringement`，文案未改 | 合并 | BRIEF §3：`infringement` 的 pinbar 放在低俗化章末尾；原 ch3 自己的 pinbar / next-lead 留在 `pleasure.js` |
| `src/data/chapters/infringement.js` · `META.chapter` / `eyebrow` | `CHAPTER 01 · 线索一`（原 ch2） | `CHAPTER 01 · 线索一`（章序号仍为 01） | 序号 | BRIEF §3.2，01 同质化 |
| `src/data/chapters/vulgar.js` · `META.chapter` / `eyebrow` | 无独立章序号（原属 ch3 前半） | `CHAPTER 02 · 侵权温床` | 序号 | BRIEF §3.2，02 低俗化独立成章 |
| `src/data/chapters/pleasure.js` · `META.chapter` / `eyebrow` | `CHAPTER 02 · 线索二` | `CHAPTER 03 · 线索二` | 序号 | BRIEF §3.2，03 爽感；叙事「线索二」保留 |
| `src/data/chapters/spring.js` · `META.chapter` / `eyebrow` | 原 ch4 / ch1 分属 `CHAPTER 03 · 线索三`、`CHAPTER 04 · 线索四` | 章级 `CHAPTER 04 · 内容春天`；两个子幕眉题分别保留 `CHAPTER 03 · 线索三`、`CHAPTER 04 · 线索四` | 序号 | BRIEF §3.2：04 内容春天；原线索三/四保留为子幕眉题 |
| `src/data/chapters/quality.js` · `META.chapter` / `eyebrow` | 无（新增空章） | `CHAPTER 05 · 高质量内容` | 序号 | BRIEF §3.2，05 高质量内容；与 `site.js` 对齐 |
| `src/data/chapters/boundary.js` · `META.eyebrow` | `CHAPTER 05 · 结案陈词` | `CHAPTER 06 · 结案陈词` | 序号 | BRIEF §3.2 / §6.5 |
| `src/data/chapters/intake.js` · 证物 1-1 三帧 | 原三帧字幕在 `script-2.js` 的 `SB_CAPS`，仅用于 ch2 内的 1-1 动画 | 同一组 `SB_CAPS` 原样进入 `intake.js` 的 `SB_CAPS` 与 `records[0].evidence.frames[].caption` | 合并 | 1-1 整块迁移，字幕不改字 |
| `src/data/chapters/infringement.js` · `FLOW` | 原页面只有「封存中」封面、「已钉上 · 去看线索板」按钮，无三卡状态文案 | 复用原文功能词：`封存中`（锁）、`准予查证`（可进入，取自门闩封条 `……准予查证。`）、`已归档`（完成，取自门闩 `已归档`） | 功能标签 | 三卡需要锁定 / 解锁 / 完成状态；尽量不造新词 |
| `src/data/chapters/infringement.js` · `FLOW.closeLabel` | 无三卡 overlay 关闭文案 | `回到卷宗 →`（取自法官判案结束按钮） | 功能标签 | overlay 关闭需要功能标签，复用原文 |
| `src/data/board.js` · `BOARD_GROUPS[].label` | 原页面用 `data-group="intake/ch2/ch3/ch4/ch1/ch5"`，无中文组标签 | `案件导览` / `侵权温床` / `复制的爽感` / `被挤压的创作者` / `狂飙的产能` / `边界与归途` | 功能标签 | 仅作证据板分组、aria 与进度提示；不替代正文标题 |
| `src/data/chapters/quality.js` · 全章 | 无此章 | 只有 `meta`，无正文 / 解释 / 证据 / pinbar | 新增结构标题 | BRIEF §3 与任务要求：05 只有章标题 |

## 未改动声明

除上表列出的条目外，以下内容均未改动：

- 正文段落、引文、数字、百分比、日期、机构名、判决结论、来源标题与 URL；
- 证物 1-1 的删重为整段删除，剩余句子与标点未改写；
- 三帧分镜、九宫格、盲测、洗稿五组检材、时间线节点、证据板卡片与红丝线、结案陈词、归档封存、新案登记簿；
- 原 `CHAPTER 03/04` 的「线索三 / 线索四」只作为 04 章子幕眉题保留，字面未改；
- 原 `CHAPTER 05 结案陈词` 只改章序号为 `CHAPTER 06 结案陈词`，字面未改；
- 所有 `imageKey` / `audioKey` 只是资源键，未写入图片或音频 URL，也未保留 base64；
- 所有 `html` 字段已去除 `data-page-node-id` 等编辑器临时属性，只保留 `b / br / a / em / i / span` 等语义标签与必要的 `li-sub` / `lead-big` class。

## 口径核对与待确认

以下条目中，来源页口径已核对；其余不是文案改写，但需要主会话 / QA 知悉或拍板：

1. **来源页口径（已核对，无需改数）**：页脚 32 个 `<li>`、38 个 `<a>`、36 个唯一 URL；原文「共 40 条来源，其中 36 条附原文链接」保留。40 的分类计数（13/12/12/3）无法按 `<li>` 数逐类复算，可能含同题报道 / 时评等条目，未换算、未改数。`sources.js` 另导出 `linkCount: 38`、`uniqueLinkCount: 36`、`entryCount: 32` 供 QA 核对。
2. **证物 5-2（叁）**：原 `boundary.html` 第三张卡只有正面「结案前 · 勿拆 / 证物 5-2（叁）」，没有背面内容；`boundary.js` 保留 `back: null`，未补写。
3. **MESH 数据**：`script-2.js` 656–855 行的三线咬合仪 `MESH` 在最终 HTML 中没有对应 `#meshRail` 标记（属遗留代码）；`timeline.js` 仍按要求完整保留 5 个节点。当前页面实际使用的是 `CHASE`（证物 5-1 规则追赶图）。是否在 06 章同时渲染 MESH，请主会话确认。
4. **章眉题格式**：`pleasure.js` 使用 `CHAPTER 03 · 线索二`，`spring.js` 子幕使用 `CHAPTER 03 · 线索三` / `CHAPTER 04 · 线索四`。章序号按新 IA 调整，叙事「线索」保留；若组件只显示 `CHAPTER xx`，请以 `chapter` 字段为准。
5. **原 H2 的位置**：`infringement.js` 的 `META.title` 是新增结构标题，原 H2 `隐形的侵权：看不见的「偷盗」路径` 存放在 `META.originalTitle` 与 `META.subtitle`。按主会话要求，它应作为 hub 副标题 / lead 显示；请 HUB-FACE 组件不要只读 `title` 而漏掉它。
6. **证据板坐标系**：原 `board.html` 的 SVG `viewBox="0 0 1200 860"`，但 `script-2.js` 的 `drawStrings()` 用 `H = 1070` 计算路径。`board.js` 同时保留 `viewBox: '0 0 1200 1070'` 与 `markupViewBox: '0 0 1200 860'`；请 BOARD-ENDING 按实际渲染尺寸选定，勿改卡片坐标。
7. **三卡 / 组标签措辞**：`封存中`、`准予查证`、`已归档`、`回到卷宗 →` 均为原文功能词复用；六个中文组标签是新加的功能标签（仅用于进度 / aria）。若 QA 认为组标签也不能新增，可退回 `data-group` 英文 id。
8. **证据板 9 张卡**：8 条 `CLUES` + 1 张导览文字卡 = 9 张视觉卡；导览文字卡不参与 `THREADS` 红丝线下标（原脚本即如此）。`ev21` 锚点现在在导览内，但 `g` 仍为 `infringement`。
9. **`quality` 空章**：按任务要求只保留 `meta`，没有 lead / blocks / interactions / evidence；导航仍可见，但不参与证据板。



