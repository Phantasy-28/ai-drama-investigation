# 资源清单 · ASSET-MANIFEST

> owner：ASSETS ｜ 生成日期：2026-11-27 ｜ 工具：sharp 0.35.5（外部目录 `_work/assets-tools`，未写入项目依赖）
>
> 源文件：`C:\Users\Phantasy\OneDrive\桌面\AI短剧狂飙-3.0优化版.html`（12.4 MB，单文件 base64）
> 解码原件：`_analysis/assets-raw/asset-01..25` ｜ 去 base64 副本：`_analysis/source-stripped.html`、`_analysis/css.css`

## 1. 概览

| 项 | 数量 | 说明 |
|---|---|---|
| 原始素材 | 25 个 | 23 张图（17 JPEG + 6 PNG）+ 2 条 MP3；04 与 16 字节完全相同 |
| 图片输出 | 22 组 / 44 个文件 | 每组 `.avif` + `.webp`；`look-01` 复用 `face-styled`，不重复落盘 |
| 音频输出 | 2 个 | `voice-a.mp3`、`voice-b.mp3`，字节复制，未转码 |
| SVG 文件 | 4 个 | 图标 1（法槌）+ 纹理 3（纸面噪点 / 软木 ×2）；另有 3 个内联 `<svg>` 为空容器，未导出（见 §4） |
| 图片体积 | 2636.6 KB（双格式合计） | AVIF 980.9 KB（唯一原图的 12.5%）+ WebP 1655.8 KB（21.1%）；唯一原图 7866.1 KB |
| 音频体积 | 212.9 KB | 原样复制 |
| src/assets 合计 | 2861.2 KB | 51 个文件（44 图 + 2 音频 + 4 SVG + media.js 9.5 KB） |

转码参数：等比缩放、不裁剪、不放大、`sharp().rotate()` 自动定向后剥离元数据；AVIF `effort 6`、WebP `effort 5`；storyboard / face 上限 1200px，look / clue / face-card-plain 上限 900px。线索图按缩略图档：AVIF q50 / WebP q78；其余 AVIF q58 / WebP q82。

## 2. 图片

| 用途 | 文件（images/） | 原文件 | 原尺寸 | 原大小 | AVIF | WebP | 输出尺寸 | 合计 | 压缩率 | 备注 |
|---|---|---|---|---|---|---|---|---|---|---|
| 三帧分镜 ① | storyboard-01 | asset-01.jpg | 960×540 | 33.2 KB | 16.4 KB | 22.1 KB | 960×540 | 38.5 KB | 115.8% | 原 960×540，未缩放 |
| 三帧分镜 ② | storyboard-02 | asset-02.jpg | 960×540 | 43.7 KB | 24.9 KB | 31.7 KB | 960×540 | 56.6 KB | 129.4% | 原 960×540，未缩放 |
| 三帧分镜 ③ | storyboard-03 | asset-03.jpg | 960×540 | 40.3 KB | 23.8 KB | 29.9 KB | 960×540 | 53.7 KB | 133.1% | 原 960×540，未缩放 |
| 九宫格主图·上妆 | face-styled | asset-04.jpg | 496×496 | 63.0 KB | 32.7 KB | 49.6 KB | 496×496 | 82.4 KB | 130.7% | 九宫格主图·上妆；look-01 复用此文件（原 04/16 字节相同） |
| 九宫格主图·素颜 | face-plain | asset-05.jpg | 640×868 | 181.9 KB | 87.0 KB | 159.6 KB | 640×868 | 246.6 KB | 135.6% | 九宫格主图·素颜（640×868） |
| 证物 1-1 | clue-ev21 | asset-08.png | 943×1685 | 694.5 KB | 69.8 KB | 114.8 KB | 900×1608 | 184.6 KB | 26.6% | 等比缩放 943×1685 → 900×1608 |
| 证物 1-2 | clue-ev22 | asset-09.png | 1024×1390 | 2895.6 KB | 117.6 KB | 258.0 KB | 900×1222 | 375.6 KB | 13.0% | 等比缩放 1024×1390 → 900×1222 |
| 证物 1-3 | clue-ev23 | asset-10.png | 1120×1238 | 676.7 KB | 35.6 KB | 59.1 KB | 900×995 | 94.6 KB | 14.0% | 等比缩放 1120×1238 → 900×995 |
| 证物 1-4 | clue-ev24 | asset-11.png | 1120×1360 | 741.8 KB | 43.7 KB | 64.3 KB | 900×1093 | 107.9 KB | 14.5% | 等比缩放 1120×1360 → 900×1093 |
| 人证 No.01 | clue-evidenceF | asset-12.jpg | 1269×952 | 211.2 KB | 35.7 KB | 56.2 KB | 900×675 | 91.9 KB | 43.5% | 等比缩放 1269×952 → 900×675 |
| 人证 No.02 | clue-evidenceG | asset-13.jpg | 1269×952 | 235.2 KB | 40.6 KB | 69.8 KB | 900×675 | 110.4 KB | 46.9% | 等比缩放 1269×952 → 900×675 |
| 证物 4-1 | clue-ev11 | asset-14.png | 881×1526 | 639.9 KB | 70.4 KB | 123.6 KB | 881×1526 | 194.0 KB | 30.3% | 原 881×1526，未缩放 |
| 证物 5-1 | clue-ev5 | asset-15.png | 1052×2120 | 847.9 KB | 85.0 KB | 138.4 KB | 900×1814 | 223.3 KB | 26.3% | 等比缩放 1052×2120 → 900×1814 |
| 九宫格卡 2 | look-02 | asset-17.jpg | 496×496 | 69.1 KB | 38.8 KB | 62.4 KB | 496×496 | 101.1 KB | 146.3% | 496×496，未缩放 |
| 九宫格卡 3 | look-03 | asset-18.jpg | 496×496 | 59.6 KB | 32.0 KB | 46.8 KB | 496×496 | 78.8 KB | 132.2% | 496×496，未缩放 |
| 九宫格卡 4 | look-04 | asset-19.jpg | 496×496 | 54.1 KB | 29.1 KB | 41.0 KB | 496×496 | 70.1 KB | 129.6% | 496×496，未缩放 |
| 九宫格卡 5 | look-05 | asset-20.jpg | 496×496 | 61.2 KB | 33.2 KB | 49.6 KB | 496×496 | 82.8 KB | 135.2% | 496×496，未缩放 |
| 九宫格卡 6 | look-06 | asset-21.jpg | 496×496 | 61.2 KB | 33.7 KB | 50.4 KB | 496×496 | 84.1 KB | 137.4% | 496×496，未缩放 |
| 九宫格卡 7 | look-07 | asset-22.jpg | 496×496 | 58.8 KB | 31.5 KB | 47.5 KB | 496×496 | 79.1 KB | 134.5% | 496×496，未缩放 |
| 九宫格卡 8 | look-08 | asset-23.jpg | 496×496 | 63.6 KB | 34.1 KB | 53.0 KB | 496×496 | 87.1 KB | 137.0% | 496×496，未缩放 |
| 九宫格卡 9 | look-09 | asset-24.jpg | 496×496 | 78.7 KB | 38.4 KB | 79.4 KB | 496×496 | 117.9 KB | 149.7% | 496×496，未缩放 |
| 九宫格卡底图 | face-card-plain | asset-25.jpg | 400×400 | 54.8 KB | 27.0 KB | 48.6 KB | 400×400 | 75.6 KB | 138.0% | 400×400，未缩放 |
| 九宫格卡 1 | （复用 face-styled） | asset-16.jpg | 496×496 | 63.0 KB | — | — | 496×496 | — | — | 与 asset-04 同 SHA-256，去重不落盘 |
| **合计** | 22 组 / 44 个文件 | — | — | **7866.1 KB** | **980.9 KB** | **1655.8 KB** | — | **2636.6 KB** | **33.5%** | 不含重复的 asset-16 |

> 压缩率 =（AVIF + WebP）/ 原图字节，表示“两种格式都落盘”时的总体积；单次访问只会下载其中一种，故实际传输量为 AVIF 合计 12.5% 或 WebP 合计 21.1%。原图已含 JPEG 有损压缩，小图（storyboard / look / face）转双格式后合计体积高于原 JPEG 属正常，实际分发按 `<picture>` 优先 AVIF。

## 3. 音频

| 文件（audio/） | 原文件 | 大小 | 时长 | 码率 / 采样率 | 处理 |
|---|---|---|---|---|---|
| voice-a.mp3 | asset-06.mp3 | 106.2 KB | 00:07（6.79 s） | 128 kbps / 44.1 kHz | 字节复制，未转码、未改响度 |
| voice-b.mp3 | asset-07.mp3 | 106.8 KB | 00:07（6.82 s） | 128 kbps / 44.1 kHz | 字节复制，未转码、未改响度 |

> 环境无 ffprobe / ffmpeg；时长与码率由 MP3 帧头解析（MPEG-1 Layer III，260 / 261 帧 × 1152 采样 ÷ 44100 Hz），与原 HTML 展示的 `00:07` 一致。`media.voice.*.duration = 7`、`durationLabel = '00:07'`。

## 4. SVG 图标

| 文件（icons/） | 来源 | 尺寸 | 大小 | 说明 |
|---|---|---|---|---|
| gavel.svg | source-stripped.html 内联 `<svg class="gavel-svg">`（_sources 宣判区） | 220×150 | 1.4 KB | 图元原样保留；补 `xmlns` / `width` / `height` 以作为独立文件加载 |

原 HTML 共 4 个内联 `<svg>`：1 个法槌（已导出）+ 3 个空容器（无静态图元，路径由 JS 运行时生成，未导出）：

| 原 id | 用途 | 处理 |
|---|---|---|
| `#chaseSvg` | 规则追赶图（900×375），由 script-2.js 动态生成 path | 不导出（空容器） |
| `#redStrings` | 线索板红丝线（1200×860），由 CLUES 坐标动态生成 | 不导出（空容器） |
| `#goStrings` | 每章证据板上板连线，由 JS 动态生成 | 不导出（空容器） |

## 5. SVG 纹理

| 文件（textures/） | 来源 | 尺寸 | 大小 | 说明 |
|---|---|---|---|---|
| grain.svg | css.css `body` 背景 `data:image/svg+xml` | 240×240 | 0.3 KB | 纸面噪点；feTurbulence baseFrequency 0.9 / 2 octaves，alpha 0.055 |
| cork.svg | css.css `.corkboard` 背景 `data:image/svg+xml` | 180×180 | 0.3 KB | 软木纹理；baseFrequency 0.7 / 4 octaves / seed 9 |
| go-board-cork.svg | css.css `.go-board` 背景 `data:image/svg+xml` | 180×180 | 0.3 KB | 与 cork.svg 图案完全相同，仅 filter id 为 `g`；保留两份以对应两个使用位置 |

> 原 HTML / CSS 中第 4 个 `data:image/svg+xml` 出现在 ECharts 库代码里（运行时 `toDataURL`），不是设计素材，未导出。扫描线（CRT scanline）在原 CSS 中用 `repeating-linear-gradient` 实现，无独立 SVG 资源；`media.textures` 因此只提供 `grain` / `cork` / `goBoardCork`。

## 6. 校验

### 6.1 原始素材 SHA-256（25 个）

| # | 文件 | 字节 | SHA-256 |
|---|---|---|---|
| 01 | asset-01.jpg | 34,018 | `2f239fd8ba0a83596e359447489f53bec03b570e445ad8effc68bf7ed26e8fdd` |
| 02 | asset-02.jpg | 44,777 | `e824cf4a95994fac74cd7b162ea9ebadc31aa55aa2f4e21d3267aadabcdc3a55` |
| 03 | asset-03.jpg | 41,318 | `f00b61d100c851ad0020aefd26258e781a69b7556d07fc6952f28df4096dd19d` |
| 04 | asset-04.jpg | 64,546 | `67bb53d63316e79f2f8d42e3fea61807ad644177f3ddcc1ef1db1708090c63b9` |
| 05 | asset-05.jpg | 186,270 | `4eaf855c3da9bb0944136805cff70d7a13fea3db057b5b3e3a11a1ec5ecc3351` |
| 06 | asset-06.mp3 | 108,712 | `2e82a7c408bb87052659efcc940538c1530644864878788d3cdd109d6e7c8a89` |
| 07 | asset-07.mp3 | 109,337 | `52f69a874795e60b08a6607b1b411431ed2fcf16111359060723ef1d5919db7c` |
| 08 | asset-08.png | 711,148 | `fd01f85a03055a6293b4292e6846a9950dd5a0144d085f93a7619e07c207ff6b` |
| 09 | asset-09.png | 2,965,080 | `0cd797081d11c8e34e1c39ee682cc694759820c926c6581ac8e230455025c252` |
| 10 | asset-10.png | 692,964 | `6ee106fcb93bdceda944999a4710d9cbe063f5a5827f874fcfc5e92ef9c6818f` |
| 11 | asset-11.png | 759,589 | `8b468f32bf85eef8151df18a11cd03eafd983e33c8f725bc6ebd183e3d64a606` |
| 12 | asset-12.jpg | 216,316 | `e1bb2d0022ab0cfbe2f6b55475b0438f9b7a48ea5501308069708168924f5899` |
| 13 | asset-13.jpg | 240,852 | `a643208394b7e2991404b3c988b6723d767c7732d1f98c26655ac0547191486b` |
| 14 | asset-14.png | 655,270 | `ba3d9874156d4f22f3f59387aa80d9348f33f5b0d3f85a2e989d54058c7fd9ed` |
| 15 | asset-15.png | 868,230 | `401af1c8833673c4cf2ac58ffed233a85aab7d9f9177d873263b905b3cd70453` |
| 16 | asset-16.jpg | 64,546 | `67bb53d63316e79f2f8d42e3fea61807ad644177f3ddcc1ef1db1708090c63b9` |
| 17 | asset-17.jpg | 70,797 | `61a71c68d2788458651488e88b347348b01fd69ffc4439349ffb4dc9a688489a` |
| 18 | asset-18.jpg | 60,993 | `687e68ab26a5382822cfcb5533d8bf3d9373ca9fb15c84b68624534e0a8f1104` |
| 19 | asset-19.jpg | 55,392 | `1fb5f3f80bbe661b9443f9cbd8b13cbc8624073bca7e7a3911878e520151b233` |
| 20 | asset-20.jpg | 62,718 | `50088832c76917e69d8ce5aeb9b1dcfdd43cabbe76aa878dd457171a1e8d9ac5` |
| 21 | asset-21.jpg | 62,671 | `6e5970b5fb6ce6aae85a3e2b08b8c1f53c77fd7b5d92f6bb88f4ce6d035e3091` |
| 22 | asset-22.jpg | 60,197 | `bb0f3c8a19d5cf8e5531f8f6e50a6f51fff65ec17d41f8b2b3c7c047ae8911cf` |
| 23 | asset-23.jpg | 65,083 | `ffa07d9e6d23e43e62382bffb5286b77bbf821a52e2c2ce3ea5cbf3d122fce47` |
| 24 | asset-24.jpg | 80,630 | `e2076b2179771c3da0840b70fc1ff78d45cb71de4171d44d6e1ec063566577bc` |
| 25 | asset-25.jpg | 56,074 | `da017332d4b07280cce518baeb337aee2d293f0cf94af1e33f6f8d8ac62ecec5` |

### 6.2 去重

- `asset-04.jpg` 与 `asset-16.jpg`：同为 64,546 B，SHA-256 `67bb53d6…0c63b9` 完全一致；只转换一次，`look-01` 复用 `face-styled.avif` / `face-styled.webp`。

### 6.3 自检结果

- 22 组图片 = 44 个文件，AVIF / WebP 一一对应，全部非 0 字节；每组宽高一致。
- `media.js` 共 50 条 `?url` import，逐条解析后目标文件全部存在（22 组图 ×2 + 2 音频 + 3 纹理 + 1 图标）。
- `src/assets/**` 内无 `data:image/(jpeg|png);base64`（已扫描 media.js 与全部 svg）。
- `look-01` 的 `avif` / `webp` 指向 `face-styled`，未生成重复文件。
- 音频未转码：两条 MP3 的 SHA-256 与原始 asset-06 / 07 完全一致。

## 7. 与文档数字的差异

- BRIEF / TASKS 写「20 张图」，实际原始素材为 **23 张图**（25 项 − 2 条音频），其中 04/16 重复，故落盘 **22 组**；`media.js` 提供 **23 个语义条目**（`look-01` 为别名）。本清单按实际数量交付。
- 文档写「4 个内联 SVG」，其中 3 个是空容器，仅法槌可导出为静态图标（见 §4）。
- 文档写「3 个噪点/纸纹」，实际为 3 处引用、2 种图案（软木纹理重复一次，见 §5）。

## 8. media.js 结构

```js
media = {
  storyboard: [{ id, avif, webp, width, height, alt, caption } ×3],
  face: { styled, plain, cardPlain, looks },   // 每项 { avif, webp, width, height, alt }
  voice: { a: { mp3, duration, durationLabel, bitrate, sampleRate }, b: {...} },
  clues: { ev21, ev22, ev23, ev24, evidenceF, evidenceG, ev11, ev5 },
  looks: [{ id, avif, webp, width, height, alt, drama, role } ×9],
  textures: { grain, cork, goBoardCork },
  icons: { gavel },
}
```

- `clues.*` 含 `cap`（原文 `CLUES.cap`）与 `group`（证据组：intake / infringement / pleasure / creator / capacity / boundary），另附 `sourceGroup`（原脚本 ch1–ch5）便于回溯。
- 所有 `alt` / `caption` / `cap` 均取自原 HTML 的 `alt` 属性、`SB_CAPS` 或 `CLUES.cap`，未撰写新描述；`face-card-plain` 原 `alt` 为空，保持空值（装饰图）。
- 线索板 `intake` 为纯文字卡，无图片，故 `clues` 无 intake 项。
