/**
 * 07 边界与归途 —— 纯数据
 * 来源：_analysis/html/boundary.html（证物 5-1 / 5-2 / pinbar）
 *       _analysis/js/script-2.js（1550–1641 行，规则追赶图事件与旁白）
 *
 * 6.1：治理线替换为五条政策节点（timeline.js CHASE.nodes），
 *      图表下方改用一句固定解释，不再逐段旁白。
 * 6-2：页面改为「两轮专项治理」双档案袋（data/chapters/governance.js）；
 *      旧「平台治理 / 规范授权」静态块数据与翻转卡组件保留，页面不再使用。
 */

import { CHASE } from '../timeline.js';
import { EVIDENCE_62 } from './governance.js';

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

export const EVIDENCE_52 = {
  type: 'governanceBlocks',
  id: 'ev52',
  anchor: 'ev52',
  title: '证物6.2 归途渐显：从侵权争议到规范实践',
  leadHtml: '规则逐步明晰，行业也在探索新的治理与合作模式。',
  leadText: '规则逐步明晰，行业也在探索新的治理与合作模式。',
  // 两块并列静态板块：桌面两列、移动端单列，不需要点击展开
  blocks: [
    {
      id: 'platform',
      kicker: '平台治理',
      title: '红果短剧：治理肖像侵权作品超4.3万部',
      body:
        '红果短剧发布《关于肖像侵权专项治理的公告》，围绕平台自审、制作预检、侵权投诉三个环节推出相应措施，对肖像侵权问题开展专项治理，截至2026年10月，平台累计拦截、下架、整改疑似存在肖像侵权问题的作品43992部，其中99%由平台主动前置拦截。',
    },
    {
      id: 'license',
      kicker: '规范授权',
      title: '戚薇×《末日盛夏》形象授权',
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
    anchors: ['ev5', 'ev62'],
  },
  conclusion: CLOSING,
};

export default BOUNDARY;
