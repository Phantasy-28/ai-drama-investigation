/**
 * 03 复制的爽感 —— 纯数据
 * 来源：_analysis/html/pleasure-vulgar.html（ch3 的 testimony / 证物 2-1 / 证物 2-2 / pinbar / next-lead）
 * 图表 option 由 CHARTS 会话写入 src/data/charts.js；这里只保留图题、注释与统计文字。
 */

export const META = {
  id: 'pleasure',
  chapter: '03',
  eyebrow: 'CHAPTER 03 · 线索二',
  title: '复制的爽感：困在模板里的观众',
  originalTitle: null,
  leadHtml: '线索一回答了「怎么偷」。这一章查第二个问题——<br><b class="lead-big">偷来的东西，谁在看？</b>',
  leadText: '线索一回答了「怎么偷」。这一章查第二个问题——偷来的东西，谁在看？',
};

export const TESTIMONY = {
  id: 'evidenceF',
  anchor: 'evidenceF',
  name: '张阿姨',
  meta: '52 岁 · 资深短剧观众（化名）',
  quote:
    '我退休后每天要刷两三个小时短剧。半年前还会为追更熬到深夜，现在常常划到第五集就没耐心了——看开头就知道结尾，男主必定逆袭，女主必定落难，连反转的时机都一模一样，简直像一个模子刻出来的。',
  note: '当模板化的爽感被算法批量复制，最先失去耐心的，恰恰是像张阿姨这样最忠实的观众。',
};

export const EVIDENCE_21 = {
  type: 'chartBlock',
  id: 'ev31',
  anchor: 'ev31',
  title: '证物 2-1 ｜ 热门 AI 短剧题材热度：所有人挤在同一条赛道',
  charts: [
    {
      id: 'genre-struct',
      no: '①',
      title: '题材结构：都市情感一家独大',
      chartId: 'chartGenreStruct',
      cap: '微短剧内容题材结构占比',
    },
    {
      id: 'genre-supply',
      no: '②',
      title: '供给集中：第一名是第 20 名的 11 倍',
      chartId: 'chartGenreSupply',
      cap:
        '抖音端原生微短剧「题材关联短剧数」：题材共 68 种，「逆袭」关联 48,917 部、累计播放 7,389 亿，断层第一；「乡村」全年关联 4,412 部、闯入 TOP20。',
    },
    {
      id: 'supply-demand',
      no: '③',
      title: '供需对照：产量最多的剧，观众已经目不暇接',
      supply: {
        tag: '供给端 · 在产',
        big: '48,917',
        unit: ' 部',
        note: '「逆袭」题材全年关联短剧数（抖音端原生，DataEye 2025 年报）',
      },
      vs: '对照',
      demand: {
        tag: '需求端 · 看完',
        rows: [
          { label: 'AI 短剧完播率', bar: 'ai', width: 15, value: '不足 15%' },
          { label: '真人短剧完播率', bar: 'real', width: 40, value: '40%+' },
        ],
        note: '公开报道与采访观察给出的参考区间，非平台全量统计',
      },
    },
  ],
  conclusionHtml:
    '68 种题材只是假象，真正的赛道只有两三条。<b>算法测款只奖励复制——而这个循环里，没有深入研究「观众想看什么」。</b>',
  conclusionText:
    '68 种题材只是假象，真正的赛道只有两三条。算法测款只奖励复制——而这个循环里，没有深入研究「观众想看什么」。',
};

export const EVIDENCE_22 = {
  type: 'chartBlock',
  id: 'ev33',
  anchor: 'ev33',
  title: '证物 2-2 ｜ 爽感的边际效应：使用时长在涨，完播率在跌',
  chartId: 'chartScissors',
  cap:
    '上行线：人均单日使用时长，2025 年 1 月 95.7 分钟 → 8 月 120.5 分钟（+24.8 分钟）。下行参照：AI 短剧完播率不足 15%，真人短剧平均 40% 以上。',
  platform: {
    tag: '平台自认',
    html: '2026 年 10 月，红果官方公告：处置低质、同质化微短剧 <b>20,426 部</b>。',
    text: '2026 年 10 月，红果官方公告：处置低质、同质化微短剧 20,426 部。',
    question: '那观众到底要看什么？',
  },
  conclusionHtml:
    '艾媒咨询 2025 年调查：<b>59.62%</b> 的观众把「增加更多独家和高质量内容」列为最希望改进的方向。<br><b>观众不是不要短剧，是不要复制的短剧。</b>',
  conclusionText:
    '艾媒咨询 2025 年调查：59.62% 的观众把「增加更多独家和高质量内容」列为最希望改进的方向。观众不是不要短剧，是不要复制的短剧。',
};

export const PINBAR = {
  group: 'pleasure',
  kicker: '本章结案证据',
  value: '人证 No.01 · 困在模板里的观众',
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
