# QA-V3-VISUAL · 视觉验收报告（1440×900 / 390×844）

> 被测：`http://localhost:4175/ai-drama-investigation/`（preview；**最终 dist 构建时间 2026-11-27 21:14:18**；主会话报 21:14 重建，文件 mtime 21:14:18）
> 方法：真实 UI 全流程走查（boot → hero → intake → 法官/庭审 → 01 三选一 → 换脸 → 洗稿 → 02/03/04 → 05 → 06 → 拼板），主题通过真实开关切换；未 seed 场景、未改源码、未 build/dev/git。
> **三段构建，结论以最终 21:14 为准**：
> 1. 20:56 构建（含 20:54 `base.css` 的 45° 斜纹修复）——纹理、手册、九宫格、1-1、05、5-2、chip 等截图取自该构建；后续 21:04/21:14 只改 `FloodOverlay.vue` / `BootCover.vue`，未触及这些视觉；
> 2. 21:04 构建——390 warning 满宽/tags 下移，但开关 top 规则被特异性覆盖；P1 未关闭；
> 3. **21:14 构建（BootCover/FloodOverlay 21:10:56）**——开关 top 规则移入 BootCover scoped 后生效；390/1440 flood 已用 `retest-flood-v2.mjs` 复测，**P1 关闭**（§2.2）。
> 说明：390 最终截图 `SHOTS/flood-390-v2.png`（本次）与主会话留档 `_ops/shots/v3-flood-390-final.png` 一致：warning 满宽贴顶、开关下移、tags 在 115.2px 以下，三者不重叠。

---

## 0. 结论

- **任务状态：DONE；验收结论：PASS（10/10 必测项通过；剩余 P2/P3 非阻塞）。**
- 必测 10 项：**10 PASS**。
- 问题：**P1 已关闭**；剩余 **1 × P2、2 × P3**。
  - P2：flood 热点 tag 右缘装饰性裁切（390 7/56；1440 1/120，随机）。
  - P3：`theme-color` 固定浅色，与默认深色不一致；1440 开关/警告条仍有 18px 盒边缘重叠（不遮文字/tags，390 无）。
- **P1 关闭证据（21:14 dist）**：390 warning `{0,0,390,33.1}`、toggle `{112.4,51.2,257.6,50}`、tags top 115.2 → `warningToggle=false`、`textToggle=false`、`tagsUnderToggle=0`、`scrollWidth=390`；1440 文字不压（`textToggle=false`）。
- **已修复并复验**：20:56 构建的 45° 斜向软木纹理在 hero 大面板 / 舞台背景可见，且不遮文字/导航/overlay（§2.8、`capture-probe-texture.json`）。
- **已确认预期行为**：刷新回 hero + 暗房、不落 localStorage；`docs/SCENE-V2.md:54`、`README.md:70–71` 已同步为 V3 需求，不再算问题。
- 通过的关键项：封面 chip 选中态（暗/亮）、法官手册（1440/390，暗/亮，纵向 法→官→手→册）、同脸九宫格 9 张唯一且肉眼可区分、1-1 双图（两列/单列、无图注、无播放控件、不裁人物）、05 空章、5-2 两张卡（无叁/无空第三列、翻转前后、单列）、浅色主题、暗房回归、圆角/3D/页脚/导航、**console error 0**、**1440/390 横向溢出 0**。

---

## 1. 截图清单

根目录：`<repo>/../_ops/qa-v3/visual/`（下称 `SHOTS/`）。关键证据：

### 1.1 封面选中态（item 1）
`SHOTS/boot-chips-1440-dark.png`、`boot-chips-1440-light.png`、`boot-chips-390-dark.png`、`boot-chips-390-light.png`

### 1.2 顶部警告栏 / FloodOverlay（item 2，21:14 dist 最终复测）
`SHOTS/flood-390-v2.png`（390 dark mid，最终：warning 满宽、开关下移、tags 在下方）、`flood-390-v2-light.png`、`flood-390-v2-full-light.png`、`flood-390-v2-full-dark.png`、`flood-warning-390-v2-dark.png`、`flood-warning-390-v2-light.png`
`SHOTS/flood-1440-v2.png`、`flood-1440-v2-light.png`、`flood-1440-v2-full-light.png`、`flood-1440-v2-full-dark.png`、`flood-warning-1440-v2-dark.png`、`flood-warning-1440-v2-light.png`
补充留档：`_ops/shots/v3-flood-390-final.png`（主会话版本，与上一致）。
数据：`SHOTS/capture-flood-v2-390.json`、`capture-flood-v2-1440.json`；脚本 `_work/qa-v3/visual/retest-flood-v2.mjs`。
（20:56/21:04 的旧 flood 截图保留为历史，不用于本结论。）

### 1.3 法官手册（item 3）
`SHOTS/judge-cover-1440-{dark,light}.png`、`judge-book-1440-{dark,light}.png`、`judge-book-hover-1440-{dark,light}.png`、`judge-entry-1440-{dark,light}.png`
`SHOTS/judge-cover-390-{dark,light}.png`、`judge-book-390-{dark,light}.png`

### 1.4 同脸九宫格（item 4）
`SHOTS/face-overlay-1440-{dark,light}.png`、`face-grid-1440-{dark,light}.png`、`face-grid-clicked-1440-{dark,light}.png`、`face-grid-all-1440-dark.png`、`face-thumbs-sheet-dark.png`（9 张缩略图 4× 放大拼版）
`SHOTS/thumbs/thumb-01.png` … `thumb-09.png`

### 1.5 证物 1-1 双图（item 5）
`SHOTS/intake-top-1440-{dark,light}.png`、`intake-11-1440-{dark,light}.png`、`ev11-pair-1440-{dark,light}.png`
`SHOTS/intake-top-390-dark.png`、`intake-11-390-{dark,light}.png`、`ev11-pair-390-{dark,light}.png`

### 1.6 05 高质量（item 6）
`SHOTS/quality-1440-{dark,light}.png`、`quality-390-{dark,light}.png`

### 1.7 证物 5-2（item 7）
`SHOTS/boundary-52-1440-{dark,light}.png`、`boundary-52-cards-1440-{dark,light}.png`、`boundary-52-flipped-1440-{dark,light}.png`、`boundary-52-cards-flipped-1440-dark.png`、`boundary-52-card1-1440-light.png`
`SHOTS/boundary-52-390-{dark,light}.png`、`boundary-52-390-{dark,light}-flipped.png`

### 1.8 浅色主题（item 8）
`SHOTS/hero-1440-{dark,light}.png`、`hero-390-dark.png`、`hero-1440-light-clean.png`、`intake-top-1440-{dark,light}.png`、`papercard-closeup-light.png`、`papercard-closeup-1440-light.png`、`papercard-ev11-1440-light.png`
`SHOTS/pleasure-1440-light.png`、`pleasure-chart-1440-light.png`、`nav-1440-{dark,light}.png`、`nav-drawer-390.png`、`board-1440-light.png`
纹理复核：`SHOTS/texture-newdist-hero-1440-light.png`、`texture-hero-panel-1440-light.png`、`texture-bg-compare-1440-light.png`（A=20:56 实际背景，B=诊断，二者均可见 135°）、`texture-card-52-zoom-light.png`、`bg-strip-default-1440-light.png`、`bg-strip-stage-transparent-1440-light.png`

### 1.9 回归（item 9）
`SHOTS/board-1440-{dark,light}.png`、`footer-1440-dark.png`、`hub-1440-dark.png`、`vulgar-1440-dark.png`、`judge-book-hover-1440-{dark,light}.png`、`nav-1440-{dark,light}.png`、`nav-drawer-390.png`、`after-reload.png`
数据：`SHOTS/capture-desktop-1440.json`、`capture-mobile-390.json`、`capture-probe-final.json`、`capture-probe-texture.json`、`capture-refine-judge.json`、`capture-refine-judge-390.json`、`contrast-calc.json`

---

## 2. 逐项验收

### 2.1 封面选中态 — **PASS**

- 真实 boot 里点选「上古神话 × 穿越逆袭」，两个 `.chip.is-on` 均为**琥珀底 + 深字**：
  - dark：`color rgb(26,18,6)` on `rgb(232,182,76)` → **9.91:1**
  - light：`color rgb(26,18,6)` on `rgb(224,180,92)` → **9.58:1**
  - 选中 chip 高 33px，字号 12.8px，文字完整、无黑棕底黑字。
- 截图：`boot-chips-1440-{dark,light}.png`、`boot-chips-390-{dark,light}.png`（近景为 `.generator` 区域，两个 chip 行都可见）。
- 备注：light 模式下 CRT 面板仍保持暗屏（设计如此），chip 用 `--crt-*` token，不受页面浅色底影响。

### 2.2 顶部警告栏 — **PASS（P1 已关闭；P2/P3 残余）**

真实路径：生成器 → `gate-btn` → FloodOverlay。21:14 dist 用 `retest-flood-v2.mjs` 复测 390/1440 暗/亮。

| 指标 | 1440 | 390 |
|---|---|---|
| warning rect | `0,0,1440,38`（top=0） | `0,0,390,33.1`（top=0，满宽） |
| warning padding / 字号 / 行数 | `8.8px 224px` / 12.16px / 1 行 | `8.8px 8px 8px` / 9.6px / 1 行 |
| toggle rect | `1162.4,20,257.6,50` | `112.4,51.2,257.6,50`（已下移） |
| warning × toggle | **是（仅 18px 盒边缘，P3）** | **否** |
| warning 文字 × toggle | **否** | **否** |
| tags | 120（full）；压开关下 0；右缘裁切 1（随机） | 56（full）；tags top 115.2；压开关下 0；右缘裁切 7（随机） |
| 页面横向溢出 | 0 | 0 |

- **390 PASS**：warning 满宽贴顶（`h=33.1`，1 行 9.6px）；开关 rect `112.4,51.2,257.6,50`（bottom 101.2）在 warning 下方；tags top **115.2px**（`inset: 115.2px 0 89.6px`）在开关下方。`warningToggle=false`、`textToggle=false`、`tagsUnderToggle=0`、`scrollWidth=390`。截图 `flood-390-v2.png` / `flood-warning-390-v2-*.png`，与主会话留档 `_ops/shots/v3-flood-390-final.png` 一致。
- **1440 通过（P3 残余）**：warning 文字不被压（`textToggle=false`）；开关面板仍与警告条有 **18px 盒边缘重叠**（`warningToggle=true`），但只压到底边背景、不压文字；full 时 tags 不再压开关（本次 0）。记录为 P3，不阻塞。
- **P1 根因/修复复验**：21:04 版本的 `:global(...)` top 规则被 BootCover scoped 规则同特异性按顺序覆盖（computed top 20px）；21:10 已把规则移入 `BootCover.vue`（scoped `.boot:not(.boot--inline).boot--flooded .boot__theme { top: calc(...+3.2rem) }`），21:14 dist 计算 top=51.2 → 关闭。
- **P2 tag 右缘裁切（保留）**：`FloodOverlay.vue:63–72` 的 `left` 最大 58%（移动）/82%（桌面），`.hot-tag` `max-width:74vw`（332–349），容器 `overflow:hidden`（317–321）→ 390 full **7 / 56**、1440 full **1 / 120**（随机）；属装饰性裁切，但可见。
- **修复建议（仅剩余项）**：tag 生成后 clamp 右边界（`left + width ≤ vw - 8`），或移动端 `maxX≤52`、`max-width≤55vw`；1440 若想消掉 18px 盒重叠，可把开关也下移或把 warning 高度加到 ≥ 50px。

### 2.3 法官手册 — **PASS**（1440 / 390，暗 / 亮）

- 真实打开 intake 的 `.judge-entry__btn` → `.judge-overlay`，封面文字由 `read.cover.titleHtml`（`'法<br>官<br>手<br>册'`）驱动：
  - 文字顺序：`['法','官','手','册']`；`writing-mode: vertical-rl`；`.book3d__lines` 为 `flex-direction: column`。
  - 1440 四个字的 bbox 中心 x≈702–706，y≈368.9→413.3→445.3→477.3（严格向下），全部落在烫金框（`593,283.6,252.2,355.4`）内；`insideFrame: true`，不压框。
  - 390 bbox x≈182–185，y≈375.5→406→428→450.1，`insideFrame: true`；overlay `scrollWidth=390`，无横向溢出。
- 暗/亮截图：`judge-cover-1440-{dark,light}.png`、`judge-book-1440-{dark,light}.png`、`judge-cover-390-{dark,light}.png`、`judge-book-390-{dark,light}.png`。
- 3D 回归：`judge-book-hover-1440-{dark,light}.png` 显示 hover 倾斜 + 页块/书脊/投影；`judge-entry-1440-{dark,light}.png` 的法槌为金属渐变/木柄/接触阴影，不是平涂。
- 对比度：金 `#d9b15c` on 布面 `#4a1d15` ≈ **7.03:1**；亮主题 `#d6b269` on `#6d2a20` ≈ **5.21:1**；可读。
- 未发现“横向乱序/压烫金框”；上一轮 QA-V2 的 tap 压框问题已随 `bottom:8.2%` + frame 5.6% 修复（tap 在框内）。

### 2.4 同脸九宫格 — **PASS**

- 真实打开 `#ev22`，等待 `.face-card img` 全部 `complete && naturalWidth>0` 后截图；9 张缩略图 `currentSrc` **9 个唯一文件**：
  `face-styled`、`look-02` … `look-09`。
- 9 张肉眼可区分（见 `face-thumbs-sheet-dark.png` 4× 拼版）：01 红装金冠、02 白头纱、03 马尾军绿、04 黑西装、05 大波浪金礼服、06 灰蓝、07 丸子头/裸色、08 双丸子/青绿、09 银白古装。
- 客观差异：对 9 个 50×50 缩略图做 40×40 灰度，两两平均绝对差 **最小 16.81 / 255**（07 vs 09），不是同一张图的重采样。
- 交互前后：
  - 点击 3 张 → `face-grid-clicked-1440-dark.png` / `-light.png`，缩略图不变、勾选出现；
  - 点满 9 张 → `face-grid-all-1440-dark.png`，`clicked=9`、判词切换为完整结论；缩略图仍互不相同。
- 截图：`face-grid-1440-{dark,light}.png`、`face-overlay-1440-{dark,light}.png`、`face-grid-all-1440-dark.png`。

### 2.5 证物 1-1 双图 — **PASS**

- `media.evidence11` 两张图都渲染：`evidence11-stigma`（1400×1240）与 `evidence11-compare`（1600×800）。
- 1440：`.evidence-pair` 两列 `543px 543px`；两张渲染尺寸 522×462 / 522×261；**宽高比误差 0**（height auto，不裁人物）。
- 390：单列 `316px`，渲染 301×267 / 301×151；仍为原始比例。
- 无可见图注：`visibleText: ""`，`figcaption/[class*=caption]/[class*=cap]` 计数 0；无 `button/video/audio`（无三帧播放/重放按钮）。
- 纸卡圆角 22px、图片圆角 15.6px；两张卡都有纸边/内阴影，无直角大块。
- 截图：`intake-11-1440-{dark,light}.png`、`ev11-pair-1440-{dark,light}.png`、`intake-11-390-{dark,light}.png`、`ev11-pair-390-{dark,light}.png`。

### 2.6 05 高质量 — **PASS**

- 真实从 capacity 页脚进入 quality；空章只有 SectionHead + 空档案 + 「证据待上传」纸章。
- 1440：stamp 文本 `证据待上传`，bbox `625,321,190×70`；标题 `.section-head` bbox `256,63,928×61`，**无重叠**；stamp `opacity/visibility` 可见，`pointer-events:none`；空档案 `128,172,1184×342`，不空（图钉/页签/折角/横线/纸章）。
- 390：`scrollWidth-clientWidth=0`，`docOverflow=0`；标题两行、纸章居中、页脚不挡章（见 `quality-390-*.png`）。
- 暗/亮：`quality-1440-{dark,light}.png`、`quality-390-{dark,light}.png`。

### 2.7 证物 5-2 — **PASS**

- 真实进入 boundary 后滚到 `#ev52`：`.flip-card` 数量 **2**，`.flip-grid` 1440 为 `549.797px 549.812px`（两列等宽平铺），390 为 `320.812px`（单列）。
- 没有「（叁）」：`hasThirdMark=false`；没有空第三列：`hasEmptyThird=false`，`cards=2`。
- 翻转：
  - 点两张后 `aria-expanded=true`、`is-open=true`、背面 `.flip-card__stamp` opacity 0.88；前后截图 `boundary-52-*-flipped-*.png`。
  - 再点回正，正面恢复；1440 和 390 都验证。
- 正面 135° 斜纹可见（`texture-card-52-zoom-light.png`），圆角 22px。
- 截图：`boundary-52-1440-{dark,light}.png`、`boundary-52-cards-1440-{dark,light}.png`、`boundary-52-390-*.png`。

### 2.8 浅色主题 — **PASS**

- 背景确实比旧版更深：token `--bg:#b19e7e`、`--bg-2:#a79373`；页面像素实测 **rgb(177,158,126) = #b19e7e**（旧版 `#b9a888` / `#ad9b7a` 更深一档）。
- **45° 斜向软木纹理已可见**（20:56 构建的 `base.css:112–148` 修复）：
  - `.scene-stage::after`（opacity 0.21 = `0.5 × 0.42`）、`.hero__inner::after`（0.29 = `0.5 × 0.58`）、`.chapter-alt` 的 `--cork-45-layer-soft`，都是 `135deg`、`soft-light`；伪元素 `z-index:-1`、`pointer-events:none`，在舞台/面板背景之上、正文之下。
  - 1440 hero 大面板可见清晰斜纹（`hero-1440-light.png`、`texture-hero-panel-1440-light.png`、`texture-newdist-hero-1440-light.png`）；舞台背景、导航透出的纸面、5-2 卡片同样可见（`nav-1440-light.png`、`texture-card-52-zoom-light.png`）。
  - 纹理强度：hero 面板空白区像素亮度 min 0.404 / median 0.471 / max 0.514；正文 `#33291d` 对**最暗条纹**仍 **6.16:1**，标题 `#1f1a11` 对最暗条纹 **7.48:1** → “明显可见但不抢字”。
- 正文对比度（像素实测，避免渐变背景误报）：`.record__p` `#1f1a11` on 纸卡 `rgb(207,190,156)` → **9.49:1**；`.record__tag`（11px）`rgb(87,63,21)` on 纸卡 → **5.29:1**；`ink-dim` / page 弱化 5.46；均 ≥ 4.5。自动采样器曾把 `.record__tag` 报成 3.76（未解析 `background-image`），是**误报**。
- 卡片 / 导航 / 图表同步：`nav-1440-light.png`、`nav-drawer-390.png` 的浅色纸面/酒红当前项正常；`pleasure-chart-1440-light.png` 的 ECharts 轴/条/标签为浅色 palette；`board-1440-light.png` 的软木/卡片/红丝线同步。
- **未盖住文字/导航/overlay**：纹理层 `z=-1 / pointer-events:none`；导航 `z=100` 在舞台之上；法官/换脸 overlay Teleport 到 body、`z=300`，有自己的不透明面板，不受舞台纹理影响（`judge-cover-1440-light.png`、`face-overlay-1440-light.png` 文字清晰）。overlay 面板本身没有 45° 层（竖向阅读面板保持净面），这是“没有被覆盖”，不是遮挡。
- 纸卡近景：`papercard-closeup-light.png`（intake 记录卡 1100×520）、`papercard-ev11-1440-light.png`（1-1 卡）。
- 证据：`texture-bg-compare-1440-light.png`（A=实际背景、B=stage 透明诊断，二者均为 135°）、`bg-strip-*.png`、`capture-probe-texture.json`。
- 注：纹理/手册/九宫格/1-1/05/5-2/chip 的截图均取自 20:56 构建；21:04 构建只改 `FloodOverlay.vue`，不影响这些视觉。

### 2.9 回归 — **PASS**

- 暗房仍琥珀/毛毡：`hero-1440-dark.png`、`board-1440-dark.png` 为近黑 + 琥珀灯 + 深棕软木 + 红丝线；无青绿大面积。
- 圆角：hero 面板 34px、hero stance 18px、页脚 tray 30px、record/1-1 卡 22px、quality 空档案 22px、5-2 22px、board 章节/毡板 30px、页脚按钮 12px；可见大容器无 2–4px 直角。
- 3D：法官手册 hover（`judge-book-hover-*`）、法槌（`judge-entry-*`）、pin/印章（5-2、quality、footer）均有厚度/高光/投影。
- 页脚/导航：`footer-1440-dark.png`、`nav-1440-{dark,light}.png`、`nav-drawer-390.png`；导航收起细轨/展开面板/`???`/当前项正常，面板圆角 18–30px。
- **console error / pageerror / requestfailed = 0**（desktop 54、mobile 12、judge 8+4、probe 1、flood v2 8、texture probe 1；全部 0）。
- **390 横向溢出 = 0**：flood v2/hero/intake/quality/boundary 的 `documentElement.scrollWidth-innerWidth`、`.scene-scroll.scrollWidth-clientWidth` 全 0；桌面 board 也 0。
- 图片：face 9 张、1-1 2 张、board 8 张均加载成功，`naturalWidth>0`，无损坏。
- **刷新重置为 V3 预期**：`SCENE-V2.md:54`（不落 localStorage、每次回 hero + 默认暗房）与 `README.md:70–71` 已同步；实测刷新回 boot/dark/hero 属预期，不再算 P2。QA 本轮因此没有用 seed 跳幕，全部逐幕点击。

### 2.10 其它观察（未单独判 FAIL）

- 5-2 页脚在 390 固定覆盖第二张卡底部（正常 fixed footer 行为，内容可继续滚动；`padding-bottom` 已预留）。
- 浅色 05 空档案与页面明度接近（纸卡 vs 背景约 1.3:1 边界），但图钉/页签/折角/纸章让边界可辨；文字 AA 不受影响。若产品要更强的“空档案”层次，可提高 `--paper` 或边框 alpha（P3 可选，不阻塞）。
- 自动截图里偶见 QA 自定义光标（例如 hover 图右上角小圆环），不是产品缺陷；已尽量把鼠标移出标题。

---

## 3. 数据摘要

### 3.1 对比度（WCAG，正文 ≥4.5）

| 场景 | 前/背景 | 比值 |
|---|---|---|
| chip dark | `#1a1206` / `#e8b64c` | 9.91 |
| chip light | `#1a1206` / `#e0b45c` | 9.58 |
| 浅色正文（record 卡） | `#1f1a11` / `rgb(207,190,156)` | 9.49 |
| 浅色弱化（page） | `#33291d` / `#b19e7e` | 5.46 |
| 浅色 11px tag（record 卡） | `rgb(87,63,21)` / 纸卡 | 5.29 |
| 浅色正文 vs hero 最暗斜纹（像素） | `#33291d` / min 0.404 | 6.16 |
| 浅色标题 vs hero 最暗斜纹（像素） | `#1f1a11` / min 0.404 | 7.48 |
| 手册金（dark / light） | `#d9b15c` / `#4a1d15`；`#d6b269` / `#6d2a20` | 7.03 / 5.21 |
| flood 警告 | `#ff7d63` / `#3a0904` | 6.85 |

### 3.2 圆角（抽样，可见大容器）

34 / 30 / 22 / 22 / 22 / 18 / 15.6 / 12 px（hero inner / footer tray / record / pair card / flip card / hero stance / pair picture / footer btn）；无 2–4px 大块。

### 3.3 关键尺寸 / 溢出

| 项 | 1440 | 390 |
|---|---|---|
| 1-1 列 | `543px 543px` | `316px` |
| 1-1 图片渲染 | 522×462 / 522×261，ratio 误差 0 | 301×267 / 301×151，误差 0 |
| 5-2 列 | `549.8px 549.8px` | `320.8px` |
| quality stamp vs 标题 | 无重叠（321–391 vs 63–124） | 无重叠 |
| doc / scene-scroll 溢出 | 0 / 0 | 0 / 0 |
| 9 宫格唯一图 | 9 / 9 | — |
| 9 宫格最小灰度差 | 16.81 / 255 | — |

### 3.4 主题 / 场景刷新（V3 预期行为）

- 初始：`data-theme=dark`，`localStorage drama-theme=null`，`drama-scene-v1=null`；`meta[theme-color]=#b19e7e`（P3）。
- 切换 light + 进入 intake 后刷新：`data-theme=dark`、`.boot` 重新出现、无 scene、`hash=#scene-hero`、两个 key 仍 null。
- 代码：`useTheme.js:5–12 / 102–112`（纯内存、清旧键、恒 dark）、`scene.js:14–31 / 58–70`（纯内存、清 `drama-scene-v1`、恒 hero）、`index.html:14–26`（预绘制强制 dark + 删 key）。
- 文档已同步：`SCENE-V2.md:54`「不落 localStorage：场景/贴证/三卡/主题均为内存状态；每次打开/刷新回 hero + 默认暗房」、`README.md:70–71`「不写 localStorage；刷新回 hero/暗房」。**按 V3 需求为预期，不再是 P2**；也意味着 QA 不能 seed，必须逐幕点击（本轮已这样执行）。

---

## 4. 问题与建议

### P1 — **已关闭**（21:14 复验 PASS）

- 21:04 版本的问题：`FloodOverlay.vue` 的 `:global` top 规则与 BootCover scoped 规则同为 (0,4,0)，后者后置胜出 → 开关仍 top 20px，390 warning 文字被压（`textToggle=true`）。
- 21:10 修复：把规则移进 `BootCover.vue`（scoped `.boot:not(.boot--inline).boot--flooded .boot__theme { top: calc(env(safe-area-inset-top,0px) + 3.2rem); }`）；21:14 dist 计算 top=**51.2px**。
- 21:14 复测：
  - 390：warning `{0,0,390,33.1}`、toggle `{112.4,51.2,257.6,50}`、tags top **115.2** → `warningToggle=false`、`textToggle=false`、`tagsUnderToggle=0`、`scrollWidth=390`；**P1 关闭**。
  - 1440：`textToggle=false`，文字不被压；仅开关与 warning 条有 18px 盒边缘重叠（不遮文字，见 P3）。
- 证据：`flood-390-v2.png`、`flood-warning-390-v2-*.png`、`flood-1440-v2*.png`、`capture-flood-v2-390.json` / `-1440.json`、`_ops/shots/v3-flood-390-final.png`。

### P2 — flood 热点 tag 右缘装饰性裁切（保留）

- **现象**：390 full **7 / 56** 条被右缘切断；1440 full **1 / 120** 条；随机位置，属装饰性裁切但可见（`flood-390-v2*.png` 右缘「#陈哲远…」）。
- **文件**：`FloodOverlay.vue:63–72`（`left` 随机到 58%/82%）、`:332–349`（`max-width:74vw`、`white-space:nowrap`）、容器 `overflow:hidden`（`:317–321`）。
- **建议**：生成后 clamp 右边界（`left + width ≤ vw - 8`），或移动端 `maxX≤52`、`max-width≤55vw`；若产品接受“洪水边缘裁切”的装饰性，可降为记录项，但报告保留 P2。

### P3 — `meta theme-color` 与默认深色不一致

- `index.html:10` 固定 `#b19e7e`（浅色），但 `:26` 预绘制固定 `data-theme="dark"`（`#0d0b08`）。移动端浏览器地址栏/状态栏会偏亮；建议默认深色用 `#0d0b08`，或随主题动态更新。

### P3 — 1440 开关与警告条 18px 盒边缘重叠（不遮文字）

- 1440：warning `0,0,1440,38`，toggle `1162.4,20,257.6,50` → 盒重叠 18px；`textToggle=false`，full 时 tags 不压开关（本次 0）。属非阻塞的边缘重叠；若要做到“盒也不重叠”，可把 1440 的开关同样下移，或把 warning 高度加到 ≥ 50px。

### 已关闭 / 已预期

- **45° 斜向纹理**：20:56 构建已修复，21:04/21:14 构建保留；hero 大面板/舞台/导航纸面可见，正文对最暗条纹 6.16:1、标题 7.48:1，不遮文字/导航/overlay → 关闭（原 P2 删除）。
- **刷新重置**：V3 预期，`SCENE-V2.md:54` / `README.md:70–71` 已同步 → 关闭（原 P2 删除）。
- **390 旧版警告文字 86px/3 行挤压**：已改满宽 1 行，且开关下移 → 关闭。
- **1440 文字被开关压住**：本次复测 `textToggle=false` → 关闭（仅剩 P3 盒边缘）。

---

## 5. FILES

- 本报告：`docs/QA-V3-VISUAL.md`
- 脚本：`<repo>/../_work/qa-v3/visual/`
  - `lib.mjs`、`run-desktop.mjs`、`run-mobile.mjs`
  - `refine-judge.mjs`、`refine-judge-390.mjs`、`probe-final.mjs`、`probe-texture.mjs`、`make-evidence.mjs`
  - `retest-flood-v2.mjs`（21:14 最终 flood 复测）
- 截图：`<repo>/../_ops/qa-v3/visual/`（§1 清单；`thumbs/` 为 9 张缩略图原图）；补充 `_ops/shots/v3-flood-390-final.png`
- 数据：`capture-desktop-1440.json`、`capture-mobile-390.json`、`capture-probe-final.json`、`capture-probe-texture.json`、`capture-refine-judge.json`、`capture-refine-judge-390.json`、`capture-flood-v2-390.json`、`capture-flood-v2-1440.json`、`contrast-calc.json`
- **未修改源码、未 build、未起新服务、未使用 git。**
- 源码/构建时间线（非本 QA 修改）：`base.css` 20:54:18（45° 纹理）、`FloodOverlay.vue` 21:00:12（390 警告/tags）、`BootCover.vue` / `FloodOverlay.vue` 21:10:56（开关 top 规则移入 scoped）、docs 20:59；**dist 21:14:18**。
- 非 flood 截图取自 20:56 构建；21:04/21:14 只改 FloodOverlay/BootCover，故这些视觉未变。flood 结论用 21:14 构建的 v2 截图。

---

## 6. SELF-CHECK

- [x] 已读 `docs/QA-V2.md`、`DESIGN-V2.md`、`SCENE-V2.md`、tokens/base、FloodOverlay、CrtGenerator、Book3D、EvidencePair、FaceExperiment、QualityChapter、FlipEvidenceCards。
- [x] 真实 UI 全流程：boot → hero → intake → 法官/庭审 → 01 → 换脸 → 洗稿 → 02 → 03 → 04 → 05 → 06 → 拼板；没有用 seed 直接跳幕。
- [x] 1440×900 桌面实跑；390×844 真实移动 context（DPR2, touch）覆盖 boot/flood/hero/intake/1-1；quality/boundary 的 390 用同一场景 resize（CSS 响应式等价），并测 `scrollWidth`。
- [x] 主题用真实开关（boot 分段 / 桌面 hover nav / 390 drawer）切换；dark/light 关键项都有截图。
- [x] **21:04 → 21:14 两次 flood 复测**：21:04 抓到开关 top 特异性未生效（`textToggle=true`）；21:14 规则移入 BootCover scoped 后 `top=51.2`，390 `warningToggle/textToggle/tagsUnderToggle` 全 false → P1 关闭。
- [x] 45° 纹理在 20:56 构建上复测（hero 面板/舞台/导航），像素对比度 6.16/7.48；伪元素 z=-1 / pointer-events none；overlay 不受影响。
- [x] 每项检查都有数值或 DOM 断言；P2/P3 都给了文件+行号+复测方法。
- [x] console error / pageerror / requestfailed 全 0（desktop/mobile/judge/probe/flood v2 均 0）；图片无损坏。
- [x] 1440/390 横向溢出全 0；`.scene-scroll` 是唯一滚动容器（`scene.css` 锁 body），本轮未做跨幕滚轮穿透测试。
- [x] 截图/JSON 路径存在；报告路径与相对路径正确；未改源码、未 build/dev/git。
- [x] 刷新重置已按 V3 预期核对 docs；QA 全程真实点击。
- [ ] 未测：`?static=1` / reduced、`ending/sources` 等非本轮清单幕、换脸 390、声音/播放、真实触屏、安全区、打印；见 §8。

---

## 7. RISKS

1. **P1 是 CSS 特异性/顺序问题**：21:04 版本代码里已有 3.2rem 但 computed top 仍 20px；21:14 移入 BootCover scoped 后生效。若后续再重构这两个组件，必须重读 computed top / 矩形相交，不能只看源码。
2. **flood 随机性**：tag 位置/数量随机，右缘裁切条数会变（390 7/56、1440 1/120；不同帧可能 2–9）。复测应连续截 2–3 帧或断言所有 tag 右缘。
3. **多段构建**：非 flood 截图取 20:56 构建，flood 取 21:14；21:04/21:14 的源码 diff 只有 FloodOverlay/BootCover，但如果后续再改源码，需重跑相关组或全流程。
4. **刷新重置**：V3 预期，但后续 QA 若仍按 `localStorage` seed 会失败，必须逐幕点击；这已写入 docs。
5. **截图环境**：headless Edge、DPR1（桌面）/DPR2（移动）；自定义光标、动画帧、字体渲染与真机有差异；hover 只抽查了手册/卡片；1440 的 18px 盒边缘重叠是几何事实，视觉上不压字。

---

## 8. BOUNDARY

- **未测**：`?static=1` / `?motion=reduced` / 系统 reduced-motion 的静态文档流、全部 12 幕的逐幕重拍（本轮只走 V3 清单与回归所需）、`ending` / `sources` / `hero` 法务文案细节、换脸 overlay 的 390、声音试听/播放、键盘 focus 全链路、真实 iOS/Android 安全区、打印。
- **构建边界**：纹理/手册/九宫格/1-1/05/5-2/chip 的截图来自 20:56 构建；21:04/21:14 只重测 flood（源码 diff 仅 `FloodOverlay.vue` / `BootCover.vue`）。若需要“同一构建全量截图”，需在 21:14 后重跑 `run-desktop.mjs` / `run-mobile.mjs`；本轮其余项按“代码 diff 不影响这些视觉”保留。
- **390 quality/boundary**：由 1440 会话 resize 到 390 验证（CSS 媒体查询与真实 390 等价）；boot/flood/hero/intake/1-1 是真实 390 mobile context（DPR2、touch）。
- **主题/场景**：同一 SPA 会话内真实点击；刷新行为按 V3 预期（`after-reload.png`），不作为回归。
- **法官/换脸**：通过真实入口打开 overlay，不是静态 DOM 伪造；换脸的“已点击”态通过实际点 3 张/9 张得到。
- **纹理诊断**：`texture-bg-compare` 的 B 是把 `.scene-stage` 背景运行时置透明后的诊断图（A=实际 dist，B=仅 `#app::before`），用于说明层结构；20:56+ dist 两者都显示 135°。未改源码。
- **overlay 纹理**：judge/face overlay Teleport 到 body、有自己的不透明面板，不铺 45° 层；这是“没有被覆盖”的净面，不是遮挡；若产品要求 overlay 也带纹理，需另开项。
- **不涉及**：内容/文案 diff（QA-LOGIC）、数据正确性、音频、构建产物完整性。

---

## 9. 状态

**任务状态：DONE**
**验收结论：PASS** — 10/10 必测项通过；P1（390/1440 警告栏 × 主题开关）已在 21:14 dist 关闭；剩余 P2 1 个（tag 右缘装饰性裁切）、P3 2 个（theme-color；1440 18px 盒边缘重叠，不遮文字）。纹理、手册、九宫格、1-1、05、5-2、chip 的 PASS 保留。
**建议下一步（非阻塞）**：P2 可 clamp tag 右边界；P3 可改 `theme-color` 为深色默认，并把 1440 开关同样下移/抬高 warning 条以消掉 18px 盒边缘；完成后无需重跑全量，只需 `retest-flood-v2.mjs` 回归。

