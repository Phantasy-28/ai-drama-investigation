/**
 * 07 边界与归途 —— 纯数据
 * 来源：_analysis/html/boundary.html（证物 6.1 / 6.2 / pinbar）
 *       _analysis/js/script-2.js（1550–1641 行，规则追赶图事件与旁白）
 *
 * 6.1：治理线替换为五条政策节点（timeline.js CHASE.nodes），
 *      图表下方改用一句固定解释，不再逐段旁白。
 * 6.2：两轮专项治理双档案袋（data/chapters/governance.js）。
 * 6.3：「结案时才能翻开的一页」两张可翻转卡（平台治理 / 规范授权）。
 */

import { CHASE } from '../timeline.js';
import { EVIDENCE_62 as GOVERNANCE_62 } from './governance.js';

export const EVIDENCE_62 = GOVERNANCE_62;

export const META = {
  id: 'boundary',
  chapter: '07',
  eyebrow: 'CHAPTER 07 · 边界与归途',
  title: '边界与归途：在狂奔中锚定方向',
  originalTitle: null,
  leadHtml:
    '技术不断拓展创作的可能，规则也在为行业建立更加清晰的秩序。',
  leadText: '技术不断拓展创作的可能，规则也在为行业建立更加清晰的秩序。',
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
  title: '证物6.1 规则渐明：为狂奔的技术划定边界',
  chase: CHASE,
};

export const EVIDENCE_63 = {
  type: 'flipCards',
  id: 'ev63',
  anchor: 'ev63',
  title: '证物6.3 | 结案时才能翻开的一页',
  leadHtml:
    '查到结尾，还有两张卡片没翻开——它们记的是这条流水线的另一种可能。逐一点开。',
  leadText:
    '查到结尾，还有两张卡片没翻开——它们记的是这条流水线的另一种可能。逐一点开。',
  frontSeal: '结案前 · 勿拆',
  stampNo: '6.3',
  // 两块并列翻转卡：桌面两列、移动端单列；点击 / Enter / Space 翻开
  blocks: [
    {
      id: 'platform',
      kicker: '（1）平台治理',
      title: '红果短剧：治理肖像侵权作品超4.3万部',
      body:
        '红果短剧发布《关于肖像侵权专项治理的公告》，围绕平台自审、制作预检、侵权投诉三个环节推出相应措施，对肖像侵权问题开展专项治理，截至2026年10月，平台累计拦截、下架、整改疑似存在肖像侵权问题的作品43992部，其中99%由平台主动前置拦截。',
    },
    {
      id: 'license',
      kicker: '（2）规范授权',
      title: '戚薇 × 《末日盛夏》',
      body:
        '2026年8月，演员戚薇推出官方授权AI数字分身「韩清夏」，主演AI漫剧《末日盛夏》——有限授权而非买断肖像权，成为艺人规范化授权的先例。',
    },
  ],
};

export const PINBAR = {
  group: 'boundary',
  kicker: '本章结案证据',
  value: '证物6.1 · 边界与归途',
  button: '把本章证据贴上线索板',
};

// 章末结语：替换旧结论，逐字使用定稿文案
export const CLOSING = {
  html:
    '技术拓展创作的可能，规则守护创作的价值。<br>当生产效率不再是唯一的竞争优势，如何讲好一个故事，将成为AI短剧新的发展命题。',
  text:
    '技术拓展创作的可能，规则守护创作的价值。当生产效率不再是唯一的竞争优势，如何讲好一个故事，将成为AI短剧新的发展命题。',
};

const BOUNDARY = {
  meta: META,
  blocks: [
    { type: 'paragraph', ...INTRO },
    EVIDENCE_51,
    EVIDENCE_62,
    EVIDENCE_63,
    { type: 'calligraphy', ...CLOSING },
    { type: 'pinbar', ...PINBAR },
  ],
  interactions: {
    chase: {
      autoPlay: true,
      range: CHASE.range,
      play: CHASE.play,
    },
  },
  evidence: {
    group: 'boundary',
    pinbar: PINBAR,
    anchors: ['ev5', 'ev62', 'ev63'],
  },
  conclusion: CLOSING,
};

export default BOUNDARY;
