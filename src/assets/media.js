// 资源清单（src/assets/** 由 ASSETS 独占）
// 来源：AI短剧狂飙-3.0优化版.html 内联 base64 素材，经 sharp 转为 AVIF/WebP。
// 例外：evidence11-* 两张新图来自本次新增素材（1400×1240 / 1600×800），按同规格转码。
// 图片：等比缩放、未裁剪、未放大、已剥离元数据；音频：原 MP3 字节复制，未转码。
// alt / caption / cap 均取自原 HTML（alt 属性、SB_CAPS、CLUES.cap），未改写。
// 例外：evidence11 两张新图的 alt 为本次新增，仅用于读屏，不生成可见图注。

import storyboard01AVIF from './images/storyboard-01.avif?url'
import storyboard01WEBP from './images/storyboard-01.webp?url'
import storyboard02AVIF from './images/storyboard-02.avif?url'
import storyboard02WEBP from './images/storyboard-02.webp?url'
import storyboard03AVIF from './images/storyboard-03.avif?url'
import storyboard03WEBP from './images/storyboard-03.webp?url'
import evidence11StigmaAVIF from './images/evidence11-stigma.avif?url'
import evidence11StigmaWEBP from './images/evidence11-stigma.webp?url'
import evidence11CompareAVIF from './images/evidence11-compare.avif?url'
import evidence11CompareWEBP from './images/evidence11-compare.webp?url'
import faceStyledAVIF from './images/face-styled.avif?url'
import faceStyledWEBP from './images/face-styled.webp?url'
import facePlainAVIF from './images/face-plain.avif?url'
import facePlainWEBP from './images/face-plain.webp?url'
import clueEv21AVIF from './images/clue-ev21.avif?url'
import clueEv21WEBP from './images/clue-ev21.webp?url'
import clueEv22AVIF from './images/clue-ev22.avif?url'
import clueEv22WEBP from './images/clue-ev22.webp?url'
import clueEv23AVIF from './images/clue-ev23.avif?url'
import clueEv23WEBP from './images/clue-ev23.webp?url'
import clueEv24AVIF from './images/clue-ev24.avif?url'
import clueEv24WEBP from './images/clue-ev24.webp?url'
import clueEvidenceFAVIF from './images/clue-evidenceF.avif?url'
import clueEvidenceFWEBP from './images/clue-evidenceF.webp?url'
import clueEvidenceGAVIF from './images/clue-evidenceG.avif?url'
import clueEvidenceGWEBP from './images/clue-evidenceG.webp?url'
import clueEv11AVIF from './images/clue-ev11.avif?url'
import clueEv11WEBP from './images/clue-ev11.webp?url'
import clueEv5AVIF from './images/clue-ev5.avif?url'
import clueEv5WEBP from './images/clue-ev5.webp?url'
import look02AVIF from './images/look-02.avif?url'
import look02WEBP from './images/look-02.webp?url'
import look03AVIF from './images/look-03.avif?url'
import look03WEBP from './images/look-03.webp?url'
import look04AVIF from './images/look-04.avif?url'
import look04WEBP from './images/look-04.webp?url'
import look05AVIF from './images/look-05.avif?url'
import look05WEBP from './images/look-05.webp?url'
import look06AVIF from './images/look-06.avif?url'
import look06WEBP from './images/look-06.webp?url'
import look07AVIF from './images/look-07.avif?url'
import look07WEBP from './images/look-07.webp?url'
import look08AVIF from './images/look-08.avif?url'
import look08WEBP from './images/look-08.webp?url'
import look09AVIF from './images/look-09.avif?url'
import look09WEBP from './images/look-09.webp?url'
import faceCardPlainAVIF from './images/face-card-plain.avif?url'
import faceCardPlainWEBP from './images/face-card-plain.webp?url'
import voiceA from './audio/voice-a.mp3?url'
import voiceB from './audio/voice-b.mp3?url'
import textureGrain from './textures/grain.svg?url'
import textureCork from './textures/cork.svg?url'
import textureGoBoardCork from './textures/go-board-cork.svg?url'
import iconGavel from './icons/gavel.svg?url'

const storyboard = [
  {
    id: 'storyboard-01',
    avif: storyboard01AVIF,
    webp: storyboard01WEBP,
    width: 960,
    height: 540,
    alt: '分镜一：社交平台原创发布',
    caption: '① 原创发布 —— 发布时仅 38 个赞的汉服写真，成了流水线的原材料',
  },
  {
    id: 'storyboard-02',
    avif: storyboard02AVIF,
    webp: storyboard02WEBP,
    width: 960,
    height: 540,
    alt: '分镜二：被合成为剧中反派',
    caption: '② 被盗用 —— 同一张脸，两种人生：原照被 AI 换脸，成了剧中反派',
  },
  {
    id: 'storyboard-03',
    avif: storyboard03AVIF,
    webp: storyboard03WEBP,
    width: 960,
    height: 540,
    alt: '分镜三：舆论反噬',
    caption: '③ 反噬 —— 评论区质问涌来：「本人知情吗？」三个月零商拍，从这一天开始',
  },
];

/* 证物 1-1 新证据图：不播放、不加可见图注，alt 仅供读屏。 */
const evidence11 = [
  {
    id: 'evidence11-stigma',
    avif: evidence11StigmaAVIF,
    webp: evidence11StigmaWEBP,
    width: 1400,
    height: 1240,
    alt: '短剧截图：一名绿衣女子被指着斥责，以及她面部带伤流血的拼接画面',
  },
  {
    id: 'evidence11-compare',
    avif: evidence11CompareAVIF,
    webp: evidence11CompareWEBP,
    width: 1600,
    height: 800,
    alt: '真人与 AI 角色面部对比：左侧为白衬衫生活照，右侧为同脸的古装短剧角色',
  },
];

const face = {
  styled: {
    avif: faceStyledAVIF,
    webp: faceStyledWEBP,
    width: 496,
    height: 496,
    alt: 'AI 生成的短剧主角剧照（示意）',
  },
  plain: {
    avif: facePlainAVIF,
    webp: facePlainWEBP,
    width: 640,
    height: 868,
    alt: '卸下妆造后的素颜模板脸（示意）',
  },
  // 九宫格每张卡的素颜底图（原 HTML alt 为空，纯装饰）
  cardPlain: {
    avif: faceCardPlainAVIF,
    webp: faceCardPlainWEBP,
    width: 400,
    height: 400,
    alt: '',
  },
  looks: [], // 见下方 looks（九宫格 9 张卡）
};

const looks = [
  {
    id: 'look-01',
    avif: faceStyledAVIF,
    webp: faceStyledWEBP,
    width: 496,
    height: 496,
    alt: '《桃花簪》主角剧照（AI 示意）',
    drama: '《桃花簪》',
    role: '贪财好色 · 反派女配',
  },
  {
    id: 'look-02',
    avif: look02AVIF,
    webp: look02WEBP,
    width: 496,
    height: 496,
    alt: '《霸总隐婚》主角剧照（AI 示意）',
    drama: '《霸总隐婚》',
    role: '隐婚五年 · 替身新娘',
  },
  {
    id: 'look-03',
    avif: look03AVIF,
    webp: look03WEBP,
    width: 496,
    height: 496,
    alt: '《战神归来》主角剧照（AI 示意）',
    drama: '《战神归来》',
    role: '五年后携子复仇',
  },
  {
    id: 'look-04',
    avif: look04AVIF,
    webp: look04WEBP,
    width: 496,
    height: 496,
    alt: '《豪门虐恋》主角剧照（AI 示意）',
    drama: '《豪门虐恋》',
    role: '契约婚姻 · 假戏真做',
  },
  {
    id: 'look-05',
    avif: look05AVIF,
    webp: look05WEBP,
    width: 496,
    height: 496,
    alt: '《复仇千金》主角剧照（AI 示意）',
    drama: '《复仇千金》',
    role: '真千金重回豪门',
  },
  {
    id: 'look-06',
    avif: look06AVIF,
    webp: look06WEBP,
    width: 496,
    height: 496,
    alt: '《弃妇翻身》主角剧照（AI 示意）',
    drama: '《弃妇翻身》',
    role: '豪门弃妇 · 隐忍反杀',
  },
  {
    id: 'look-07',
    avif: look07AVIF,
    webp: look07WEBP,
    width: 496,
    height: 496,
    alt: '《萌宝驾到》主角剧照（AI 示意）',
    drama: '《萌宝驾到》',
    role: '带球跑 · 五宝助攻',
  },
  {
    id: 'look-08',
    avif: look08AVIF,
    webp: look08WEBP,
    width: 496,
    height: 496,
    alt: '《穿书指南》主角剧照（AI 示意）',
    drama: '《穿书指南》',
    role: '穿越女配 · 拒当炮灰',
  },
  {
    id: 'look-09',
    avif: look09AVIF,
    webp: look09WEBP,
    width: 496,
    height: 496,
    alt: '《契约新娘》主角剧照（AI 示意）',
    drama: '《契约新娘》',
    role: '代嫁冲喜 · 逆袭主母',
  },
];
face.looks = looks;

const voice = {
  a: { mp3: voiceA, duration: 7, durationLabel: '00:07', bitrate: 128000, sampleRate: 44100 },
  b: { mp3: voiceB, duration: 7, durationLabel: '00:07', bitrate: 128000, sampleRate: 44100 },
};

const clues = {
  ev21: {
    avif: clueEv21AVIF,
    webp: clueEv21WEBP,
    width: 900,
    height: 1608,
    alt: '证物 1-1 · 被偷走的脸',
    cap: '证物 1-1 · 被偷走的脸',
    group: 'infringement',
    sourceGroup: 'ch2',
  },
  ev22: {
    avif: clueEv22AVIF,
    webp: clueEv22WEBP,
    width: 900,
    height: 1222,
    alt: '证物 1-2 · 同一张脸九个剧本',
    cap: '证物 1-2 · 同一张脸九个剧本',
    group: 'infringement',
    sourceGroup: 'ch2',
  },
  ev23: {
    avif: clueEv23AVIF,
    webp: clueEv23WEBP,
    width: 900,
    height: 995,
    alt: '证物 1-3 · 被克隆的声音',
    cap: '证物 1-3 · 被克隆的声音',
    group: 'infringement',
    sourceGroup: 'ch2',
  },
  ev24: {
    avif: clueEv24AVIF,
    webp: clueEv24WEBP,
    width: 900,
    height: 1093,
    alt: '证物 1-4 · 被打劫的创意',
    cap: '证物 1-4 · 被打劫的创意',
    group: 'infringement',
    sourceGroup: 'ch2',
  },
  evidenceF: {
    avif: clueEvidenceFAVIF,
    webp: clueEvidenceFWEBP,
    width: 900,
    height: 675,
    alt: '人证 · 困在模板里的观众',
    cap: '人证 · 困在模板里的观众',
    group: 'pleasure',
    sourceGroup: 'ch3',
  },
  evidenceG: {
    avif: clueEvidenceGAVIF,
    webp: clueEvidenceGWEBP,
    width: 900,
    height: 675,
    alt: '人证 · 被挤压的创作者',
    cap: '人证 · 被挤压的创作者',
    group: 'creator',
    sourceGroup: 'ch4',
  },
  ev11: {
    avif: clueEv11AVIF,
    webp: clueEv11WEBP,
    width: 881,
    height: 1526,
    alt: '证物 4-1 · 狂飙的产能',
    cap: '证物 4-1 · 狂飙的产能',
    group: 'capacity',
    sourceGroup: 'ch1',
  },
  ev5: {
    avif: clueEv5AVIF,
    webp: clueEv5WEBP,
    width: 900,
    height: 1814,
    alt: '证物 5-1 · 规则一直在追赶',
    cap: '证物 5-1 · 规则一直在追赶',
    group: 'boundary',
    sourceGroup: 'ch5',
  },
};

const textures = {
  // 页面纸面噪点（原 body 背景 data:image/svg+xml，240×240）
  grain: textureGrain,
  // 线索板软木纹理（原 .corkboard 背景，180×180）
  cork: textureCork,
  // 每章证据板上板纹理（原 .go-board 背景，180×180；与 cork 图案一致，仅 filter id 不同）
  goBoardCork: textureGoBoardCork,
};

const icons = {
  // 宣判法槌（原 _sources 内联 <svg class="gavel-svg">，220×150）
  gavel: iconGavel,
};

export const media = { storyboard, evidence11, face, voice, clues, looks, textures, icons };

export default media;
