/**
 * 04 内容春天 · 产能的狂飙 —— 纯数据
 * 来源：_analysis/html/creator.html、_analysis/html/capacity.html
 *       _analysis/js/script-2.js（工资条 511–528 行；LIVE 计数器 609–628 行）
 * 两个子幕眉题保留原「CHAPTER 03 · 线索三 / CHAPTER 04 · 线索四」。
 */

export const META = {
  id: 'spring',
  chapter: '04',
  eyebrow: 'CHAPTER 04 · 内容春天',
  title: 'AI 短剧的内容春天 · 产能的狂飙',
  originalTitle: null,
  lead: null,
};

export const CREATOR = {
  id: 'creator',
  chapter: '04',
  eyebrow: 'CHAPTER 03 · 线索三',
  title: '被挤压的创作者：技术红利下的劳动困境',
  leadHtml:
    '流水线的账单，最后是人付的。这一章只问两件事：<b>谁正在被挤出局？他们过得怎么样？</b>',
  leadText: '流水线的账单，最后是人付的。这一章只问两件事：谁正在被挤出局？他们过得怎么样？',
  testimony: {
    id: 'evidenceG',
    anchor: 'evidenceG',
    name: '李楠',
    meta: '编剧 · 入行四年（化名）',
    quoteHtml:
      '以前我们是创作者，AI 充其量也就是个辅助，现在完全颠倒了。<br>甲方先让 AI 出初稿，只雇人改提示词、润色文字。<br>我之前还靠一个原创剧本卖出三万元，现在月薪从一万降到了七千。身边不少同事转了行，有的去做内容运营，有的干脆离开了这个行业。',
    quoteText:
      '以前我们是创作者，AI 充其量也就是个辅助，现在完全颠倒了。甲方先让 AI 出初稿，只雇人改提示词、润色文字。我之前还靠一个原创剧本卖出三万元，现在月薪从一万降到了七千。身边不少同事转了行，有的去做内容运营，有的干脆离开了这个行业。',
  },
  salary: {
    type: 'salaryBars',
    id: 'ev41',
    anchor: 'ev41',
    title: '证物 3-1 ｜ 一位编剧的工资条：入行以来的月薪变化',
    bars: [
      { label: '入行时', value: 8000, valueText: '8,000 元', height: 96, cls: 'up', cap: '改稿润色', delta: '' },
      { label: 'AI 普及前', value: 10000, valueText: '10,000 元', height: 120, cls: 'up', cap: '原创剧本卖出 3 万元', delta: '' },
      { label: '现在', value: 7000, valueText: '7,000 元', height: 84, cls: 'down', cap: '只雇人改提示词', delta: '▼30%' },
    ],
  },
  jobs: {
    type: 'chartBlock',
    id: 'ev42',
    anchor: 'ev42',
    title: '证物 3-2 ｜ 行业的两极：有人被替代，有人在超负荷',
    chartId: 'chartJobs',
    noteHtml:
      '· 但 AI 并没有真正降低创作门槛，它降低的只是<b>生产门槛</b>：头部创作者用 AI 放大产能，大量依赖流水线的底层从业者被直接淘汰。',
    noteText:
      '· 但 AI 并没有真正降低创作门槛，它降低的只是生产门槛：头部创作者用 AI 放大产能，大量依赖流水线的底层从业者被直接淘汰。',
  },
  calligraphy: {
    html: 'AI 降低的只是生产门槛，<br>被淘汰的，永远是离流水线最近的人。',
    text: 'AI 降低的只是生产门槛，被淘汰的，永远是离流水线最近的人。',
  },
  pinbar: {
    group: 'creator',
    kicker: '本章结案证据',
    value: '人证 No.02 · 被挤压的创作者',
    button: '把本章证据贴上线索板',
  },
  nextLead: {
    kicker: '线索指向 · 第 4 站 / 共 5 站',
    html:
      '在 AI 短剧制作的生产线里，人物的脸是偷来的，市场是量贩式的，创意是由洗稿得来的，但为何这条线还在加速。<br><b>它到底图什么？</b><br>最后一条线索，藏在产能里。',
    text:
      '在 AI 短剧制作的生产线里，人物的脸是偷来的，市场是量贩式的，创意是由洗稿得来的，但为何这条线还在加速。它到底图什么？最后一条线索，藏在产能里。',
    go: '前往线索四 · 狂飙的产能 →',
    target: 'spring',
    href: '#spring',
    anchor: 'capacity',
  },
};

export const CAPACITY = {
  id: 'capacity',
  chapter: '04',
  eyebrow: 'CHAPTER 04 · 线索四',
  title: '狂飙的产能：被 AI 改写的生产逻辑',
  leadHtml: '<b>为什么 AI 短剧如此多产？</b><br>让我们把三条生产指标并排摆开，答案一目了然。',
  leadText: '为什么 AI 短剧如此多产？让我们把三条生产指标并排摆开，答案一目了然。',
  live: {
    type: 'liveCounter',
    id: 'liveCounter',
    tag: 'LIVE · 产能实况',
    line1Prefix: '你打开本章至今：',
    clockInitial: '0 分 00 秒',
    line2Prefix: '这段时间里，全国新上线 AI 短剧约 ',
    line2Suffix: ' 部',
    note: '按日均上线 1,300 部换算，约合每小时 54 部',
    perDay: 1300,
    perSecond: 1300 / 86400,
  },
  speed: {
    type: 'speedSteps',
    id: 'ev10',
    anchor: 'ev10',
    title: '证物 4-1 ｜ 增速：一年 6 万部，到一天 1300 部',
    steps: [
      { count: 6, unit: '万部', valueText: '6万部', label: '2024 年 · AI 微短剧年产量约' },
      { count: 20, unit: '万部', valueText: '20万部', label: '2025 年 · 年产量约' },
      { count: 1300, unit: '部', valueText: '1300部', label: '如今 · 日均上线（抖音）' },
      { count: 54, unit: '部', valueText: '54部', label: '每小时' },
      { count: null, unit: null, valueText: '约 1 部', label: '每一分钟', hot: true },
    ],
  },
  waffle: {
    type: 'waffle',
    id: 'ev11',
    anchor: 'ev11',
    title: '证物 4-2 ｜ 每 100 部新微短剧，超过 95 部来自 AI',
    total: 100,
    ai: 95,
    real: 5,
    year: '现在 · 2026 年一季度',
    legendAi: 'AI 短剧 ≥95 部',
    legendReal: '真人短剧 <5 部',
    flash: '回到三年前，看看这条线原本的样子 →',
    flashBack: '回到现在 →',
    back: {
      year: '三年前 · 2023 年',
      ai: 5,
      legendAi: 'AI 短剧 <5 部',
      legendReal: '真人短剧 ≥95 部',
    },
  },
  metrics: {
    type: 'metricsTable',
    id: 'ev12',
    anchor: 'ev12',
    title: '证物 4-3 ｜ 三项生产指标对照：成本 · 周期 · 团队',
    headers: ['', '真人短剧', 'AI 短剧', '降至（真人 → AI）'],
    rows: [
      {
        label: '单部成本',
        real: '30–50 万元',
        ai: '1.5–2 万元',
        count: 20,
        fraction: '约 1/20',
      },
      {
        label: '制作周期',
        real: '20–30 天',
        ai: '7–14 天',
        count: 3,
        fraction: '约 1/3',
      },
      {
        label: '团队规模',
        real: '四五十人',
        ai: '几个人，甚至 1 人',
        count: 10,
        fraction: '约 1/10',
      },
    ],
    note:
      '团队规模从四五十人的剧组，精简到几个人的小工作室——甚至个人创作者就能完成从剧本到成片的全流程。',
  },
  market: {
    type: 'chartBlock',
    id: 'ev13',
    anchor: 'ev13',
    title: '证物 4-4 ｜ 市场规模对标：2024 年起，微短剧超过了电影票房',
    chartId: 'chartMarket',
  },
  conclusion: {
    html:
      '市场大（千亿，超电影）、成本低（二十分之一）、速度快（一天 1300 部）。这三者就是这条流水线停不下来的全部原因。<br><b>我们已查明完整动机。</b>',
    text:
      '市场大（千亿，超电影）、成本低（二十分之一）、速度快（一天 1300 部）。这三者就是这条流水线停不下来的全部原因。我们已查明完整动机。',
  },
  calligraphy: {
    html: '当生产不再受人力、成本、时间的严格限制，<br>版权、质量与伦理的边界，也在速度中被悄悄稀释。',
    text: '当生产不再受人力、成本、时间的严格限制，版权、质量与伦理的边界，也在速度中被悄悄稀释。',
  },
  pinbar: {
    group: 'capacity',
    kicker: '本章结案证据',
    value: '证物 4-1 ~ 4-4 · 狂飙的产能',
    button: '把本章证据贴上线索板',
  },
  nextLead: {
    kicker: '线索指向 · 第 5 站 / 共 5 站 · 终点',
    html:
      '动机查明：单部成本只有真人短剧的 1/20，一天就能上线 1300 部——<b>越快越赚，越赚越快</b>。四条线索全部查完，最后一页卷宗：看规则，能不能追上它。',
    text:
      '动机查明：单部成本只有真人短剧的 1/20，一天就能上线 1300 部——越快越赚，越赚越快。四条线索全部查完，最后一页卷宗：看规则，能不能追上它。',
    go: '前往结案陈词 · 边界与归途 →',
    target: 'boundary',
    href: '#boundary',
    anchor: null,
  },
};

const SPRING = {
  meta: META,
  acts: {
    creator: CREATOR,
    capacity: CAPACITY,
  },
  blocks: [
    { type: 'act', act: 'creator' },
    { type: 'act', act: 'capacity' },
  ],
  interactions: {},
  evidence: {
    groups: ['creator', 'capacity'],
    pinbars: [CREATOR.pinbar, CAPACITY.pinbar],
    anchors: ['evidenceG', 'ev41', 'ev42', 'ev10', 'ev11', 'ev12', 'ev13'],
  },
};

export default SPRING;
