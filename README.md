# AI 短剧狂飙 · 调查卷宗（幕式 V2）

Vue 3 + Vite + GSAP 的数据新闻交互 demo。V2 从长滚动改为**幕式舞台**：一次只呈现一幕，幕内可滚动，通过证据/线索按钮推进；左侧细轨导航悬停展开，未解锁幕显示 `???`。

## 技术栈

- Vue 3（`<script setup>`）+ Vite 7
- GSAP 3（场景转场、入场时间线；V2 不再使用长滚动 pin）
- ECharts 5.5.1（`echarts/core` 按需注册，CanvasRenderer）
- 无 Vue Router / Pinia；`reactive` 单例 + `localStorage`
- CSS 变量双主题、CSS 3D 手册/图钉/火印、自定义光标、静态阅读降级

## 命令

```bash
npm install
npm run dev       # 本地开发：http://localhost:5173/
npm run build     # 生产构建
npm run preview   # 预览：http://localhost:4173/ai-drama-investigation/
```

构建 base 为 `/ai-drama-investigation/`，开发服务器为 `/`。

## 幕式结构

```
开屏 → 卷宗(hero) → 接案(intake) → 法庭(全屏子幕)
→ 01 侵权(三卡) → 换脸 / 声音 / 洗稿(全屏子幕)
→ 02 低俗 → 03 爽感 → 04 创作者 → 04 产能
→ 05 高质量(仅标题) → 06 边界 → 拼板 → 结案 → 证据清单
```

- 主幕 `scene` 清单在 `src/data/scenes.js`，组件映射在 `src/scenes/registry.js`。
- 场景状态在 `src/stores/scene.js`（纯内存；刷新重置），证据钉在 `src/stores/progress.js`（纯内存）。
- 舞台壳：`src/components/scene/SceneStage.vue`、`SceneNavRail.vue`、`SceneFooter.vue`、`StaticReader.vue`。
- 三卡全部自由点击；换脸/声音完成停留总结，点“返回三选一”回 hub；洗稿完成点“前往低俗化”进入 02。
- 所有推进都由访问者点击页脚/完成按钮触发，不自动跳转。
- 计时器从进入/刷新页面开始（`useSessionClock`），产能幕显示整数计数。

## 演示参数

- `?reset=1`：清空场景/贴证/三卡进度，回到卷宗。
- `?static=1`：静态阅读（12 幕文档流，无导航锁/无页脚推进）。
- `?motion=reduced` / `?motion=full`：强制减弱/完整动效。
- `#scene-<id>`：本次会话内的场景深链；**刷新/重新打开会回到 hero**，不会恢复上次进度。

## 目录

```text
src/
├─ App.vue                    # Boot + SceneNavRail + SceneStage + CursorLayer
├─ scenes/registry.js         # 场景 -> 章节组件映射
├─ data/scenes.js             # 12 幕配置（pinGroup / next / footer）
├─ stores/scene.js            # 场景/visited/hash/persist
├─ stores/progress.js         # 证据钉 + 三卡完成（自由顺序）
├─ components/scene/          # 舞台、导航、页脚、静态阅读
├─ components/design/         # Book3D / Pin3D / Stamp3D / PaperCard / CursorLayer
├─ components/chapters/       # 各幕内容
├─ components/cover/          # 开屏/封面
├─ components/board/          # 拼板
├─ components/ending/         # 结案/来源
├─ styles/                    # tokens/base/layout/motion/3d/interactions/scene
├─ assets/                    # AVIF/WebP、MP3、SVG 纹理/图标
└─ docs/                      # BRIEF/SCENE-V2/DESIGN-V2/QA-V2 等
```

## 主题与素材

- 默认 `深 · 暗房`；`浅 · 档案纸` 为低饱和旧纸棕黄，保留纸纹/纤维。
- **每次打开/刷新都从初始未解锁状态开始**：hero、仅“卷宗”、证据/三卡清空、主题回默认暗房；不写 localStorage。
- 主题切换只在本会话内生效；刷新回 `深 · 暗房`。
- 图片 23 张语义素材去重为 22 组 AVIF+WebP；音频 2 条 MP3；构建产物不含 base64 图片。
- 法官手册为 CSS 3D 书；法槌为金属/木质渐变 SVG；图钉/火漆/证据卡有厚度/高光。

## 部署

推送到 `main` 后，GitHub Actions 构建并发布 GitHub Pages：

- 仓库：<https://github.com/Phantasy-28/ai-drama-investigation>
- 站点：<https://phantasy-28.github.io/ai-drama-investigation/>

Pages Source 已设为 GitHub Actions。
