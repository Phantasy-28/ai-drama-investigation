/**
 * site.js — 站点级元数据、导航、章节 meta、主题文案、证据组与叙事站序。
 * 这里只放结构与原文短标签，不承载章节正文。
 */

export const site = {
  name: 'AI 短剧狂飙',
  title: 'AI 短剧狂飙：是内容的春天，还是侵权的温床？',
  description: 'AI 短剧狂飙：是内容的春天，还是侵权的温床？数据新闻 · 调查报道',
  kicker: '数据新闻 · 调查报道',
  caseNo: 'CASE FILE No.2026-0921',
  lang: 'zh-CN',
  base: '/ai-drama-investigation/',
  repoUrl: 'https://github.com/Phantasy-28/ai-drama-investigation',
  pagesUrl: 'https://phantasy-28.github.io/ai-drama-investigation/',
  dataDate: '数据截至 2026 年 11 月',
  themeStorageKey: 'drama-theme',
  themeLegacyStorageKey: 'drama-boot-theme',
  progressStorageKey: 'drama-progress-v1',
}

export const hero = {
  titleLead: 'AI 短剧狂飙',
  titleEm: '是内容的春天，还是侵权的温床？',
  kicker: '数据新闻 · 调查报道',
  caseNo: 'CASE FILE No.2026-0921',
  stamp: 'CASE FILE No.2026-0921 · 已立案',
  stanceTag: '本报道立场',
}

/** 导航固定顺序与固定 id。 */
export const nav = [
  { id: 'hero', href: '#hero', label: '卷宗' },
  { id: 'intake', href: '#intake', label: '接案' },
  { id: 'homogeneous', href: '#homogeneous', label: '01 侵权' },
  { id: 'vulgar', href: '#vulgar', label: '02 低俗' },
  { id: 'pleasure', href: '#pleasure', label: '03 爽感' },
  { id: 'spring', href: '#spring', label: '04 产能' },
  { id: 'quality', href: '#quality', label: '05 高质量' },
  { id: 'boundary', href: '#boundary', label: '06 边界' },
  { id: 'board', href: '#board', label: '拼板' },
  { id: 'sources', href: '#sources', label: '证据清单' },
]

/**
 * 章节 meta。kicker / title / lead 只复用原文或 BRIEF 允许的结构标题。
 * 功能组件可以用 ChapterShell 传入这些字段，也可以按需覆盖。
 */
export const chapters = [
  {
    id: 'hero',
    nav: '卷宗',
    no: '',
    kicker: '数据新闻 · 调查报道',
    title: 'AI 短剧狂飙：是内容的春天，还是侵权的温床？',
    lead: '',
    alt: false,
    groups: [],
  },
  {
    id: 'intake',
    nav: '接案',
    no: '',
    kicker: 'Case Intake · 案件导览',
    title: '举报：一张脸，演了一部她不知道的戏',
    lead: '我们接到一条举报：有人的脸被「偷」了。',
    alt: true,
    groups: ['intake'],
  },
  {
    id: 'homogeneous',
    nav: '01 侵权',
    no: '01',
    kicker: 'CHAPTER 01 · 线索一',
    title: 'AI 短剧的侵权温床 · 同质化内容',
    lead: '除了你的面容，你的声音，甚至你的创意都岌岌可危......',
    alt: true,
    groups: ['infringement'],
  },
  {
    id: 'vulgar',
    nav: '02 低俗',
    no: '02',
    kicker: 'CHAPTER 02 · 侵权温床',
    title: 'AI 短剧的侵权温床 · 低俗化内容',
    lead: '',
    alt: false,
    groups: ['infringement'],
  },
  {
    id: 'pleasure',
    nav: '03 爽感',
    no: '03',
    kicker: 'CHAPTER 03 · 线索二',
    title: '复制的爽感：困在模板里的观众',
    lead: '线索一回答了「怎么偷」。这一章查第二个问题——偷来的东西，谁在看？',
    alt: false,
    groups: ['pleasure'],
  },
  {
    id: 'spring',
    nav: '04 产能',
    no: '04',
    kicker: 'CHAPTER 04 · 内容春天',
    title: 'AI 短剧的内容春天 · 产能的狂飙',
    lead: '',
    alt: true,
    groups: ['creator', 'capacity'],
  },
  {
    id: 'quality',
    nav: '05 高质量',
    no: '05',
    kicker: 'CHAPTER 05 · 高质量内容',
    title: '破亿突围：AI短剧的高质量时代',
    lead: '',
    alt: false,
    groups: [],
  },
  {
    id: 'boundary',
    nav: '06 边界',
    no: '06',
    kicker: 'CHAPTER 06 · 结案陈词',
    title: '边界与归途：在狂奔中锚定方向',
    lead: '四条线索查完了。结案前最后一页：规则这三年做了什么，追上了多少，还差多少。',
    alt: false,
    groups: ['boundary'],
  },
  {
    id: 'board',
    nav: '拼板',
    no: '',
    kicker: 'Evidence Board · 拼板',
    title: '六张证据，拼回这条流水线',
    lead: '',
    alt: false,
    groups: [],
  },
  {
    id: 'sources',
    nav: '证据清单',
    no: '',
    kicker: '证据清单',
    title: '证据清单 · 数据来源与说明',
    lead: '',
    alt: false,
    groups: [],
  },
]

export const chapterMap = Object.fromEntries(chapters.map((chapter) => [chapter.id, chapter]))

export const chapterIds = chapters.map((chapter) => chapter.id)

/** 双主题文案。 */
export const themes = {
  dark: {
    id: 'dark',
    label: '深 · 暗房',
    shortLabel: '暗房',
    themeColor: '#0d0b08',
    ariaLabel: '切换到浅色档案纸主题',
  },
  light: {
    id: 'light',
    label: '浅 · 档案纸',
    shortLabel: '档案纸',
    themeColor: '#b19e7e',
    ariaLabel: '切换到深色暗房主题',
  },
}

export const themeOptions = [themes.dark, themes.light]

/** 固定 6 个证据组。 */
export const evidenceGroups = [
  {
    id: 'intake',
    no: 1,
    label: '接案证据',
    title: '案由 · 七海案 & 明星换脸案',
    en: 'CASE INTAKE',
    chapter: 'intake',
  },
  {
    id: 'infringement',
    no: 2,
    label: '本章结案证据',
    title: '证物 1-1 ~ 1-4 · 换脸 / 声音 / 洗稿',
    en: 'INFRINGEMENT',
    chapter: 'vulgar',
  },
  {
    id: 'pleasure',
    no: 3,
    label: '本章结案证据',
    title: '人证 No.01 · 困在模板里的观众',
    en: 'PLEASURE',
    chapter: 'pleasure',
  },
  {
    id: 'creator',
    no: 4,
    label: '本章结案证据',
    title: '人证 No.02 · 被挤压的创作者',
    en: 'CREATOR',
    chapter: 'spring',
  },
  {
    id: 'capacity',
    no: 5,
    label: '本章结案证据',
    title: '证物 4-1 ~ 4-4 · 狂飙的产能',
    en: 'CAPACITY',
    chapter: 'spring',
  },
  {
    id: 'boundary',
    no: 6,
    label: '本章结案证据',
    title: '证物 5-1 · 边界与归途',
    en: 'BOUNDARY',
    chapter: 'boundary',
  },
]

export const evidenceMap = Object.fromEntries(evidenceGroups.map((group) => [group.id, group]))

/** 叙事五站。原文文案：第 x 站 / 共 5 站。 */
export const stations = [
  { no: 1, id: 'infringement', label: '侵权温床', href: '#homogeneous' },
  { no: 2, id: 'pleasure', label: '爽感', href: '#pleasure' },
  { no: 3, id: 'creator', label: '创作者', href: '#spring' },
  { no: 4, id: 'capacity', label: '产能', href: '#spring' },
  { no: 5, id: 'boundary', label: '边界', href: '#boundary' },
]

export const stationTotal = stations.length

/** 门闩、贴证据与静态降级的功能性短文案，均复用原文。 */
export const lockCopy = {
  title: '封存中',
  hint: '查清上一条线索、把本章证据贴上线索板，本章解锁。',
  pin: '把本章证据贴上线索板',
  pinned: '已钉上 · 去看线索板',
  sealedNav: '封存中',
}

export const staticCopy = {
  label: '静态模式',
  action: '切换完整动效',
}

export default site
