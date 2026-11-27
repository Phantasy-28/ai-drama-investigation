# QA-V2-VISUAL · 视觉验收报告

> 验收角色：QA-VISUAL（V2）  
> 项目：`<repo-root>`  
> 预览：`http://localhost:4175/ai-drama-investigation/`（沿用已启动服务，未重新 build / 起服务）  
> 验收时间：2026-11-27 17:22–17:55（Asia/Shanghai）  
> 验收范围：双主题/关键幕截图、暗房、旧纸、圆角、3D、hover/光标、响应式、转场、静态阅读、色相/对比度  
> 约束：只验收，不改源码。本文所有问题均由主会话统一派单修复。  
> **复验（18:07–18:22，新 dist）见 §16：8 个复验点全部通过；18:22 两处 P3 最小复测关闭（见 §16.6）。记录标签对比度初验 4.2 已按实际纸卡底像素更正为 5.46。**

## 0. 结论

**验收结论：初验 FAIL（4 个 P1 + 6 个 P2）；修复后复验 PASS（§16）；两处 P3 最小复测也已关闭（§16.6）。**

- **PASS**：双主题截图覆盖、场景流可走、法官手册/法槌/图钉/印章/证据卡的 3D 层次、生成按钮横线 hover、纸卡抬升、导航细轨/`???`/抽屉、页脚盖章、自定义光标、reduced/static 降级、无横向溢出、图表不裁切、转场无闪屏。
- **初验 FAIL（已修复）**：
  1. 暗房拼板两张“视听日报”仍为冷白 `#f4f5f1→#e3e8e2`（深色主题 14.5% 像素 >0.8 亮度），不是旧纸/暗房 palette。
  2. 爽感幕火漆印章被 CSS 层叠顺序打回 `position: relative`，实际压在“张阿姨”姓名上；章面还是空文本。
  3. 深色 `--alert` 小字/主按钮对比度不足：`已钉上·继续` 在纸面仅 **3.28:1**；`hero__stamp` 3.61:1；`capacity eyebrow` 3.61:1；浅色对应 3.72:1。
  4. 边界幕 `.chase` 图表面板 **0px 圆角**（1118×648），在大圆角证据卡内露出直角。
- **WARN（P2）**：结案登记簿行仍用 `#fbf4e2` 近白纸色；Book3D 底部“点击翻阅/已翻阅”压住烫金框；移动端左缘拉手压住正文首字约 5px；手册“翻开”实际是封面轻抬 + 法条展开，不是纸页翻转。

## 1. 截图清单

截图根目录（下称 `<SHOTS>`）：

`<repo-root>/../_ops/qa-v2/visual/`（本地，未提交）

共 **150 张 PNG + 4 张 JPEG 接触表**；核心必测截图如下（每项均有暗/亮两套，文件名中的 `{theme}` = `dark` / `light`）：

| 类别 | 文件 |
|---|---|
| boot | `boot-{theme}.png`（打字中）、`boot-form-{theme}.png`（生成器就绪） |
| hero | `hero-{theme}.png` |
| intake | `intake-{theme}.png`、`intake-storyboard-{theme}.png` |
| judge 手册 | `judge-{theme}.png`、`book-initial-{theme}.png`、`book-hover-{theme}.png`、`book-read-{theme}.png`、`judge-book-open-{theme}.png` |
| hub 三卡 | `hub-{theme}.png`、`hub-done-{theme}.png` |
| face 完成态 | `face-open-{theme}.png`、`face-done-{theme}.png` |
| voice 完成态 | `voice-done-{theme}.png`、`voice-result-{theme}.png`（结果可见） |
| wash 完成态 | `wash-done-{theme}.png`、`wash-result-{theme}.png`（法院结论/得分可见） |
| 主幕 | `vulgar-{theme}.png`、`pleasure-{theme}.png`、`creator-{theme}.png`、`capacity-{theme}.png`、`quality-{theme}.png`、`boundary-{theme}.png`、`board-{theme}.png`、`ending-{theme}.png`、`sources-{theme}.png` |
| 补充近景 | `boundary-full-{theme}.png`（推演 100%）、`board-{theme}-bottom.png`、`ending-{theme}-mid.png`、`sources-{theme}-mid.png`、`pleasure-chart-{theme}.png`、`creator-chart-{theme}.png`、`ix-gavel-dark.png`、`ix-board-closeup-dark.png` |
| 移动端 390×844 | `m-<scene>-top.png` / `m-<scene>-bottom.png`（11 幕）、`m-homogeneous-scroll.png`、`m-board-cards.png`、`m-pleasure-chart.png`、`m-{creator,capacity}-chart.png`、`m-nav-drawer.png`、`m-nav-drawer-locked.png` |
| 静态 `?static=1` | `static-top-{theme}.png`、`static-board-{theme}.png`、`static-ending-{theme}.png`、`static-bottom-{theme}.png` |
| 交互证据 | `ix-gen-disabled-dark.png`、`ix-gen-hover-dark.png`、`ix-nav-collapsed-dark.png`、`ix-nav-open-locked-dark.png`、`ix-nav-locked-tip-dark.png`、`ix-cursor-visible-dark.png`、`ix-cursor-hover-dark.png`、`ix-focus-ring-dark.png`、`focus-keyboard-dark.png`、`ix-hub-card-hover-dark.png`、`ix-footer-hover-dark.png`、`ix-footer-stamping-dark.png`、`ix-transition-mid-dark.png`、`trans-{0,180,380,620,1000}ms-dark.png`、`theme-switch-light.png` |
| 接触表 | `contact-dark.jpg`、`contact-light.jpg`、`contact-subs-dark.jpg`、`contact-subs-light.jpg` |
| 原始数据 | `capture-report.json`、`audit.json`、`contrast2.json`、`interactions.json`、`mobile.json`、`static.json`、`fix-report.json`、`judge.json`、`misc2.json` |

说明：

- judge / hub 子幕均为真实点击打开；face 9 卡、voice A/B、wash 5 组均为真实点击完成；wash/voice 结果截图滚到结果区后拍摄。
- 截图默认 1440×900、`deviceScaleFactor=1`；移动端 390×844、`isMobile=true, hasTouch=true`。
- `ending-light.png` 曾出现读取工具的 binary 误报，`sharp` 校验为有效 1440×900 PNG。
- 接触表 `contact-*.jpg` 仅供快速总览，细节以单张 PNG 为准。

## 2. 暗房（dark）

**PASS（局部 FAIL：拼板亮白、登记簿亮白）**

- token：`--bg #0d0b08`、`--paper #1b1712`、`--accent #e8b64c`、`--alert #c0392b`、`--string #b33b32`、`--felt #2b1b12`。截图 `hero-dark` / `intake-dark` / `capacity-dark` / `board-dark` 均以琥珀灯、酒红、深棕毛毡/红丝线为主，不是青绿主调。
- 背景：`html[data-scene-mode="1"] .scene-stage` 叠加 `grain.svg` + 琥珀 radial + 扫描线（`layout.css:938-953`）；暗房 hero/dark 放大后能看到横向纤维/扫描线（`zoom-paper-dark.png`）。
- CRT：两主题均保持暗屏（`--crt-panel-bg #090704`），boot 截图可见发光边框与暗屏，不与亮色页面混。
- 图表：capacity/pleasure 深色图表为琥珀、酒红、暖灰；浅色图表为酒红、棕、深青灰 secondary，均由 `useTheme` palette 驱动。
- 拼板：主体是深棕毛毡 + 红丝线 + 黄铜图钉 + 红色印章；**但**两张 `.eb-card--news` 的报纸卡背景是 `#f4f5f1 → #e3e8e2`（`EvidenceBoard.vue:502/586/611/686`），在深色背景上形成 14.5% 亮像素（v>0.8）的冷白块；光源下像“亮白打印纸”，不是暗房旧纸。见 `board-dark.png`、`board-dark-bottom.png`、`ix-board-closeup-dark.png`。
- 结案：`.verdict` 已由 `layout.css:911-924` 覆写为中棕旧纸 `#d8c6a2`（30px 圆角），不是 `#f8f1e0`；但整块 880×638 的浅纸占屏 40.8%（v>0.8），是暗房里最大的浅色面。属于“戏剧性纸页”还是“过亮”，建议产品确认。
- 登记簿：`.register-book` 容器虽被主题覆写，内部 `.rb-sheet` 仍在 `EndingSection.vue:586` 使用 `#fbf4e2/#efe3c6` 近白横线纸；`ending-dark-mid.png` 中 5 行登记条目是近白亮块。与暗房 `--paper #1b1712` 不一致。

### 2.1 青绿残留

- **主调判定：PASS**。深色各幕截图的色相 30–45° 占比 59.1%–95.1%（见 §10），青色像素占比仅 0.008%–0.724%，且集中在照片内容（`sources` 最高 0.724%，`intake` 0.494%，`creator` 0.42%，`vulgar` 0.35%）。
- CSS 层面可列的残留（均为小面积/暗色，不构成主调）：
  - `src/components/chapters/intake/ThreeFrameStoryboard` 的 `.sb__stage`：`background: #050c0a`（hue≈163°，面积 958×539≈516k px²），在深/浅主题都保持近黑偏绿；`.sb__replay` 同色。它被 `.sb`（radius 22、overflow hidden）包住，视觉上只是暗色取景框。
  - `EvidenceBoard.vue` 报纸卡冷白 `#f4f5f1/#e3e8e2` 的 hue≈105–125°（偏绿冷白），严格说是“冷白/微绿”而不是 150–200° 青绿；在暗房拼板上是最明显的非暖色残留。
  - 浅色 `--accent-2 #365f57`（hue≈168°）是 DESIGN-V2 规定的“第二序列深青灰”；只在 `EvidenceBoard.vue:610` 的 10% 透明 radial 与未使用的 `DossierTag` 中出现，不构成大面积青绿。
- 结论：没有“青绿霓虹主调”；需修的是拼板冷白与登记簿近白，不是 hue 本身。

## 3. 旧纸（light）

**PASS（局部 FAIL：拼板报纸卡 / 登记簿仍是亮白）**

- token 实测：`--bg #b9a888`、`--bg-2 #b6a585`、`--paper #dcccaa`、`--paper-2 #d1c09d`、`--ink #1f1a11`、`--ink-dim #3b3124`。不是 `#f7f1e3` 亮米白；`hero-light` / `intake-light` / `vulgar-light` / `sources-light` 的主体是中间调软木棕黄。
- 纹理：`grain.svg` + `multiply` + 斜纹/纤维；`zoom-paper-light.png` 3× 近景可见横向纤维、纸纹、轻微斜纹；卡片仍有 `--shadow-paper` 纸边/叠纸阴影。
- 正文：`--ink #1f1a11` on `--paper #dcccaa` = **10.92:1**；`--ink-dim #3b3124` on `--bg #b9a888` = **5.46:1**；正文段落采样全部 ≥4.5（见 §10）。
- 失败局部：拼板报纸卡与深色相同，仍是 `#f4f5f1→#e3e8e2`，在旧纸主题里也像“新打印纸”，不是旧纸；`static-board-light.png` 与 `board-light.png` 可证。结案登记簿 `.rb-sheet` 亦为 `#fbf4e2`，属于亮点。
- 结论：**旧纸主调 PASS，旧纸一致性局部 FAIL**；不是全站亮白回归。

## 4. 圆角

**PASS（局部 FAIL：1 个 0px 图表面板）**

- token：`--radius-xs 8 / sm 12 / md 18 / lg 26 / xl 34 / card 22 / panel 30 / pill 999`；`--radius-tag 10 / button 12 / image 14 / book 10 / stamp 7`（`tokens.css:55-70`）。
- 自动采样（`audit.json`）：84 条“可见、面积 ≥14k、`border-radius >= 12px`”记录；去重后主要容器 >20 类。代表值：

| 容器 | 实测 radius |
|---|---|
| `hero__inner` / 大卷宗框 | 34px |
| `sources__sheet`、`eb-frame`、`scene-nav__panel`、`scene-footer__tray`、`.verdict`、`.sealbox`、`.live-console` | 30px |
| `.record`、`.hub-card`、`.pleasure-viz`、`.chase-evidence`、`.vulgar-fold`、`.salary-sheet`、`.pleasure-testimony` | 22px |
| `.vulgar-grid`、`.eb-card` | 18px |
| 图片（`.eb-card__img` 等） | 12px |
| 按钮/输入/标签 | 10–12px |
| Book3D 封面 | 10px（符合 8–12px 书角规范） |

- **2–4px 直角大块：0 处**（含 `border-radius 2/3/4px` 且面积 >14k 的可见块未检出；`.verdict` 源码虽有 `4px`，但被 `layout.css:920-924` 覆写为 30px）。
- **唯一需修的直角大块**：`.chase`（边界时间轴图表面板）`radius: 0px`，1118×648，`ChaseTimeline.vue:560`；父级 `.chase-evidence` 是 22px 但 `overflow: visible`，所以内层直角在 `boundary-full-dark/light.png` 中可见。建议 `.chase { border-radius: var(--radius-md); overflow: hidden; }`。
- 内部 0 直角但**被父级裁剪**、不构成视觉问题：`.sb__stage`（父 `.sb` radius 22 + `overflow: hidden`）、`.vulgar-grid__item` 表格单元（外框 `.vulgar-grid` 18px）、`.hub-card__shade`（父卡裁剪）。
- 页脚 wrapper `footer.scene-footer` 本身 radius 0，但其视觉容器 `.scene-footer__tray` 是 30px，不记问题。

## 5. 3D

**PASS（P2：手册底部提示压框；P1：爽感火漆错位）**

| 对象 | 证据/实测 | 判定 |
|---|---|---|
| 法官手册 Book3D | 24 层 `.book3d__page`；书脊宽 22–26px；`perspective:1200px`；封面 radius 10；封布 `repeating-linear-gradient(±45deg)`；烫金框 `border-color #d9b15c`；封面阴影 4 层；底页/投影可见。hover `rotateY(-12deg) rotateX(3.5deg) translateY(-5px)`；点击 `is-opening` 轻抬；`is-done` 平放 `rotateY(-1.5deg)`；键盘 button/Enter/Space。见 `book-initial-*` / `book-hover-*` / `book-read-*`。 | PASS（非平涂） |
| 法槌 | `gavel.svg` 含黄铜 `linearGradient`（6 stop）、木柄双渐变/木纹、顶部高光、底部接触阴影、`feDropShadow`；渲染在法官入口。见 `ix-gavel-dark.png`。 | PASS |
| 图钉 | `.pin-3d` 径向高光 + 金属内圈 + inset 高光/暗部 + 投影 + 钉痕；拼板 9 个、hub 3 个、页脚 1 个。 | PASS |
| 火漆/印章 | 拼板 `.stamp-3d` “全案证据拼合完毕”（双线框、内阴影、旋转），结尾 Stamp3D、证据托盘 Stamp3D 均在使用。**但**爽感幕 `.wax-seal` 因 CSS 顺序失效：`3d.css:127 .wax-seal--corner` 写在 `3d.css:318 .wax-seal` 之前且 specificity 相同，后者的 `position: relative` 覆盖了 `position: absolute`；实测 `position:relative; top:16px; right:16px; left:-16px`，55×55 空章压在“张阿姨”姓名上。见 `pleasure-dark/light.png`。 | FAIL（位置/语义） |
| 证据卡 | 拼板 `.eb-card` radius 18、5 层纸边阴影、轻微旋转、图钉；hub `.hub-card` 22px + 纸边 + 3D 倾斜。 | PASS（颜色问题见 §2/§3） |
| 其他 SVG | `ThemeGlyph` 仍是单色线稿（15px），无高光/投影；按“24px 识别优先”可接受。`ui/Stamp` 为双线平面章；不影响主视觉。 | PASS（列表，不需 P1） |

Book3D 小问题（P2）：`.book3d__tap` 的 `bottom:4.1%` 与 `.book3d__frame` 的 `inset:5.6%` 冲突；实测 tap 区域 620–646，frame 底 639，文字压住烫金框 7px（两主题一致），见 `book-initial-light.png`。建议把 tap 放到 frame 内（`bottom:7.2%`）或给封面底部增加 padding。

## 6. 交互

**PASS**

- **生成按钮横线**：disabled 时 `backgroundImage: none`；选关键词 + 模板后 hover，实测 `repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 1px, transparent 1px 4px)`，`translateY(-1px)`，12px 圆角；截图 `ix-gen-hover-dark.png` / `ix-gen-disabled-dark.png`。
- **纸卡 hover**：hub 卡 `matrix` 从 `-2.2°` 回正并 `translateY(-9.6px)`，阴影加深；图钉 `scale(1.12) translateY(-2px)`；见 `ix-hub-card-hover-dark.png`。
- **导航**：收起轨 50px；当前幕“卷宗”标签、红点呼吸动画 `scene-dot-pulse`；左缘 hover 展开 248px；11 项 `???`；点锁定项出现 `???` tip + 抖动（`is-shaking` 2 个）；见 `ix-nav-*`。
- **页脚贴证据**：点击后 `is-busy is-stamping is-flying has-pin`，`已钉` 章显示；420ms 后 `pinGroup('infringement')`，650ms 后切到 `pleasure`；localStorage `pinned:["infringement"]`；body 锁定、`sceneScrollTop=0`；见 `ix-footer-stamping-dark.png`、`ix-transition-mid-dark.png`。
- **自定义光标**：mousemove 后 `.cursor-layer.is-visible`，ring 28px；hover 按钮后 `.is-hover`，ring 45.59px、琥珀色；`html.has-custom-cursor` 且 `cursor:none`；触屏 `display:none`；reduced 下 CursorLayer 不渲染；见 `ix-cursor-*`。
- **focus ring**：键盘 Tab/Shift+Tab 到页脚按钮，`outline: 2px solid rgb(232,182,76)` + `box-shadow 0 0 0 4px color-mix(...)`；`focusVisible: true`；见 `focus-keyboard-dark.png`。
- **主题切换**：nav 主题按钮 dark→light→dark，`data-theme`、`localStorage`、`--bg/--paper`、光标 borderColor 同步；见 `theme-switch-light.png`。
- **reduced**：`data-motion=reduced`，渲染 StaticReader 12 幕、无 scene-nav、无 cursor-layer、无 scene-stage；CHASE 9/9 事件可见、拼板 6/6、9 张卡片 pinned；见 `reduced-boundary.png` / `reduced-board.png`。
- **交互层失败项**：`--alert` 小字/已钉按钮对比度（见 §10），以及火漆章压姓名（见 §5）。

## 7. 移动端 390×844

**PASS（P2：左缘拉手压正文 5px）**

- 11 幕全部 `docX = 0`、`scrollX = 0`，无横向溢出；body 高度 = 844（scene 模式），`.scene-scroll` 内部滚动，`scrollHeight` 见下表：

| 幕 | scrollHeight / clientHeight | footer 底部是否挡内容 |
|---|---|---|
| hero | 951 / 844 | 否 |
| intake | 3235 / 844 | 无 footer |
| homogeneous | 992 / 844 | 无 footer |
| vulgar | 2173 / 844 | 否 |
| pleasure | 3553 / 844 | 否 |
| creator | 1974 / 844 | 否 |
| capacity | 3732 / 844 | 否 |
| boundary | 2505 / 844 | 否 |
| board | 2494 / 844 | 否 |
| ending | 2096 / 844 | 否 |
| sources | 5445 / 844 | 否 |

- 页脚：tray 宽 368（390 − 2×11），按钮整行；滚到底 `rootBottom < trayTop`（如 sources 673 < 770；ending 695 < 770）。
- 三卡横滑：`.hub-cards` `overflowX:auto`、`scrollSnapType:x mandatory`，`clientWidth 390 / scrollWidth 1008`，三卡宽 322/320/326；`m-homogeneous-scroll.png` 可证。
- 拼板卡片流：`.eb-frame` 350 宽、9 张卡，卡片宽 `[313,153,153,153,153,322]`，两列/大卡混排不裁切；`m-board-cards.png`。
- 图表：pleasure canvas 309×300（left 41, right 350）、creator 332×300（29–361）、capacity 332×300，均未超 390；`m-*-chart.png`。
- 导航抽屉：`scene-nav__handle` 43×62；打开后 panel 304px、`role=dialog`、scrim、body 锁定、11 个 `???`；Esc 关闭（`bodyOverflow` 仍 hidden 是 scene 模式常驻，不是 bug）；`m-nav-drawer*.png`。
- **P2 拉手遮挡**：handle 宽 43px、正文左 gutter 20px；`m-intake-top.png` / `zoom-mobile-handle.png` 可见拉手压住卡边与“商业模特…”首字约 5px；建议移动端内容左边距 ≥3rem，或把手缩到 2.2rem / 添加半透明底。
- 移动端光标：`.cursor-layer` 存在但 `display:none`，`pointer: coarse`、`hover: none`，`html` 无 `has-custom-cursor`；PASS。

## 8. 场景转场

**PASS**

- 旧纸页 `.scene-turn` 横扫 + `scene-page` out-in + GSAP 0.62s；`ix-transition-mid-dark.png` 可见纸页边缘与新幕内容，不黑屏。
- 5 帧采样（vulgar → pleasure，点击页脚后 0/180/380/620/1000ms）平均亮度：**0.135 / 0.113 / 0.124 / 0.123 / 0.123**，无闪白/黑帧；1s 后 `current=pleasure`，`sceneScrollTop=0`，`window.scrollY=0`。
- 滚轮包含：`sceneScrollTop 420`、`windowY 0`、`html/body overflow hidden`；内部滚动不被 body 抢。
- 页脚盖章：`is-stamping` + `已钉` 章 + 飞卡，随后 pin；无卡死（`afterGo.scene=pleasure`）。
- 转场期间 footer 仍可见；没有 1.2s/300ms 自动 close（符合规范）。

## 9. 静态 `?static=1`

**PASS（布局）/ FAIL（亮白）**

- 两主题均：`static-reader` 存在、12 个 `.static-reader__scene`、无 scene-nav/stage、body 可滚、`docX=0`；doc 高度 **31826**，5 个 canvas；`static-top-*` / `static-board-*` / `static-ending-*` / `static-bottom-*`。
- board：frame 1180×1052，9 卡片、9 图钉、10 根线；frame 内部 `scrollWidth-clientWidth=3`（3px，非文档溢出，视觉不可见）；`static-board-*` 无布局崩。
- ending：`.verdict` 30px、`--doc-bg color-mix(#d8c6a2 96%, #fff 4%)`，无 4px 直角。
- **FAIL 点**：`static-board-*` 仍使用 `#f4f5f1/#e3e8e2` 冷白报纸卡；`static-ending` 的浅色 paper 占屏大。静态页“无亮白”不成立（同一源码问题）。
- 静态/减弱下“拼板 6/6、CHASE 100%、图表最终态”：reduced 实测 `chaseVisible 9/9`、`boardMeter 6`、`pinnedCards 9`、`canvas 5`；PASS。

## 10. 色相 / 对比度 / 亮度记录

### 10.1 30–45° 占比（不再硬性 <60%，仅记录）

| 幕 | dark 30–45% | light 30–45% | dark teal 像素% |
|---|---:|---:|---:|
| hero | 86.17% | 98.01% | 0.166% |
| intake | 95.14% | 97.54% | 0.494% |
| homogeneous | 71.49% | 89.17% | 0.167% |
| vulgar | 90.47% | 98.21% | 0.349% |
| pleasure | 91.71% | 98.39% | 0.294% |
| creator | 90.84% | 98.15% | 0.420% |
| capacity | 81.05% | 97.95% | 0.238% |
| boundary | 93.36% | 99.00% | 0.203% |
| board | 59.12% | 72.68% | 0.228% |
| ending | 90.65% | 97.23% | 0.008% |
| sources | 92.53% | 95.01% | 0.724% |

- 深色 board 的 30–45% 最低（59.12%），原因是报纸卡冷白 + 灰色照片；仍高于 45°，但感知上不是暖琥珀主调。
- 深色 teal 像素最高 sources 0.724%（照片里的蓝色/青色物体），无 UI 大面积青绿。

### 10.2 亮度（v>0.8 像素占比，深色主题）

| 幕 | 亮像素% |
|---|---:|
| hero | 0.52% |
| intake | 1.54% |
| homogeneous | 1.50% |
| vulgar | 0.73% |
| pleasure | 0.99% |
| creator | 1.11% |
| capacity | 0.74% |
| boundary | 0.51% |
| **board** | **14.48%** |
| **ending** | **40.79%** |
| sources | 1.55% |

结案 40.79% 主要来自 880×638 的 `#d8c6a2` 纸页 + 登记簿；颜色是暖棕纸，不是冷白，但面积大。拼板 14.48% 来自 `#f4f5f1` 报纸卡，是真正“亮白”问题。

### 10.3 对比度

token 对（手动计算，WCAG 2.x）：

| 组合 | 对比度 | 结论 |
|---|---:|---|
| dark ink `#efe6d3` / bg `#0d0b08` | 15.84 | PASS |
| dark ink / paper `#1b1712` | 14.37 | PASS |
| dark ink-dim `#b7ab90` / paper | 7.85 | PASS |
| dark accent `#e8b64c` / bg | 10.51 | PASS |
| **dark alert `#c0392b` / bg** | **3.61** | FAIL（小字） |
| **dark alert / paper** | **3.28** | FAIL（已钉按钮/状态） |
| light ink `#1f1a11` / paper `#dcccaa` | 10.92 | PASS |
| light ink / bg `#b9a888` | 7.43 | PASS |
| light ink-dim `#3b3124` / paper | 8.03 | PASS |
| light ink-dim / bg | 5.46 | PASS |
| light accent `#6b271c` / paper | 6.86 | PASS |
| light accent / bg | 4.67 | PASS |
| **light alert `#8f2318` / bg** | **3.72** | FAIL（小字） |
| light alert / paper | 5.48 | PASS |

实际元素失败（`contrast2.json`）：

| 元素 | 主题 | 实测 | 说明 |
|---|---|---:|---|
| `.hero__stamp`（CASE FILE · 已立案） | dark | 3.61 | 11.5px 红字，FAIL |
| 同上 | light | 3.72 | FAIL |
| `.act-head__eyebrow`（capacity） | dark | 3.61 | 11px 红字，FAIL |
| 同上 | light | 3.72 | FAIL |
| `.record__tag`（light intake） | light | 4.20 | 11px，FAIL |
| `.vulgar-grid__title`（light 亮点格） | light | 4.45 | 16.3px，临界 FAIL |
| `.scene-footer__state` / `.scene-footer__btn.is-pinned` | dark | 3.28（token 计算） | “已钉上”/主按钮，FAIL |
| `.verdict-line` / `.verdict-line.is-strong` | dark/light | 6.00 / 4.46（大字） | 大字 3:1 通过；contrast2 因渐变背景误报 1.95，已人工复核 |
| `.verdict-ornament` | dark/light | 6.12 | 通过（contrast2 误报 1.92/4.41） |

- 正文段落（record/quote/lead）未出现 <4.5；失败集中在 11–13px 元数据/状态字和已钉主按钮。
- 结论：**正文 PASS，小字/已钉状态 PARTIAL FAIL**。

## 11. 问题清单（按优先级）

### P1 — 建议本轮修

| # | 文件 / 行 | 症状 | 建议 |
|---|---|---|---|
| 1 | `src/components/board/EvidenceBoard.vue:502,586,611,686` | 深色拼板两张“视听日报”卡为冷白 `#f4f5f1→#e3e8e2`；深色截图 14.48% 亮像素，浅色也仍是新打印纸；`static-board-*` 同样。 | 暗房用 `--book-page`/`--paper` 混深棕，或加 `@media`/`[data-theme=dark]` 旧报纸滤镜；浅色改为 `#e6d9bc` 类旧纸。保留黑字可读性。 |
| 2 | `src/styles/3d.css:127` vs `:318`；`src/components/chapters/pleasure/PleasureChapter.vue:112` | `.wax-seal--corner`（127）写在 `.wax-seal`（318）之前，同 specificity，`position: relative` 覆盖 `absolute`；火漆落回文档流，55×55 空章压住“张阿姨”姓名。 | 把 utility 移到 `.wax-seal` 之后，或改成 `.wax-seal.wax-seal--corner { position:absolute; top:1rem; right:1rem; }`；同时给 Stamp3D 传文字或明确 aria-hidden 装饰。 |
| 3 | `src/components/scene/SceneFooter.vue:237-247,312-315`；`src/styles/tokens.css:118,214`；`HeroSection.vue:191-201`；`CapacityAct.vue:274-283` | 深色 `--alert` 小字/已钉按钮对比度：3.61（bg）/3.28（paper）；浅色 3.72；`record__tag` 4.2、`vulgar-grid__title` 4.45。 | 为“文字用 alert”定义更亮的 `--alert-text`（深色约 `#d65a45`，纸面 ≥4.5），或 `color-mix(in srgb, var(--alert) 70%, var(--ink))`；已钉按钮改用 `--gold`/`--ink`，不要把酒红当小字色。 |
| 4 | `src/components/chapters/boundary/ChaseTimeline.vue:560` | `.chase` 1118×648，`border-radius:0`，父级 `overflow:visible`，在圆角证据卡内露出直角。 | `.chase { border-radius: var(--radius-md); overflow: hidden; }`（检查内部 pin 不被裁）。 |

### P2 — 建议修/确认

| # | 文件 / 行 | 症状 | 建议 |
|---|---|---|---|
| 5 | `src/components/ending/EndingSection.vue:544,586` | `.register-book` 背景被主题覆写为 tan，但 `.rb-sheet` 仍 `#fbf4e2/#efe3c6` 近白；深色 ending 40.8% 亮像素、登记簿 5 行发白。 | `.rb-sheet` 改用 `color-mix(var(--book-page), var(--paper))`，暗房降 1–2 档；确认 `.verdict` 浅棕纸是否保留。 |
| 6 | `src/components/design/Book3D.vue:522` | “点击翻阅/已翻阅”底边 646，烫金框底 639，文字压框 7px；两主题都有。 | `bottom:7.2%` 或给封面底部 `padding-bottom` 让 tap 在框内；截图 `book-initial-*`。 |
| 7 | `src/components/scene/SceneNavRail.vue:817-836`；`tokens.css:52` | 移动端 handle 43px，内容 gutter 20px；`m-intake-top` 中压住卡边/正文首字约 5px。 | 移动端 `.scene-scroll` 内容加左安全区（≥3rem），或 handle 缩至 2.2rem/加半透明底。 |
| 8 | `src/components/design/Book3D.vue:580-607` | “翻开”只有封面 `book-cover-lift` 轻抬 + 法条展开，没有纸页翻转；`is-done` 平放。 | 若验收标准要求真实翻页，增加一页 `.book3d__page-flip` 0.6s；若接受“轻抬”可标为说明项。 |
| 9 | `src/components/board/EvidenceBoard.vue` / `StaticReader.vue` | 静态拼板 `.eb-frame` 内部 3px 横向溢出（`scrollWidth-clientWidth=3`），不影响文档 `docX=0`。 | 低优先；检查卡片旋转/阴影是否触发；`overflow-x: clip` 或给 frame 内 3px padding。 |
| 10 | `src/icons/ThemeGlyph.vue` | 仍是纯线稿（15px），无高光/投影；不影响识别。 | 可保留；若统一“细描边 + 局部高光”，加 1px 内高光/投影即可。 |

### 非问题 / 说明

- `QualityChapter` 的空白“空档案”是 `docs/SCENE-V2.md` 明确要求的空章（只有标题 + 装饰），不是布局崩；截图看起来“空”，但 `quality-blank` 有折角/打孔/横线/pin，建议产品确认是否接受这种留白。
- 拼板没有 `.wax-seal`，使用 `.stamp-3d` “全案证据拼合完毕” + 红丝线；结尾/证据托盘用 Stamp3D。规范允许“火漆/印章”二选一，PASS。
- `ending` 的 880×638 浅棕纸是 `--book-page` 派生的“结案纸”，不是 `#f8f1e0`；是否算“暗房过亮”需产品确认（WARN）。
- 页脚证据托盘在深色卡片上方对比度低（tray 渐变与卡片同色），但文字/边框可辨；P2 观察项。

## 12. 未测项 / 边界

**未测（本轮视觉范围外或环境限制）**：

1. 音频实际播放与 206 响应（voice 只点击了 A/B 判定，未验证声音播放/自动播放策略）。
2. 真机触摸横向 swipe（用 Playwright 程序化 scrollLeft 验证了三卡横滑与 snap，未做手势轨迹）。
3. Firefox / Safari / 移动 Safari；本轮只用 Edge 158 headless。
4. 静态阅读 12 幕每一个滚动位置（抽测 top / board / ending / bottom；doc 无横向溢出）。
5. `?reset=1`、`?motion=reduced` 显式参数、系统 reduced 切换后的二次进入（本轮用 context reduced 验证首屏终态）。
6. 全部 hover/focus 组件（抽测生成按钮、纸卡、页脚、导航、焦点环、光标）。
7. 色盲模拟、Lighthouse/axe 自动全页扫描；对比度为 CSS 采样 + token 手算，渐变/图片背景可能低估/高估。
8. 文案/流程语义、copy diff（QA-LOGIC 范围）。

**边界**：

- 未修改任何源码；未重新 build/起服务；只在 `docs/QA-V2-VISUAL.md` 与 `_work/qa-v2/visual/` 写报告/脚本，截图在 `_ops/qa-v2/visual/`。
- 截图是 headless Edge 渲染；用户本机显示器色彩管理可能让暗房更亮/更暗。
- 对比度对渐变卡片做了人工复核（结案纸），但拼板报纸卡/图片上的文字未逐像素测。
- 自定义光标会出现在交互截图里，属于预期，不是渲染异常。

## 13. 自检（SELF-CHECK）

- [x] 双主题 1440×900：boot、hero、intake、judge、hub、face/voice/wash、vulgar、pleasure、creator、capacity、quality、boundary、board、ending、sources 全覆盖。
- [x] judge/hub 子幕真实打开；face 9 卡、voice A/B、wash 5 组真实点击完成；wash/voice 完成结果区已滚到可见后截图。
- [x] 移动端 390×844：11 幕 top/bottom、三卡横滑、拼板卡片流、图表、导航抽屉、页脚；无横向溢出。
- [x] static `?static=1` 4 张/主题；12 幕、5 canvas、无 nav。
- [x] 3D 实测（24 页层、书脊、perspective、hover/active/done、法槌 SVG、图钉、印章、证据卡）。
- [x] 交互实测（生成按钮 disabled/hover、纸卡 hover、导航 `???`、页脚盖章、cursor、focus、reduced、主题切换）。
- [x] console/pageerror 0（28 个场景加载 + 交互/移动/静态/法官会话；`capture-report`/`interactions`/`mobile`/`static`/`judge` 均为 0）。
- [x] 未改源码；未 build。
- [x] 截图文件存在性已逐项检查（核心 51 个文件 OK；总计 150 PNG/4 JPG）。

## 14. FILES（仅报告/脚本）

- 报告：`docs/QA-V2-VISUAL.md`
- 脚本目录：`<repo-root>/../_work/qa-v2/visual/`（本地，未提交）
  - `probe.mjs`、`probe2.mjs`
  - `capture-themes.mjs`
  - `audit-static.mjs`、`contrast2.mjs`
  - `ix.mjs`
  - `mobile.mjs`
  - `static.mjs`
  - `fix.mjs`
  - `judge.mjs`
  - `misc2.mjs`
  - `final-checks.mjs`
  - `charts.mjs`、`charts2.mjs`、`charts3.mjs`
  - `sheet.mjs`
- 原始 JSON/截图：见 §1；不写入项目源码。

## 15. RISKS

- **P1-1 拼板报纸亮白**：如果产品认为“新闻纸白”是有意为之，可降级为 WARN；但它同时违反“旧纸不刺眼亮白/暗房卡片 palette 一致”，建议至少加暗房旧纸滤镜。
- **P1-2 火漆**：当前空章压在姓名上，既遮挡文字又显得未完成；若空章是刻意装饰，也必须移到角上并确保不压字。
- **P1-3 对比度**：修复 `--alert` 会影响所有酒红标签/已钉状态；建议用独立 `--alert-text`，避免改变大面积强调色。
- **P1-4 图表圆角**：改 `.chase` 圆角可能裁到角上的图钉/标签，建议 `overflow: clip` 并检查 4 个角的 tick。
- **WARN 结案浅纸**：若保留“亮纸结案”作为叙事，需产品确认；否则按 P1 处理。
- 对比度采样对渐变/图片背景不是像素级；结案纸已人工复核，拼板报纸上的黑字对比度天然更高，不是问题。
- 截图数量多（150 PNG），建议复验时只重跑 `capture-themes.mjs`、`ix.mjs`、`mobile.mjs`、`static.mjs` 四支。

**任务状态：DONE（必测覆盖完成；验收结论 FAIL）**

## 16. 复验（修复后 · 2026-11-27 18:07–18:15）

> 新 dist：`2026-11-27 18:06:51`；源码最新 mtime `17:59:43`；4175 已服务新构建。  
> 复验方式：只验不修；重拍/重测 8 个复验点，截图前缀 `reverify-`，原始数据 `reverify.json`。复验新增 25 张 PNG（目录现 177 PNG）。

### 16.1 复验结论

**PASS（可见层）/ 1 项严格指标残余**：8 个复验点中 7 个完全通过；`static` 拼板内部 `scrollWidth-clientWidth` 仍为 **3px**，来源是旋转印章 `.eb-stamp` 右溢 1.8px，文档 `docX=0`、无页面横向滚动、视觉不可见。若验收要求该内部指标必须归零，则此项记 **P3 FAIL**，其余 PASS。

| # | 复验项 | 结果 | 关键实测 / 截图 |
|---|---|---|---|
| 1 | 拼板卡暗/亮纸色 | **PASS** | 暗房卡 `rgb(216,204,180)→rgb(196,183,157)`；档案纸 `rgb(226,211,176)→rgb(204,185,145)`；冷白像素 0.16%/0.14%，旧 `#f4f5f1/#e3e8e2` 不再出现在 computed。`reverify-board-dark/light.png`、`reverify-static-board-dark/light.png` |
| 2 | 爽感火漆不压姓名 | **PASS** | `position:absolute`、`top:16px/right:16px`；wax 1115–1170 × 329–385，姓名 297–556 × 352–388；`overlapsName=false`、`inCorner=true`。`reverify-pleasure-dark/light.png` |
| 3 | 小字对比度 | **PASS** | 详见 16.2；已钉按钮/hero stamp/capacity eyebrow/record tag/vulgar grid title 均 ≥4.5。`reverify-hero-stamp-*`、`reverify-capacity-eyebrow-*`、`reverify-footer-*`、`reverify-record-tag-light.png` |
| 4 | `.chase` 圆角与滑块/标签 | **PASS** | `border-radius:18px`、`overflow:hidden`；9/9 事件可见；`.chase` 内部裁剪检查 `clippedCount=0`；max-scroll 时 range/play/note 均在 footer 上方。`reverify-chase-*`、`zoom-chase-corner-*`、`reverify-boundary-max-dark.png` |
| 5 | 结案 `.rb-sheet` 不再近白 | **PASS** | 暗/亮 sheet 背景分别 `rgb(216,198,162)` / `rgb(224,208,172)`，来自 `--book-page`；冷白像素 0.01%；无 `#fbf4e2`。`reverify-ending-dark/light.png` |
| 6 | Book3D 提示不压烫金框 | **PASS** | tap 604–629，frame 底 639，间距 10px；`overlapsFrame=false`、`withinCover=true`；`bottom:8.2%`。`reverify-book-dark/light.png` |
| 7 | 移动端左拉手 | **PASS（可视）** | 可见 tab 17px，正文左 37px，`visibleTabOverlapsText=false`；原“压字”已消失。`reverify-mobile-intake.png`；热区残余见 16.3 |
| 8 | static 拼板 3px | **PARTIAL/P3** | `docX=0` 无页面滚动；但 frame `scrollWidth-clientWidth=3`，唯一越界子元素为 `.eb-stamp`（right +1.8px，旋转印章装饰）。视觉不可见；若严格清零需 clip/偏移印章。 |

补充：拼板暗房仍有 9.38%（浅色 20.41%）的 `v>0.8` 暖纸亮面（旧稿 14.48%），但冷白像素仅 0.16%/0.14%；结案 sheet 的 `v>0.8` 为 37.42%/42.58% 暖纸亮面、冷白 0.01%。判定“冷白/近白已消除”，不是“完全没有浅色纸面”。

> 18:22 最小复测（§16.6）后，第 7/8 项残余关闭：static `.eb-frame` frameX=0（dark/light）、390 handle=35.2px、39/37–43 命中 P、tap 不开抽屉。

### 16.2 对比度实测（修复后）

| 元素 | 主题 | 实测底色 | 对比度 | 结果 |
|---|---|---|---:|---|
| 已钉上·继续 / 已钉上 | dark | paper `#1b1712` | **5.82** | PASS |
| 同上 | light | paper `#dcccaa` | **7.15** | PASS |
| `hero__stamp` | dark | paper `#1b1712` | **5.82** | PASS |
| `hero__stamp` | light | paper `#dcccaa` | **7.15** | PASS |
| `capacity .act-head__eyebrow` | dark | bg `#0d0b08` | **6.41** | PASS |
| 同上 | light | bg `#b9a888` | **4.86** | PASS |
| `.record__tag`（light） | light | 纸卡底采样 `rgb(208,192,160)` | **5.46** | PASS |
| `.vulgar-grid__title`（light） | light | 高亮格 `rgb(193,174,135)` | **4.98** | PASS |

> 初验曾报 `.record__tag` light = 4.2，是“页面底色近似”造成的低估；本次对实际纸卡底像素采样为 `rgb(208,192,160)`，5.46:1，判 PASS。  
> `--alert-text` 已落地（dark `#e2735f`，light `#701b12`），并覆盖已钉按钮/状态、hero stamp、capacity eyebrow 等；`--alert` 保留红底/图表色。

### 16.3 残余（P3，不阻塞）

1. **static 拼板 3px 内部溢出**：不是文档滚动（`docX=0`），唯一来源 `.eb-stamp` 旋转右溢 1.8px；当前视觉不可见。若严格执行 `scrollWidth==clientWidth`，建议 `.eb-frame { overflow-x: clip; }` 或 `.eb-stamp { right: calc(var(--space-4) + 2px); }`；clip 会裁掉约 2px 印章边。
2. **移动端透明热区**：可见 tab 17px 已不压字；但 `.scene-nav__handle` 外框仍宽 43px，`elementFromPoint(39,395)` 命中的是 handle，正文左 37–43px 这条 6px 带点击会开抽屉。若把“不压正文”也纳入点击层，需要把外层按钮限制在 17px 或给移动端内容加左安全区。
3. **爽感火漆仍是空装饰章**（无文字）；位置已正确，若产品要求章面文字可补 `text`，不属于本轮阻塞。
4. **边界图表在中间滚动位置** footer 会临时盖住最底部 range/说明；滚到本幕末尾（max scroll）后 controls 完全露出，属固定 footer 的常规行为，不是 `.chase` 裁剪。

### 16.4 复验截图

- 拼板：`reverify-board-dark.png`、`reverify-board-light.png`、`reverify-board-closeup-{dark,light}.png`、`reverify-static-board-{dark,light}.png`
- 火漆：`reverify-pleasure-dark.png`、`reverify-pleasure-light.png`
- 对比度：`reverify-footer-{dark,light}.png`、`reverify-hero-stamp-{dark,light}.png`、`reverify-capacity-eyebrow-{dark,light}.png`、`reverify-record-tag-light.png`
- 图表：`reverify-chase-{dark,light}.png`、`zoom-chase-corner-{dark,light}.png`、`reverify-boundary-{dark,light}.png`、`reverify-boundary-max-dark.png`
- 结案：`reverify-ending-{dark,light}.png`
- 手册：`reverify-book-{dark,light}.png`
- 移动端：`reverify-mobile-intake.png`
- 数据：`reverify.json`（另有 `static-overflow-probe` / `boundary-control-probe` 探针输出，结论见 16.1）

### 16.5 复验自检

- [x] 使用新 dist（18:06:51）与 4175 新构建；未 build、未改源码。
- [x] 8 个复验点全部重拍/重测；`reverify.json` 中 console/pageerror 全为空。
- [x] 板卡/火漆/图表/结案/手册/移动端均有暗/亮两套关键截图（移动端为 390×844）。
- [x] static 3px 与移动端热区残余已在 16.3 明示，不埋在 PASS 里。
- [x] 初验 `record__tag` 的 4.2 误报已更正为实际 5.46，避免把“已通过项”错记为失败。

**复验任务状态：DONE；复验结论：PASS（§16.6 两处 P3 均已关闭）。**

### 16.6 P3 复测（2026-11-27 18:22，新 dist 18:21:09）

> P3 复测：static `.eb-frame` 的 `scrollWidth-clientWidth=0`（dark/light 均为 0，`docX=0`，印章 right 18px / 右缘在框内 -4.5px）；390px 下 handle 宽 35.2px，`elementFromPoint(39,395)=P`，37–43 均不命中 handle，tap 后 `panelAfter=false` → **两处 P3 均 PASS**（`p3-mobile-retest.png`、`p3-retest.mjs`）。
