/**
 * 02 侵权温床 · 低俗化内容 —— 纯数据
 * 来源：_analysis/html/pleasure-vulgar.html（redlineFold → calligraphy 结束）
 *       _analysis/html/homogeneous.html 末尾（原 ch2 的结案证据 pinbar 与 next-lead）
 * 未改字；仅做位置迁移。
 */

export const META = {
  id: 'vulgar',
  chapter: '02',
  eyebrow: 'CHAPTER 02 · 低俗化内容',
  title: 'AI 短剧的侵权温床 · 低俗化内容',
  originalTitle: null,
  leadHtml: '同质化之外，还有低俗化。',
  leadText: '同质化之外，还有低俗化。',
};

export const REDLINE = {
  type: 'redlineFold',
  id: 'redlineFold',
  icon: '🗂',
  kicker: '背景补充 · 规则已经出手了',
  value: '2026 年 6 月，广电总局部署专项治理，点名了八类内容。',
  toggleOpen: '〔展开〕',
  toggleClose: '〔收起〕',
  leads: [
    {
      html: '2026 年 6 月 1 日，国家广播电视总局部署开展微短剧有害低俗内容和侵权盗版专项治理，为期 2 个月，集中治理 8 个重点问题。',
      text: '2026 年 6 月 1 日，国家广播电视总局部署开展微短剧有害低俗内容和侵权盗版专项治理，为期 2 个月，集中治理 8 个重点问题。',
    },
    {
      html: '八类问题里，前六类指向内容的低俗化与过度娱乐化，最后两类低俗片名与侵权盗版回扣了本报道的第二、三条线索。',
      text: '八类问题里，前六类指向内容的低俗化与过度娱乐化，最后两类低俗片名与侵权盗版回扣了本报道的第二、三条线索。',
    },
    {
      html: 'AI 短剧「泛滥」的原因是一边在传播端消费观众，一边在生产端偷走他人。',
      text: 'AI 短剧「泛滥」的原因是一边在传播端消费观众，一边在生产端偷走他人。',
    },
  ],
  items: [
    { no: '01', title: '涉儿童有害', note: '把低俗化的手伸向未成年人' },
    { no: '02', title: '软色情擦边', note: '用擦边封面与情节博取点击' },
    { no: '03', title: '拜金炫富', note: '把财富羞辱写成核心爽点' },
    { no: '04', title: '畸形婚恋观', note: '出轨、换亲成了固定配方' },
    { no: '05', title: '封建糟粕', note: '用等级与宿命包装冲突' },
    { no: '06', title: '暴力复仇', note: '以极端对抗替代叙事' },
    { no: '07', title: '低俗片名', note: '标题党在传播端的外化 · 见本章', linkBack: true },
    { no: '08', title: '侵权盗版', note: '换脸、洗稿、搬运 · 见线索一', linkBack: true },
  ],
  trackHtml:
    '治理实绩：2023 年专项治理共清理低俗、同质化微短剧 <b>35 万余集、2055 万余分钟</b>；2026 年以来，各平台每月拦截、下架违规微短剧近千部。',
  trackText:
    '治理实绩：2023 年专项治理共清理低俗、同质化微短剧 35 万余集、2055 万余分钟；2026 年以来，各平台每月拦截、下架违规微短剧近千部。',
};

export const PARAGRAPHS = [
  {
    type: 'paragraph',
    html: '同质化之外，还有低俗化。',
    text: '同质化之外，还有低俗化。',
    isChapterLead: true,
  },
  {
    type: 'paragraph',
    html:
      '当一条赛道挤满了同一套公式，抢夺观众注意力的方法就是：拜金炫富被写成「阶级逆袭」，畸形的婚恋观被包装成「人间真实」，暴力复仇顶替了情节推进，软色情擦边则被塞进片名与封面。',
    text:
      '当一条赛道挤满了同一套公式，抢夺观众注意力的方法就是：拜金炫富被写成「阶级逆袭」，畸形的婚恋观被包装成「人间真实」，暴力复仇顶替了情节推进，软色情擦边则被塞进片名与封面。',
  },
  {
    type: 'paragraph',
    html:
      '娱乐属性不是错，问题是当「爽」被算法量化成唯一的考核指标，娱乐就从消遣变成了倾销。创作者不再关注作品的内涵，而只希望能够在三秒内留住观众。',
    text:
      '娱乐属性不是错，问题是当「爽」被算法量化成唯一的考核指标，娱乐就从消遣变成了倾销。创作者不再关注作品的内涵，而只希望能够在三秒内留住观众。',
  },
  {
    type: 'paragraph',
    html: '在这套逻辑中迷失的，还包括没有分辨能力的未成年人。',
    text: '在这套逻辑中迷失的，还包括没有分辨能力的未成年人。',
  },
];

export const CALLIGRAPHY = {
  html: '侵权之外，算法偏好与批量生产的双重作用，<br>正将微短剧推入「越生产、越雷同」的恶性循环。',
  text: '侵权之外，算法偏好与批量生产的双重作用，正将微短剧推入「越生产、越雷同」的恶性循环。',
};

/* 原 ch2 的结案证据，按新结构移到低俗化章末尾；group 仍为 infringement。 */
export const PINBAR = {
  group: 'infringement',
  kicker: '本章结案证据',
  value: '证物 1-1 ~ 1-4 · 换脸 / 声音 / 洗稿',
  button: '把本章证据贴上线索板',
};

/* 原 ch2 的 next-lead，文案不改；target 改为新章节 id。 */
export const NEXT_LEAD = {
  kicker: '线索指向 · 第 2 站 / 共 5 站',
  html:
    '脸、声、创意都查完了，案子却更蹊跷了。<br>这些「偷」出来的剧，观众其实并不爱看。<br><b>那这条流水线到底图什么？</b><br>顺着产业链往下，寻找另一半答案。',
  text:
    '脸、声、创意都查完了，案子却更蹊跷了。这些「偷」出来的剧，观众其实并不爱看。那这条流水线到底图什么？顺着产业链往下，寻找另一半答案。',
  go: '前往线索二 · 复制的爽感 →',
  target: 'pleasure',
  href: '#pleasure',
  anchor: null,
};

const VULGAR = {
  meta: META,
  blocks: [REDLINE, ...PARAGRAPHS, { type: 'calligraphy', ...CALLIGRAPHY }, { type: 'pinbar', ...PINBAR }, { type: 'nextLead', ...NEXT_LEAD }],
  interactions: {
    redline: {
      autoExpand: true,
      toggleOpen: REDLINE.toggleOpen,
      toggleClose: REDLINE.toggleClose,
    },
  },
  evidence: {
    group: 'infringement',
    pinbar: PINBAR,
    nextLead: NEXT_LEAD,
    anchors: ['ev21', 'ev22', 'ev23', 'ev24'],
  },
};

export default VULGAR;
