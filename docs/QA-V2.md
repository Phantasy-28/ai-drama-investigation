# QA-V2 验收清单（幕式舞台）

> 主会话不再手工 diff。QA-LOGIC 负责流程/文案/diff；QA-VISUAL 负责圆角/3D/主题/移动端/交互。两路并行，报告为主；修复由主会话统一派单。

## 1. 构建与运行

- `npm run build` 0 error；仅允许既有 echarts chunk warning。
- `npm run preview -- --port 4175 --strictPort`，URL `/ai-drama-investigation/`。
- console error 0；图片 200、音频 206。
- base64 图片命中 0。

## 2. 场景流（QA-LOGIC）

1. 首次进入：开屏 → hero；导航折叠细轨，只有“卷宗”真名，其余 `???`。
2. hero 页脚“进入案件导览” → intake；导航“接案”显真名；body 不滚；intake 内部可滚。
3. intake 末尾“穿上法袍” → 全屏法庭；完成/收槌最后按钮必须 `pinAndGo('intake','homogeneous')`；进入 01 侵权；intake 证据已钉。
4. 01 侵权三卡：**全部可点、无灰锁、无 aria-disabled**；点任一进入子幕。
5. 换脸：9 卡完成 → 停留总结 → 点“返回三选一” → 回 hub；不自动跳。
6. 声音：选 A/B → 停留总结（必须可读完）→ 点“返回三选一” → 回 hub；不自动跳。
7. 洗稿：5 组完成 → 停留法院结论/得分 → 点“前往低俗化” → vulgar；不自动跳。
8. 02 低俗化页脚“把侵权证据贴上线索板” → pin infringement → pleasure。
9. 03 爽感页脚 → pin pleasure → creator。
10. 04 创作者页脚 → pin creator → capacity。
11. 04 产能页脚 → pin capacity → quality；05 质量只有标题+页脚 → boundary。
12. 06 边界页脚 → pin boundary → board；拼板 6/6、红丝线/印章；页脚 → ending。
13. ending 页脚 → sources；sources 页脚“回到卷宗” → hero。
14. 导航回看：visited 可点；未 visited `???` 且不可进；刷新保留 current/visited；`?reset=1` 回 hero。
15. 任意时刻 body 不可滚；只有当前幕 `.scene-scroll` 可滚；跨幕滚轮不切幕。
16. 静态 `?static=1` / reduced：12 幕文档流、无 nav/footer 卡死、拼板 6/6、图表最终态。
17. 计时器：从页面进入/刷新开始（不是 capacity 进入）；时钟/整数计数随时间增长；无双 interval；刷新归零。
18. 所有“完成”必须点击按钮；不得 1.2s/300ms 自动 close/自动回。
19. 锁定内容不得出现在当前 DOM/屏幕（旧长滚动残留、封存章节、下一幕内容）。
20. 文案/diff：对照 `docs/COPY-DIFF.md` 与源切片；确认没有新增正文/解读；三卡自由不引入新文案；只允许功能标签。输出 diff 报告（主会话不手工做）。

## 3. 视觉（QA-VISUAL）

### 暗房
- 近黑 + 琥珀 + 酒红 + 深棕毛毡/红线；不是青绿主调；CRT/卡片/图表 palette 一致。
- 封面/hero/法庭/hub/拼板/结尾截图；无遗留青绿大面积。

### 档案纸
- 中等旧纸/软木棕黄（#b9a888 / #dcccaa 类），不是刺眼亮米白；纹理/纤维/斜纹可见；正文对比度 ≥4.5。
- 两主题所有幕截图；导航/页脚/按钮/图表/拼板/印章同步。

### 圆角
- 页面无 2–4px 直角大块；卡片/面板/按钮/表格/导航/页脚/CRT/图片均明显圆润；不是全 pill。
- 统计至少 10 个主要容器 `border-radius >= 12px`。

### 3D
- 法官手册：书脊/封面/多层页块/底页/投影/烫金框；hover 倾斜；点击下压/翻开；reduced 静态。
- 法槌：金属槌头/木柄/高光/接触阴影，不是平涂。
- 图钉/火漆/印章/证据卡：高光/厚度/投影/钉痕；拼板/结尾实际使用。
- 其他 SVG 图标是否仍扁平；列出需要改的。

### 交互
- 生成按钮 hover 横线纹理恢复；disabled 无纹理。
- 纸卡 hover 抬升/回正；按钮 hover 抬升；链接 underline 生长；focus ring；自定义光标在可交互元素放大/变琥珀；触屏/reduced 关闭。
- 导航 hover 展开/收起、`???`/抖动、当前红点。
- 场景转场纸页/印章感；页脚盖章/飞卡；无闪屏/卡死。

### 响应式
- 1440×900、390×844：无横向溢出；每幕内容可滚；footer 不挡内容；导航抽屉/关闭；拼板卡片流；图表不裁切。
- 移动端三卡横滑仍可用。

## 4. 输出

- QA-LOGIC：`docs/QA-V2-LOGIC.md`，PASS/FAIL；逐项结果；copy/diff 报告；未解决项。
- QA-VISUAL：`docs/QA-V2-VISUAL.md`，PASS/FAIL；截图路径；色相/对比度表；圆角/3D/交互 list；未解决项。
- 不修改源码（本轮只验收）；如发现必须修的，写“建议修复 + 文件 + 症状”，由主会话派单。
