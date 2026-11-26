# 源码切片与素材角色表（只读参考）

## 原始文件

- `C:\Users\Phantasy\OneDrive\桌面\AI短剧狂飙-3.0优化版.html`（12.4 MB，UTF-8 无 BOM）
- 去 base64 副本：`D:\orca_workspace\AI 短剧狂飙\_analysis\source-stripped.html`（1.3 MB）

**不要整份读原始 12 MB 文件**；用下面的切片和 grep。

## 章节 HTML 切片（已去 base64）

目录：`D:\orca_workspace\AI 短剧狂飙\_analysis\html\`

| 文件 | 内容 | 用途 |
|---|---|---|
| `_boot.html` | 开屏、主题切换、CRT 生成器、热搜洪水 | COVER |
| `_hero.html` | 封面标题/案由/立场 | COVER |
| `_nav.html` | 原侧边导航 | FOUNDATION 参考 |
| `intake.html` | 案件导览、两条举报记录、法袍/立案 | INTAKE |
| `homogeneous.html` | 原 ch2：三帧分镜（ev21）、九宫格（ev22）、盲测（ev23）、洗稿（ev24）、买脸/声音/创意议论 | HUB-FACE / INTAKE |
| `pleasure-vulgar.html` | 原 ch3：张阿姨、2-1/2-2 图表、redline-fold 八条、低俗化议论、calligraphy | VULGAR-PLEASURE |
| `creator.html` | 原 ch4：李楠、工资条、jobs 图 | SPRING |
| `capacity.html` | 原 ch1：LIVE 计数器、4-1~4-4、waffle、指标表、市场图 | SPRING |
| `boundary.html` | 原 ch5：规则时间线、5-2 三卡 | BOUNDARY |
| `board.html` | 拼板（6 组、9 卡、红丝线 SVG） | BOARD-ENDING |
| `_ending.html` | 结案陈词、归档封存 | BOARD-ENDING |
| `_sources.html` | 证据清单全部来源链接 | BOARD-ENDING |

## 脚本/样式

- 交互脚本：`_analysis/js/script-2.js`（约 2064 行，含中文注释）
- ECharts 库：`_analysis/js/script-1.js`（不要迁移整包；用 npm echarts 按需引入）
- 原 CSS：`_analysis/css.css`（约 122 KB；只作样式参考，不要整份复制）

关键行号（script-2.js）：
- 生成器/热搜：1–330
- 线索板 CLUES：315–330
- 贴证据/门闩：387–480
- 三帧分镜：1243–1283（`SB_CAPS` 1246–1250）
- 九宫格 OF：1174–1242
- 盲测：530–588
- 洗稿 5 组：1452–1500
- 图表 option：946–1173
- 规则时间线：653–855
- 产能计数器：609–628
- 阅读进度/导航：1285–1450
- 结尾/归档：1500–2064

## 动态数据顺序（与 base64 出现顺序一致）

解码后的原文件：`_analysis/assets-raw/asset-01.jpg` … `asset-25.jpg/mp3`。

| # | 文件 | 角色 | 说明 |
|---|---|---|---|
| 01 | jpg | `storyboard-01` | 三帧分镜 ① 原创发布；alt“分镜一：社交平台原创发布” |
| 02 | jpg | `storyboard-02` | ② 被盗用；alt“分镜二：被合成为剧中反派” |
| 03 | jpg | `storyboard-03` | ③ 舆论反噬；alt“分镜三：评论区反噬” |
| 04 | jpg | `face-styled` | 九宫格主图“上妆”态（ofStyled） |
| 05 | jpg | `face-plain` | 九宫格主图“素颜”态（ofPlain） |
| 06 | mp3 | `voice-a` | 盲测 A 轨（演员原声） |
| 07 | mp3 | `voice-b` | 盲测 B 轨（AI 克隆） |
| 08 | png | `clue-ev21` | 线索板“证物 1-1 · 被偷走的脸”（三帧分镜海报） |
| 09 | png | `clue-ev22` | 线索板“证物 1-2 · 同一张脸九个剧本” |
| 10 | png | `clue-ev23` | 线索板“证物 1-3 · 被克隆的声音” |
| 11 | png | `clue-ev24` | 线索板“证物 1-4 · 被打劫的创意” |
| 12 | jpg | `clue-evidenceF` | 人证 No.01 张阿姨 |
| 13 | jpg | `clue-evidenceG` | 人证 No.02 李楠 |
| 14 | png | `clue-ev11` | 证物 4-1 · 狂飙的产能 |
| 15 | png | `clue-ev5` | 证物 5-1 · 规则一直在追赶 |
| 16 | jpg | `look-01` | 九宫格卡 1《桃花簪》（与 04 字节相同，可去重） |
| 17 | jpg | `look-02` | 《霸总隐婚》 |
| 18 | jpg | `look-03` | 《战神归来》 |
| 19 | jpg | `look-04` | 《豪门虐恋》 |
| 20 | jpg | `look-05` | 《复仇千金》 |
| 21 | jpg | `look-06` | 《弃妇翻身》 |
| 22 | jpg | `look-07` | 《萌宝驾到》 |
| 23 | jpg | `look-08` | 《穿书指南》 |
| 24 | jpg | `look-09` | 《契约新娘》 |
| 25 | jpg | `face-card-plain` | 九宫格每张卡的素颜底图（cf-plain） |

- 九宫格主图：`face-styled` / `face-plain`。
- 九宫格 9 张卡：`look-01…09` + 每张卡的 `face-card-plain`。
- 线索板 6 组：intake（纯文字卡）、infringement（08–11 四张）、pleasure（12）、creator（13）、capacity（14）、boundary（15）。
- 三帧分镜：01–03，字幕在 `SB_CAPS`。
- 音频：06/07，原时长 00:07，保留 MP3。

## 原始内联 SVG / 纹理

- 4 个 `<svg>` 图标/装饰：在 `source-stripped.html` 中搜索 `<svg`。
- 3 个 `data:image/svg+xml` 噪点/纸纹：在 CSS/HTML 中搜索 `feTurbulence`。
- 这些不是位图，可抽成 `src/assets/textures/*.svg` 或 Vue 图标组件；不得在 CSS 里留大段 base64。

## 文案来源

- 以 `_analysis/html/*.html` 的可见文本为准。
- 动态数据以 `script-2.js` 的数组/对象为准。
- 来源链接以 `_sources.html` 为准，不得改 URL、机构名、标题。
- 允许的改动只有 `docs/BRIEF.md` 第 6 节列出的项目；精确 diff 由 CONTENT 写入 `docs/COPY-DIFF.md`。
