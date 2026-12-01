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
      /**
       * 交互热区：x / y / w / h 均为原图百分比（以图片左上角为原点）。
       * 坐标按 2480 × 2000 原图的气泡外接框人工标定，仅用于叠加透明热区，
       * 不改动图片本身；hover / focus 时做局部放大并亮起金色描边。
       */
      hotspots: [
        { x: 42.98, y: 39.85, w: 14.03, h: 17.4, label: '逆袭' },
        { x: 57.26, y: 41.05, w: 12.1, h: 15.0, label: '奇幻脑洞' },
        { x: 33.47, y: 50.25, w: 11.45, h: 14.2, label: '都市日常' },
        { x: 32.58, y: 36.75, w: 10.65, h: 13.2, label: '穿越' },
        { x: 50.85, y: 28.5, w: 10.56, h: 13.1, label: '古代' },
        { x: 52.22, y: 54.5, w: 10.56, h: 13.1, label: '现代' },
        { x: 40.73, y: 28.25, w: 9.68, h: 12.0, label: '重生' },
        { x: 43.19, y: 59.2, w: 9.27, h: 11.5, label: '系统' },
        { x: 61.57, y: 30.6, w: 8.15, h: 10.1, label: '玄幻仙侠' },
        { x: 26.85, y: 46.15, w: 7.9, h: 9.8, label: '战神归来' },
        { x: 63.15, y: 55.7, w: 7.46, h: 9.3, label: '乡村' },
        { x: 32.86, y: 27.3, w: 7.5, h: 9.3, label: '年代' },
        { x: 50.97, y: 67.35, w: 7.26, h: 9.0, label: '架空' },
        { x: 36.49, y: 65.2, w: 7.18, h: 8.9, label: '喜剧' },
        { x: 47.02, y: 21.05, w: 7.26, h: 9.0, label: '恋恋甜宠' },
        { x: 27.1, y: 56.25, w: 6.45, h: 8.0, label: '异能' },
      ],
    },
    {
      id: 'douyin-wordcloud',
      label: '抖音端',
      src: douyinWordcloud,
      width: 2480,
      height: 2000,
      alt: '抖音端原生剧名词频云图：字号代表剧名出现频次，“重生”出现约 1.2 万次居首，“逆袭”“系统”“开局”“穿越”紧随其后。',
      /**
       * 交互热区：百分比坐标按 2480 × 2000 原图词块位置人工标定，
       * 只叠加透明热区，不做图片裁切或重绘。x / y 为左上角，w / h 为宽高。
       */
      hotspots: [
        { x: 47.3, y: 42.7, w: 7.4, h: 4.6, label: '重生' },
        { x: 55.6, y: 41.8, w: 6.2, h: 4.0, label: '逆袭' },
        { x: 46.1, y: 37.8, w: 5.6, h: 3.8, label: '系统' },
        { x: 33.8, y: 39.1, w: 5.8, h: 3.8, label: '穿越' },
        { x: 37.3, y: 33.7, w: 4.8, h: 3.2, label: '女帝' },
        { x: 47.75, y: 33.1, w: 4.9, h: 2.8, label: '开局' },
        { x: 55.1, y: 37.4, w: 4.8, h: 3.0, label: '末世' },
        { x: 56.0, y: 48.5, w: 5.0, h: 3.0, label: '修仙' },
        { x: 55.8, y: 51.9, w: 5.0, h: 3.0, label: '无敌' },
        { x: 44.0, y: 47.4, w: 4.8, h: 3.0, label: '千金' },
        { x: 31.3, y: 55.8, w: 4.2, h: 2.8, label: '战神' },
        { x: 25.2, y: 27.95, w: 4.6, h: 2.7, label: '假千金' },
        { x: 30.1, y: 26.4, w: 3.4, h: 2.6, label: '天师' },
        { x: 71.4, y: 31.45, w: 4.0, h: 2.7, label: '长生' },
        { x: 47.2, y: 20.0, w: 6.4, h: 2.6, label: '无限进化' },
        { x: 41.6, y: 29.7, w: 6.8, h: 3.0, label: '主母变强' },
      ],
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
