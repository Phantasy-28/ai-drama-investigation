/**
 * 开屏 / CRT 生成器 / 热搜洪水 —— 纯数据
 * 来源：_analysis/js/script-2.js（第 1–330 行）与 _analysis/html/_boot.html
 * 约定：不 import 组件；图片 / 音频只出现 media key，不出现 URL 或 base64。
 */

export const TPL = ['穿越逆袭', '神话新编', '末世求生', '悬疑探案', '甜宠治愈', '热血成长'];

export const KW = ['上古神话', '科幻末世', '穿越历史', '玄幻修仙', '悬疑怪谈', '古风言情'];

/* 名称库只用行业里真实存在过的 AI 短剧：生成结果与同源剧目都从这个池子里取。
   其中《桃花簪》《鲛珠引》正是因涉嫌侵权被下架的真实案例。 */
export const REAL_POOL = [
  '山海奇镜之劈波斩浪', '三星堆：未来启示录', '中国瑞兽', '新世界加载中',
  '英雄', '爱永无终止', '奇幻专卖店', '遮天',
  '桃花簪', '鲛珠引', '末日盛夏', '觉醒',
];

export const HOT_TAGS = [
  '#爱奇艺AI艺人库#', '#未授权AI艺人#', '#陈哲远丞磊曾舜晞入驻爱奇艺AI艺人库#',
  '#爱奇艺CEO龚宇发声#', '#爱奇艺再回应AI艺人库#', '#爱奇艺称AI影视尚在探索阶段#',
  '#被AI偷走的脸#', '#1.98元克隆明星声音#', '#AI短剧撞脸不知看哪部#',
  '#编剧月薪一万跌到七千#', '#短剧都长一个样#', '#微短剧发展管理办法施行#',
];

/* 热搜位标识权重：爆 < 热 < 新；空字符串表示该条不挂角标 */
export const HEAT = ['', '', '2', '1', '', '3', '', ''];

export const GEN_LOGS = [
  '> 抓取热门题材库 …… OK',
  '> 匹配叙事模板 …… OK',
  '> 生成剧本 / 分镜 / 数字人 …… OK',
  '> 渲染配音（音色库随机）…… OK',
  '> 原创性检测 …… 未安装该模块',
];

export const BOOT = {
  caseFile: 'CASE FILE No.2026-0921',
  caseFileMeta: '取证复现 · 非真实生成',
  kicker: '数据新闻 · 调查报道 ｜ 探案特辑',
  title: 'AI 短剧狂飙：',
  titleEm: '是内容的春天，还是侵权的温床？',
  causeTag: '案由',
  cause: 'AI 短剧批量生成内容生产线涉嫌侵害他人肖像权、声音权及著作权。本页面仅作取证复现演示，并非原始侵权内容。',

  theme: {
    label: '开屏风格',
    storageKey: 'drama-boot-theme',
    options: [
      { value: 'dark', label: '深 · 暗房' },
      { value: 'light', label: '浅 · 档案纸' },
    ],
  },

  crt: {
    exhibitPrefix: '取证复现 · 演示界面 ｜ ',
    exhibitStrong: '非真实生成',
    topline: ['AI-DRAMA GENERATOR v9.2', '深夜 02:14 · 居民楼'],
    typeText: '请输入关键词、选定模板，\n制作专属于你的AI短剧。',
    steps: [
      { no: 'STEP 1', label: '输入关键词' },
      { no: 'STEP 2', label: '选定模板' },
    ],
    generate: '生成作品',
    hintIdle: '请先选择 1 个关键词 + 1 个模板',
    hintReady: '已选定：「{kw} × {tpl}」—— 一键生成，无需编剧',
    kw: KW,
    tpl: TPL,
    realPool: REAL_POOL,
  },

  generator: {
    logs: GEN_LOGS,
    titleTemplate: '《{name}》',
    metaTemplate:
      '命中模板：「{kw}」关键词 ×「{tpl}」叙事模板（生成用时 3.7 秒 · 演绎过程）<br>编剧署名：无　·　真人出演：无',
    scanStart: '正在检索同源剧目库 ……',
    scanHit: '命中 5 部同模板剧目，正在比对剧情结构 ……',
    kinHead: '你生成的这一部，和它们出自同一个模板 ——',
    kinCount: 5,
    kinTemplate: '《{name}》',
    kinFootHtml:
      '换个关键词、换张脸，故事还是同一个 —— 同模板剧目：<b>批量在产</b>。<br>现在，看看它们都流向了哪里 ↓',
    floodGate: '让这部剧上线，看看会发生什么 →',
    again: '再生成一部',
    againAfterResult: '换个组合，再生成一部',
    floodTagTemplate: '#《{name}》#',
  },

  flood: {
    warning: '⚠⚠⚠ 警告：检测到同质化内容正在入侵本设备 ⚠⚠⚠',
    totalDesktop: 120,
    totalMobile: 56,
    badgeLabels: { 1: '爆', 2: '热', 3: '新' },
    statHtml:
      '热搜位已被全部攻占 <b>{total}</b> 条 ｜ 相关话题全网阅读量 <b>2 亿+</b><br>—— 你刷到的每一部「新剧」，都来自同一条流水线',
    questionHtml: '同一个平台，同一套模板，同一批关键词——<br>可我们刷到的，为什么总是同一部？',
    sub: '你亲手生成的那一部，也在这条流水线上。',
    stanceHtml:
      '<b>本「生成器」为取证复现示例。</b>我们即将共同调查，这条流水线到底偷走了谁的肖像、谁的声音，又挤掉了谁的饭碗。',
    enter: '立案调查 →',
    skip: '跳过交互，直接阅读',
    hotTags: HOT_TAGS,
    heat: HEAT,
  },
};

export default BOOT;
