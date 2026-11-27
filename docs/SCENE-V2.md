# 幕式舞台改造规范（V2）

> 目标：从长滚动改为“主幕全屏 + 幕内可滚动 + 交互推进”。访问者不能跨幕自由滚动；未解锁幕不渲染、导航显示 `???`。主会话只定规范/派单/验收，不再做 diff 校验；diff/copy 由 QA 子会话负责。

## 1. 核心决策（已确认）

- 主幕全屏；单幕内部允许纵向滚动；**禁止跨幕滚动**。
- 左侧导航收起为细轨+圆点+当前幕标签；鼠标靠近左缘展开；未解锁标签显示 `???`，已解锁显示真名；只能进入已访问幕。
- 三卡（换脸/声音/洗稿）不再锁顺序，全部自由点击。
- 换脸/声音完成：显示总结 + “返回三选一”按钮，不自动返回。
- 洗稿完成：显示总结 + “前往低俗化”按钮，不自动跳转。
- 所有“完成”都由访问者点击按钮推进；禁止 1.2s/300ms 自动 close。
- 计时器从访问者进入/刷新页面开始计时（不是进入产能幕才开始），保留整数显示。
- 暗房偏琥珀；档案纸偏旧纸但不要刺眼亮黄，保留纹理；旧 `<60%` 色相指标改为记录项，不再硬性阻断。
- 大幅圆角；恢复按钮 hover 横线纹理；法官手册/法槌/图钉/印章/证据卡做真实立体层次；增加 hover/光标/盖章/翻页细节。

## 2. 主幕清单

| id | 导航标签 | 组件 | 证据组 | 下一幕 | 页脚 |
|---|---|---|---|---|---|
| `hero` | 卷宗 | HeroSection | — | intake | 进入案件导览 |
| `intake` | 接案 | IntakeChapter（内嵌 JudgeScene overlay） | — | 由法庭完成推进到 homogeneous | 无；用内容内“穿上法袍”进入法庭 |
| `homogeneous` | 01 侵权 | HomogeneousChapter（三卡 overlay） | — | face/voice/wash；wash 后去 vulgar | 无；三卡自由选择 |
| `vulgar` | 02 低俗 | VulgarChapter | infringement | pleasure | 贴侵权证据 → 爽感 |
| `pleasure` | 03 爽感 | PleasureChapter | pleasure | creator | 贴爽感证据 → 创作者 |
| `creator` | 04 创作者 | CreatorAct | creator | capacity | 贴创作者证据 → 产能 |
| `capacity` | 04 产能 | CapacityAct | capacity | quality | 贴产能证据 → 高质量 |
| `quality` | 05 高质量 | QualityChapter | — | boundary | 继续到结案陈词 |
| `boundary` | 06 边界 | BoundaryChapter | boundary | board | 贴边界证据 → 拼板 |
| `board` | 拼板 | EvidenceBoard | — | ending | 查看结案陈词 |
| `ending` | 结案 | EndingSection | — | sources | 查看证据清单 |
| `sources` | 证据清单 | SourcesSection | — | hero（回到卷宗） | 回到卷宗 |

- JudgeScene 是 intake 内的全屏沉浸子幕，不占独立导航项；在它完成时：
  1. `pinGroup('intake')`；
  2. `completeAndGo('homogeneous')`；
  3. 不自动关闭后再跳，必须由“收槌/进入侵权温床”按钮触发。
- face/voice/wash 是 homogeneous 内的全屏子幕，不占导航项；三卡全部可点。
- 导航展开时，未访问幕显示 `???`；已访问显示真名；当前幕红点+标签。
- 导航收起时只显示圆点与当前幕圆角标签；不显示全部真名。
- 移动端：左缘小拉手/圆形按钮打开抽屉；抽屉内同样 `???`；关闭后回到舞台；无 hover。

## 3. 状态与持久化

`src/stores/scene.js`（新）：
```js
state = {
  version: 1,
  current: 'hero',
  visited: ['hero'],
  cards: { face: false, voice: false, wash: false }, // 只作展示，不再解锁
}
```
- localStorage key `drama-scene-v1`；兼容旧 `drama-progress-v1` 的 pinned/cards（可迁移 pinned；visited 从 hero 开始）。
- `goTo(id)`：仅允许 visited；用于导航回看。
- `completeAndGo(nextId)`：标记 next 为 visited，current=next；用于页脚/法庭/洗稿推进。
- `visit(id)`：给 overlay/子幕使用，不改变主 current（或按需）。
- `isVisited(id)` / `isLocked(id)`。
- `?reset=1` 清空 scene + progress，回到 hero。
- 刷新：保留 visited/current；boot 进入后回到 current（若 current 不存在则 hero）。
- 初始只有 hero visited；intake 未访问，导航显示 `???`。hero 页脚进入 intake 后 intake 才显示真名。
- 证据 `pinned` 仍用 `src/stores/progress.js`；页脚 `pinGroup` 后再 `completeAndGo`。
- `cards` 完成状态保留，只用于三卡“已查阅”章；不锁。

## 4. 舞台壳

### App.vue
```vue
<BootCover />
<SceneNavRail v-if="!booting" />
<SceneStage v-if="!booting" />
<CursorLayer />
```
- boot 期间隐藏 nav/stage；boot 完成后进入 hero 或保存的 current。
- 不再挂载 AppNav / ReadingProgress / BackToTop / 旧长滚动章节列表。
- html/body `overflow:hidden`；`#app` 100dvh；`SceneStage` 负责内部滚动。

### SceneStage
- 固定 100dvh；只渲染当前主幕组件；`<Transition>` + GSAP 0.5–0.7s 纸页/卷宗转场。
- 内部 `.scene-scroll`：`height:100dvh; overflow-y:auto; overscroll-behavior:contain;` 顶部/底部留 nav/footer 安全区。
- 切换时 `scrollTop=0`；禁止滚轮穿透到 body。
- 当前幕组件外层加 `data-scene-mode="1"`；`useActReveal` 在 scene mode 下直接 return（不创建 ScrollTrigger）；内容默认可见。
- 入口时间线：header + 首屏内容 GSAP stagger；reduced/static 直接显示。
- `SceneFooter` 固定在舞台底部；内容 padding-bottom 预留；footer 只在配置需要时显示。
- 切换完成 `ScrollTrigger.refresh()`? 场景模式不再有 ScrollTrigger；可省略，但保留兼容清理。

### SceneFooter
- props: `pinGroup`（可空）、`next`、`label`（默认“把本章证据贴上线索板”）、`continueLabel`（默认“继续下一幕”）。
- 点击：若 `pinGroup` 未钉 → `pinGroup` + 盖章动效；然后 `completeAndGo(next)`。
- 已钉：按钮显示“已钉上 · 继续 →”。
- 无 pinGroup：显示“继续下一幕/进入结案陈词”按钮。
- 固定底部“证据托盘”视觉：纸质/牛皮纸、圆角、图钉/印章、hover 横线纹理。
- 对 `intake`/`homogeneous` 不显示；hero 用自定义 footer “进入案件导览”。

### SceneNavRail
- 收起：宽约 1.5rem 的细轨 + 圆点；当前幕一个圆角标签（如“卷宗”），active 红点；其余空心/米色点；只显示当前标签。
- 展开：鼠标进入左缘 24px 热区，宽 13–15rem 面板滑出；显示全部幕标签；未访问 `???`；visited 真名；当前高亮；可点 visited。
- 锁定点击：轻微抖动 + tooltip `???`；不导航。
- 展开面板底部：ThemeToggle（nav 变体）+ 可选“静态阅读”提示。
- 移动端：左缘小拉手/圆钮；点击打开全屏抽屉；Esc/遮罩关闭；无 hover。
- 导航不推挤舞台内容；overlay 覆盖。
- 导航配色：暗房羊皮纸/琥珀；档案纸深棕/酒红；圆角 12–18px。

## 5. 内容适配

- 各章节保留原有正文/数据/引文/结论，不改字；只改布局/交互/页脚。
- 旧 `.pinbar` / `.next-lead` / `.pleasure-next` / `.vulgar-next` / `.cta` 等在 scene mode 下隐藏；由 SceneFooter 统一推进。
- 各章节 section head 保留；场景内滚动。
- `IntakeChapter`：保留两条记录、1-1 三帧、案件细节、裁判要点；内容末尾的“穿上法袍”打开 JudgeScene overlay；隐藏原 CTA/PinBar。
- `JudgeScene`：保留全屏庭审六幕；完成时 `pinGroup('intake')` + `completeAndGo('homogeneous')`；不再自动 close。
- `HomogeneousChapter`：三卡全部 `is-available`，去掉 locked；点击打开 overlay；三卡章节内容保留。
- `InfringementOverlay`：去掉自动 close；face/voice 完成显示“总结 + 返回三选一”；wash 完成显示“总结 + 前往低俗化”；关闭按钮仍可提前退出（不标记完成）。
- `VulgarChapter`：保留 redline fold、8 条、议论、calligraphy；末尾不显示旧 pinbar；由 footer 钉 infringement → pleasure。
- `PleasureChapter`：2-1/2-2 图表；footer 钉 pleasure → creator。
- `CreatorAct`/`CapacityAct`：作为独立主幕；footer 分别钉 creator/capacity。
- `QualityChapter`：只有标题；footer “继续到结案陈词”。
- `BoundaryChapter`：CHASE + 5-2；footer 钉 boundary → board。
- `EvidenceBoard`：6/6 展示；footer → ending；无 pin。
- `EndingSection`：结案/归档；footer → sources。
- `SourcesSection`：来源；footer → hero。
- `HeroSection`：保留封面文案；去掉 pin/scroll hint；footer “进入案件导览”。
- `BootCover`：进入后按保存 current 或 hero；主题切换不变。

## 6. 静态/减弱模式

- `?static=1` / `prefers-reduced-motion`：不做场景转场 GSAP；`StaticReader` 以文档流渲染全部主幕（hero→sources），无导航锁、无 footer 推挤；保留旧静态阅读体验。
- 单幕内所有内容可见；图表 animation:false；CHASE 100%；拼板 6/6。
- scene mode 下 `useActReveal` no-op；StaticReader 也 no-op，靠 CSS 可见。

## 7. 验收（QA 负责 diff/copy）

- 主幕一次只出现一个；body 不滚；跨幕滚轮不切换；内部滚动只在当前幕。
- 初始导航除“卷宗”外 `???`；推进后逐幕显示真名；未访问不可点。
- 三卡全部可点，无锁/灰；face/voice 完成停留总结，按钮回三选一；wash 完成停留总结，按钮去低俗化；无自动 close。
- 所有页脚按钮先钉证据再切幕；证据板最终 6/6；导航拼板/结案/来源按 visited 显示。
- 刷新保留 current/visited；`?reset=1` 回 hero；计时从刷新起算。
- 暗房琥珀+毛毡；档案纸旧纸+纹理；圆角覆盖；生成按钮 hover 横线；手册/法槌/图钉/印章/卡片立体。
- 390×844 无横向溢出；导航抽屉/页脚/内部滚动可用；reduced/static 完整。
- 文案/数据/引文/结论/URL 未改；只允许 BRIEF §6 的 diff。QA 出 diff 报告，主会话不再手工 diff。
