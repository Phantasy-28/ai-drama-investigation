# AI短剧狂飙：一份可以自己走完的调查卷宗

这不是一篇把人按在屏幕前读完的长报道。

它更像一只摊开的卷宗夹。你先看到一张只有 38 个赞的汉服照，再顺着照片往下查：这张脸怎么进了短剧，声音怎么被克隆，小说情节又怎么被改头换面。证据一件件贴上去，最后回到拼板前，红线和卡片把整条流水线重新连起来。

作品已经完成，包含 9 个一级章节和 11 个可停留场景。桌面端按幕推进，手机端单列阅读。

## 你会经过的地方

从卷宗开始，先接案，再进入法庭。

接着查三件事：换脸、偷声、洗稿。三张卡分别对应三个互动实验，不是读完就算，需要自己点、自己听、自己判断。

然后去看产能为什么狂飙。成本、周期、团队、产量、结构、市场规模，六项指标把“快”拆开来看。

高产不是没有代价。内容生态开始趋同，低俗化继续向下沉，观众的耐心被消耗，创作者的价值也被重新定价。第五章的三幕，分别落在这些问题上。

最后是高质量样本、规则边界、拼板与结案。第八章把拼板和结案陈词放在同一段阅读里，不再拆成两个独立幕。第九章是数据清单，行业、个案、政策与司法事件都能回到来源。

## 页面里的几个设计

导览只列 9 个一级章节，标题取冒号前的部分，避免整句挤在窄栏里。

页脚只有两种前进方式：跨章节时写“跳转到下一章”，同一章内继续时写“跳转到下一幕”。同章多幕且当前不是第一幕，才会出现“跳转到上一幕”；第九章末尾回到卷宗。

第二、三章也接入了证据托盘，和后面的章节一样，可以边读边把证据钉进拼板。

背景里的大号章节符号、标题、证物编号和卡片位置都做过单独校正。它们只为阅读服务，不抢正文。

## 技术

Vue 3 + Vite 7 负责页面和构建，GSAP 控制场景转场与入场，ECharts 画图表。没有 Vue Router，也没有 Pinia；场景与进度用 `reactive` 单例管理，刷新后回到初始状态。

视觉使用 CSS 变量和 scoped CSS：旧纸、软木、黄铜、暗房、红线。深色暗房和浅色档案纸两套主题都保留。

图片以 AVIF/WebP 为主，音频本地化，素材映射集中在 `media.js`。AIGC 示意图和真实证据在页面里分开标注。

## 运行

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

CloudBase 构建：

```bash
npm run build:cloudbase
```

默认构建 base 为 `/ai-drama-investigation/`。

## 线上地址

- CloudBase：<https://aidramainvestigation-d2a3064bf24-1542551984.tcloudbaseapp.com/>
- GitHub Pages：<https://phantasy-28.github.io/ai-drama-investigation/>

## 目录

```text
src/
├─ App.vue
├─ scenes/registry.js
├─ data/scenes.js
├─ data/chapters/
├─ stores/scene.js
├─ stores/progress.js
├─ components/scene/
├─ components/chapters/
├─ components/board/
├─ components/ending/
├─ components/design/
├─ components/cover/
├─ styles/
├─ assets/
└─ docs/
```

## 演示参数

- `?reset=1`：重置场景、证据与三卡进度，回到卷宗。
- `?static=1`：静态阅读。
- `?motion=reduced` / `?motion=full`：减弱或完整动效。
- `#scene-<id>`：当前会话内的场景深链。

## 说明

页面里的数据、引文、结论和来源按调查稿保留。AIGC 生成内容只用于情境化示意，不作为事实证据。涉及真实人物与案件的判断，以页面内标注和来源清单为准。
