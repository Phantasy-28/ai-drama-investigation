/**
 * 02 侵权温床 · 低俗化内容 —— 纯数据
 *
 * 结构：章节头 + 新导语 + 八类低俗样本互动 + 原结尾书法 + 底部证据入口。
 * - 八类样本的类别、剧名、说明与图片见 `vulgarCases.js`，本文不重复；
 * - 导语与书法保留原 HTML 语义，渲染前统一做白名单清洗；
 * - 旧 redlineFold / 治理实绩 / 四段议论不再进入页面。
 */

export const META = {
  id: 'vulgar',
  chapter: '02',
  eyebrow: 'CHAPTER 02 · AI短剧“低俗化”',
  title: 'AI 短剧的侵权温床 · 低俗化内容',
  originalTitle: null,
};

/** 标题下新导语：三处加粗，逐字使用确认稿。 */
export const LEAD = {
  html:
    '当算法取代了创意，流水线式的AI短剧正让整个市场陷入<strong>爆款难寻</strong>的死局。比<strong>同质化</strong>更可怕的，是内容的<strong>向下沉沦</strong>。为了博取眼球，低俗、拜金、擦边甚至毒害未成年人的剧情被批量制造，严重侵蚀着社会的价值理念。',
  text:
    '当算法取代了创意，流水线式的AI短剧正让整个市场陷入爆款难寻的死局。比同质化更可怕的，是内容的向下沉沦。为了博取眼球，低俗、拜金、擦边甚至毒害未成年人的剧情被批量制造，严重侵蚀着社会的价值理念。',
};

/** 互动区界面文案（仅界面提示，不改八类样本文字）。 */
export const UI = {
  kicker: 'EVIDENCE ARRAY · 八类样本',
  title: '八类低俗配方，逐条调取',
  hint: '点击任一类别，调取对应剧集截图；方向键 / Home / End 可逐条翻阅。',
  listLabel: '八类低俗内容样本',
  caseLabel: 'CASE',
  countLabel: '类样本',
  titleLabel: '剧名',
  descLabel: '案情说明',
  statusPrefix: '已调取',
  zoom: '查看原图',
};

export const CALLIGRAPHY = {
  html: '侵权之外，算法导向与批量复制的生产模式，共同推着微短剧落入恶性循环<br>长此以往，观众也将产生倦态，复制的爽感又能持续多久呢？',
  text: '侵权之外，算法导向与批量复制的生产模式，共同推着微短剧落入恶性循环\n长此以往，观众也将产生倦态，复制的爽感又能持续多久呢？',
};

/* 原 ch2 的结案证据入口保留：静态阅读中的 pinbar；幕式舞台由 SceneFooter 接管。 */
export const PINBAR = {
  group: 'infringement',
  kicker: '本章结案证据',
  value: '证物 1-1 ~ 1-4 · 换脸 / 声音 / 洗稿',
  button: '把侵权证据贴上线索板',
};

const VULGAR = {
  meta: META,
  lead: LEAD,
  ui: UI,
  calligraphy: CALLIGRAPHY,
  pinbar: PINBAR,
};

export default VULGAR;
