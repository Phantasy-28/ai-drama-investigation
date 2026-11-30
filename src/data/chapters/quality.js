/**
 * 06 高质量内容 —— 破亿突围：AI短剧的高质量时代
 *
 * 本章只承载三块内容：
 * 1. META：章号、eyebrow、标题与逐字引言；
 * 2. CAROUSEL：16 部爆款案例的轮播界面文案（案例本身来自 quality-cases.json）；
 * 3. RETENTION：My Muse / My Drama 付费订户留存对照的文案、数据与来源。
 *
 * 原则：案例标题与完整简介不改写；留存数值、截断轴、来源与样本逐字保留。
 */

export const META = {
  id: 'quality',
  chapter: '06',
  eyebrow: 'CHAPTER 06 · 高质量内容',
  title: '破亿突围：AI短剧的高质量时代',
  lead: '摒弃噱头，回归内容本质。以下破亿播放的AI短剧，正以电影级的质感、扎实的剧本与极致的情绪拉扯，证明AI不仅是生产力工具，更是优质内容的放大器。',
  leadHint: '请看下方爆款案例实证',
};

/** 16 部案例的轮播文案；平台与案例数据由 qualityCases.js 提供。 */
export const CAROUSEL = {
  kicker: '爆款案例实证',
  title: '破亿片单 · 16 部 AI 短剧',
  hint: '悬停看简介 · 全自动跨平台轮播，悬停 / 聚焦 / 点按卡片即暂停',
  staticHint: '16 部案例全部展开 · 悬停 / 聚焦卡片查看完整简介',
  autoNote: '全自动轮播 · 约 4 秒推进下一组',
  staticNote: '动效减弱 · 自动轮播已暂停，16 部全部展开',
  totalLabel: '共 16 部案例',
  synopsisKicker: '剧情简介',
  synopsisHint: '移开、失焦或点按空白处恢复自动轮播',
};

/**
 * 付费订户追看留存对照。
 *
 * 数据图口径（对齐图片 9）：
 * - y 轴：留存率 %，100 / 95 / 90 / 85，纵轴自 85% 截断；
 * - x 轴：累计观看时长，10 / 30 / 60 分钟；
 * - My Muse（AI 互动短剧）：98 / 95 / 93；
 * - My Drama（真人短剧）：96 / 92 / 88；
 * - AI 侧领先：+2pp / +3pp / +5pp；
 * - 浅金色带为 AI 领先区间。
 */
export const RETENTION = {
  eyebrow: '留存分析',
  title: '在精品化、互动化的海外 AI短剧里，付费订户的追看留存不输真人剧',
  legend: {
    ai: 'My Muse · AI 互动短剧（实线）',
    real: 'My Drama · 真人短剧（虚线）',
  },
  xAxisTitle: '累计观看时长',
  yAxisTitle: '留存率 %',
  leadLabel: 'AI 领先幅度',
  note: '通过付费社交广告进入的付费订户，累计观看后仍在观看的比例 · 纵轴自 85% 截断',
  hint: '读图提示 浅金色带为 AI 领先区间；pp = 百分点。',
  source: '数据来源：Holywater Tech x Owl & Co 《The State of Microdrama 2026》（2026-07-23）',
  sample: '样本 3.4万名 My Muse 付费用户与2737名 My Drama 用户',
  categories: [
    { key: '10', short: '10', label: '10 分钟' },
    { key: '30', short: '30', label: '30 分钟' },
    { key: '60', short: '60', label: '60 分钟' },
  ],
  ai: { name: 'My Muse', sub: 'AI 互动短剧', values: [98, 95, 93] },
  real: { name: 'My Drama', sub: '真人短剧', values: [96, 92, 88] },
  lead: [2, 3, 5],
  yDomain: [85, 100],
  yTicks: [100, 95, 90, 85],
  readoutHint: '悬停 / 聚焦数据点读值',
};

const QUALITY = {
  meta: META,
  carousel: CAROUSEL,
  retention: RETENTION,
};

export default QUALITY;
