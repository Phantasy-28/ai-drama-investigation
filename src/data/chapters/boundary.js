/**
 * 06 边界与归途 —— 纯数据
 * 来源：_analysis/html/boundary.html（证物 5-1 / 5-2 / pinbar）
 *       _analysis/js/script-2.js（1550–1641 行，规则追赶图事件与旁白）
 * 证物 5-2（叁）在原页面即为空卡，未补写任何内容。
 */

import { CHASE } from '../timeline.js';

export const META = {
  id: 'boundary',
  chapter: '06',
  eyebrow: 'CHAPTER 06 · 结案陈词',
  title: '边界与归途：在狂奔中锚定方向',
  originalTitle: null,
  leadHtml:
    '四条线索查完了。结案前最后一页：<b>规则这三年做了什么，追上了多少，还差多少。</b>',
  leadText: '四条线索查完了。结案前最后一页：规则这三年做了什么，追上了多少，还差多少。',
};

export const INTRO = {
  html:
    '从 2024 年的备案新规，到 2026 年首部专项法规与标志性判例，针对 AI 短剧生产规则的完整轮廓逐步显现。',
  text:
    '从 2024 年的备案新规，到 2026 年首部专项法规与标志性判例，针对 AI 短剧生产规则的完整轮廓逐步显现。',
};

export const EVIDENCE_51 = {
  type: 'chaseBlock',
  id: 'ev5',
  anchor: 'ev5',
  title: '规则一直在追赶',
  chase: CHASE,
};

export const EVIDENCE_52 = {
  type: 'flipCards',
  id: 'ev52',
  anchor: 'ev52',
  title: '证物 5-2 ｜ 结案时才能翻开的一页',
  leadHtml:
    '查到结尾，还有三张卡片没翻开——它们记的是这条流水线的另一种可能。<b>逐一点开</b>。',
  leadText: '查到结尾，还有三张卡片没翻开——它们记的是这条流水线的另一种可能。逐一点开。',
  frontSeal: '结案前 · 勿拆',
  cards: [
    {
      id: 'employment',
      front: '证物 5-2（壹）',
      back: {
        k: '就业',
        big: '200 万+ 人',
        html:
          '2025 年微短剧行业直接吸纳就业约 69 万人，加上产业链乘数效应，总体贡献预计超 200 万人。岗位没有消失，而是在向头部与精品集中。',
        text:
          '2025 年微短剧行业直接吸纳就业约 69 万人，加上产业链乘数效应，总体贡献预计超 200 万人。岗位没有消失，而是在向头部与精品集中。',
      },
    },
    {
      id: 'license',
      front: '证物 5-2（贰）',
      back: {
        k: '授权',
        big: '戚薇 ×《末日盛夏》',
        html:
          '2026 年 8 月，演员戚薇推出官方授权 AI 数字分身「韩清夏」，主演 AI 漫剧《末日盛夏》——有限授权而非买断肖像权，成为艺人规范化授权的先例。',
        text:
          '2026 年 8 月，演员戚薇推出官方授权 AI 数字分身「韩清夏」，主演 AI 漫剧《末日盛夏》——有限授权而非买断肖像权，成为艺人规范化授权的先例。',
      },
    },
    {
      id: 'blank',
      front: '证物 5-2（叁）',
      back: null,
    },
  ],
};

export const PINBAR = {
  group: 'boundary',
  kicker: '本章结案证据',
  value: '证物 5-1 · 边界与归途',
  button: '把本章证据贴上线索板',
};

export const CONCLUSION = {
  html: '规则晚了三年才到齐——<b>但它到了。</b>',
  text: CHASE.conclusion,
  from: 'chase-note',
};

const BOUNDARY = {
  meta: META,
  blocks: [
    { type: 'paragraph', ...INTRO },
    EVIDENCE_51,
    EVIDENCE_52,
    { type: 'pinbar', ...PINBAR },
  ],
  interactions: {
    chase: {
      autoPlay: true,
      range: CHASE.range,
      play: CHASE.play,
    },
    flipCards: {
      frontSeal: EVIDENCE_52.frontSeal,
    },
  },
  evidence: {
    group: 'boundary',
    pinbar: PINBAR,
    anchors: ['ev5', 'ev52'],
  },
  conclusion: CONCLUSION,
};

export default BOUNDARY;
