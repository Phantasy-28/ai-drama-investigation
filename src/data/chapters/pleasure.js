/**
 * 03 复制的爽感 —— 纯数据
 * 来源：_analysis/html/pleasure-vulgar.html（ch3 的 testimony / 证物 2-1 / 证物 2-2 / pinbar / next-lead）
 * 证物 2-1 已换成红果端 / 抖音端两张词频图（桌面 PNG 转 WebP，未裁切、未重绘）；
 * 证物 2-2 保留原剪刀图，去掉平台公告块，结论改为艾媒两段调查。
 */

import hongguoWordcloud from '@/assets/images/pleasure/hongguo-wordcloud.webp?url'
import douyinWordcloud from '@/assets/images/pleasure/douyin-wordcloud.webp?url'

export const META = {
  id: 'pleasure',
  chapter: '03',
  eyebrow: 'CHAPTER 03 · 线索二',
  title: '复制的爽感：逐渐倦怠的观众',
  originalTitle: null,
  leadHtml: '',
  leadText: '',
};

export const TESTIMONY = {
  id: 'evidenceF',
  anchor: 'evidenceF',
  name: '张阿姨',
  meta: '52 岁 · 资深短剧观众（化名）',
  quote:
    '我退休后每天要刷两三个小时短剧。半年前还会为追更熬到深夜，现在常常划到第五集就没耐心了——看开头就知道结尾，男主必定逆袭，女主必定落难，连反转的时机都一模一样，简直像一个模子刻出来的。',
  note: '当爽感被算法批量复制，最先失去耐心的，恰恰是像张阿姨这样最忠实的观众。',
};

export const EVIDENCE_21 = {
  type: 'chartBlock',
  id: 'ev31',
  anchor: 'ev31',
  title: '证物 2-1 ｜ 热门AI漫剧题材热度',
  intro: '下图为红果端和抖音端AI漫剧（AI短剧的重要组成部分）词频图：',
  images: [
    {
      id: 'hongguo-wordcloud',
      label: '红果端',
      src: hongguoWordcloud,
      width: 2480,
      height: 2000,
      alt: '红果端 AI 漫剧题材词频气泡图：气泡大小代表上榜剧目数量，“逆袭”971 部居首，“奇幻脑洞”674 部次之，“都市日常”589 部第三。',
    },
    {
      id: 'douyin-wordcloud',
      label: '抖音端',
      src: douyinWordcloud,
      width: 2480,
      height: 2000,
      alt: '抖音端原生剧名词频云图：字号代表剧名出现频次，“重生”出现约 1.2 万次居首，“逆袭”“系统”“开局”“穿越”紧随其后。',
    },
  ],
  conclusion:
    'AI短剧的68种题材分类只是假象。算法推流下，爆款被简单复制粘贴，制作方并未深入探求“观众想看什么”。',
  conclusionText:
    'AI短剧的68种题材分类只是假象。算法推流下，爆款被简单复制粘贴，制作方并未深入探求“观众想看什么”。',
};

export const EVIDENCE_22 = {
  type: 'chartBlock',
  id: 'ev33',
  anchor: 'ev33',
  title: '证物 2-2 ｜ 爽感的边际效应：使用时长在上升，完播率却在跌落',
  chartId: 'chartScissors',
  /* ScissorsChart 仍以 cap 作为缺省 aria-label，保留整段字符串。 */
  cap:
    '上行线：人均单日使用时长，2025 年 1 月 95.7 分钟 → 8 月 120.5 分钟（+24.8 分钟）。下行参照：AI 短剧完播率不足 15%，真人短剧平均 40% 以上。',
  capParas: [
    '上行线：人均单日使用时长，2025 年 1 月 95.7 分钟 → 8 月 120.5 分钟（+24.8 分钟）',
    '下行参照：AI 短剧完播率不足 15%，真人短剧平均 40% 以上。',
  ],
  conclusionParas: [
    '据艾媒咨询 2025 年调查：59.62% 的观众把“增加更多独家和高质量内容”列为最希望改进的方向。',
    '该数据表明，观众并非无脑看剧，真正重视内容质量的短剧才能长远发展。',
  ],
  conclusionText:
    '据艾媒咨询 2025 年调查：59.62% 的观众把“增加更多独家和高质量内容”列为最希望改进的方向。该数据表明，观众并非无脑看剧，真正重视内容质量的短剧才能长远发展。',
};

export const PINBAR = {
  group: 'pleasure',
  kicker: '本章结案证据',
  value: '人证 No.01 · 逐渐倦怠的观众',
  button: '把本章证据贴上线索板',
};

export const NEXT_LEAD = {
  kicker: '线索指向 · 第 3 站 / 共 5 站',
  html:
    '观众不买账，机器却不停——因为账单不在机器身上。<b>「图什么」的答案，先去找替它付钱的人。</b>',
  text:
    '观众不买账，机器却不停——因为账单不在机器身上。「图什么」的答案，先去找替它付钱的人。',
  go: '前往线索三 · 被挤压的创作者 →',
  target: 'spring',
  href: '#spring',
  anchor: 'creator',
};

const PLEASURE = {
  meta: META,
  blocks: [
    { type: 'testimony', ...TESTIMONY },
    EVIDENCE_21,
    EVIDENCE_22,
    { type: 'pinbar', ...PINBAR },
    { type: 'nextLead', ...NEXT_LEAD },
  ],
  interactions: {},
  evidence: {
    group: 'pleasure',
    pinbar: PINBAR,
    nextLead: NEXT_LEAD,
    anchors: ['evidenceF', 'ev31', 'ev33'],
  },
};

export default PLEASURE;
