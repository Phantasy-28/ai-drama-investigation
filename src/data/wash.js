/**
 * 证物 1-4 · 被打劫的创意｜洗稿鉴定台
 *
 * 内容依据：参考页「被打劫的创意｜证据比对室」的四组检材。
 * 本文件只放资料：时间线、主线背景矩阵、两组人物关系、五段情节推进、
 * 选项与参考答案、结论与材料说明。交互状态全部留在 WashTest.vue。
 *
 * 计分：四题均以第一项为参考答案；得分 = 选中项与 answer 相同的题数，
 * 四题全中才是 4 / 4。参考页原脚本同样按这个方式累计。
 */

export const WASH_CASE = {
  novel: '《桃花马上请长缨》',
  drama: '《将军！夫人她请旨和离了》',
  aName: '宋惜惜',
  bName: '叶晚意',
};

/* ------------------------------------------------------------------ */
/* 文案                                                               */
/* ------------------------------------------------------------------ */

export const WASH_COPY = {
  /** 旧卡片元数据仍会读取这个字段，保留以免父级数据变成 undefined。 */
  evidenceTitle: '证物4｜互动实验·「处处相似的情节」·AI短剧与小说的情节鉴定',

  eyebrow: 'AI 短剧调查 / 01 侵权',
  benchKicker: '洗稿鉴定台 / EVIDENCE REVIEW',
  title: '一部「镜像短剧」的鉴定',
  subtitle: '当名字与身份被替换，故事还属于原来的创作者吗？',
  intro: [
    '《将军！夫人她请旨和离了》未经授权，其人物关系、情节逻辑与小说《桃花马上请长缨》前46章高度相似。被告辩称相似之处属于思想和通用情节。',
    '现在，请逐项查阅检材，作出你的判断。',
  ],
  introText:
    '《将军！夫人她请旨和离了》未经授权，其人物关系、情节逻辑与小说《桃花马上请长缨》前46章高度相似。被告辩称相似之处属于思想和通用情节。现在，请逐项查阅检材，作出你的判断。',

  countLabel: '已鉴定',
  progressLabel: '鉴定进度',
  sideA: '检材 A · 原作小说',
  sideB: '检材 B · 被诉短剧',
  focusLabel: '比对要点',
  relationHint: '点击任一人物，查看两部作品中对应的角色。',
  relationRoleLabel: '角色说明',
  scenePrev: '上一情节',
  sceneNext: '下一情节',
  prevTab: '← 上一检材',
  nextTab: '下一检材 →',
  submit: '提交鉴定意见',
  submitRemainingTemplate: '提交鉴定意见（还剩 {left} 项）',
  viewVerdict: '查看鉴定意见',
  selectedTemplate: '已记录：{choice}',
  verdictEyebrow: '裁判结果 · 档案公开',
  verdictStamp: '构成侵权',
  verdictHtml:
    '法院认定被诉短剧在主要人物关系、故事背景及情节推进等方面与原作构成实质性相似。',
  scorePrefix: '你的判断与本页设定的参考答案一致：',
  scoreSuffix: '。',
  scoreNote: '这并非法院逐项评分。',
  verdictNote:
    '著作权保护具有独创性的具体表达；公开发表在先也仅说明存在接触可能，不等于证实实际接触。',
  reset: '重新鉴定',
  materialNote:
    '材料说明：情节对照依据采访团队提供的作品梳理，本案用于理解实质性相似的判断，尚不能据此认定涉案短剧使用了AI。',
};

/* ------------------------------------------------------------------ */
/* 四组检材                                                           */
/* ------------------------------------------------------------------ */

export const WASH_TABS = [
  {
    id: 'timeline',
    no: '01',
    name: '时间线',
    subtitle: '谁在先，谁在后？',
    kind: 'timeline',
    timeline: [
      {
        side: 'a',
        label: '检材 A · 原作小说',
        date: '2023 年末',
        text: '《桃花马上请长缨》公开发表。',
        note: '2024年登顶多个网文平台榜单。',
      },
      {
        side: 'b',
        label: '检材 B · 被诉短剧',
        date: '2024 年 7 月',
        text: '《将军！夫人她请旨和离了》上线。',
        note: '晚于原作公开发表。',
      },
    ],
    focus: '原作已公开传播，被告是否具备接触原作的客观条件？',
    question: '被告有机会接触原作吗？',
    options: [
      { value: 'possible', label: '存在可能' },
      { value: 'impossible', label: '不存在可能' },
    ],
    answer: 'possible',
  },
  {
    id: 'background',
    no: '02',
    name: '主线背景',
    subtitle: '比对人物身世与故事起点',
    kind: 'matrix',
    matrix: {
      head: ['比对项', '原作 · 宋惜惜', '短剧 · 叶晚意'],
      rows: [
        {
          label: '家世',
          a: '镇北侯府嫡女',
          b: '平南王府千金',
          same: false,
        },
        {
          label: '父兄',
          a: '父亲与6位兄长战死沙场',
          b: '父亲与4位兄长战死沙场',
          same: false,
        },
        {
          label: '变故',
          a: '家人遭西京探子灭门',
          b: '家人遭北疆探子灭门',
          same: false,
        },
        {
          label: '婚姻',
          a: '婚后丈夫出征，守候一年等来另娶平妻',
          b: '婚后丈夫出征，守候一年等来另娶平妻',
          same: true,
        },
      ],
    },
    focus: '除了家族称谓、兄长人数和敌国名称，两位女主的身世与遭遇还有哪些不同？',
    question: '主线背景的相似程度？',
    options: [
      { value: 'similar', label: '高度相似' },
      { value: 'generic', label: '通用设定' },
    ],
    answer: 'similar',
  },
  {
    id: 'relations',
    no: '03',
    name: '人物关系',
    subtitle: '比对核心角色及关系',
    kind: 'relations',
    focus: '姓名发生了改变，角色身份与人物之间的关系是否发生改变？',
    question: '人物关系的相似程度？',
    options: [
      { value: 'similar', label: '高度相似' },
      { value: 'generic', label: '通用设定' },
    ],
    answer: 'similar',
  },
  {
    id: 'plot',
    no: '04',
    name: '情节推进',
    subtitle: '比对具体冲突及其组合',
    kind: 'plot',
    focus:
      '单独的婚姻冲突可能是常见素材，但多个具体情节、人物反应与冲突设计的组合是否仍高度相似？',
    question: '情节设计的相似程度？',
    options: [
      { value: 'similar', label: '高度相似' },
      { value: 'generic', label: '通用情节' },
    ],
    answer: 'similar',
  },
];

/* ------------------------------------------------------------------ */
/* 人物关系网                                                         */
/* ------------------------------------------------------------------ */

/**
 * 节点坐标沿用参考页的 400 × 250 结构，画布向右加宽到 420，给“支持另娶”留标注位；
 * 两张网结构一致，只换姓名与色彩。
 * role 序号对应 roleDetails，点任一张网中的节点，两张网的同序号节点会一起高亮。
 */
export const WASH_RELATION = {
  viewBox: '0 0 420 250',
  sides: {
    a: {
      label: '检材 A · 小说',
      names: ['宋惜惜', '战北望', '易昉', '宝珠', '战家老夫人'],
    },
    b: {
      label: '检材 B · 被诉短剧',
      names: ['叶晚意', '周崇武', '肖玉红', '桐儿', '周家老夫人'],
    },
  },
  nodes: [
    { role: 0, x: 80, y: 108, roleLabel: '将门孤女 · 原配' },
    { role: 1, x: 320, y: 108, roleLabel: '出征将军' },
    { role: 2, x: 320, y: 212, roleLabel: '当朝第一女将' },
    { role: 3, x: 80, y: 212, roleLabel: '贴身丫鬟' },
    { role: 4, x: 320, y: 30, roleLabel: '将军之母' },
  ],
  roleDetails: [
    '原配：将门孤女，面对丈夫另娶决定和离。',
    '丈夫：出征一年，求娶女将为平妻。',
    '第一女将：丈夫求娶的平妻。',
    '贴身丫鬟：侍奉女主。',
    '老夫人：支持儿子另娶。',
  ],
  links: [
    'M140 108H260',
    'M320 57V81',
    'M320 135V185',
    'M80 135V185',
    'M140 119L260 196',
  ],
  supportPath: 'M388 30H402V212H388',
  labels: [
    { text: '夫妻', x: 200, y: 100 },
    { text: '母子', x: 312, y: 74, anchor: 'end' },
    { text: '求娶平妻', x: 310, y: 165, anchor: 'end' },
    { text: '侍奉', x: 88, y: 165, anchor: 'start' },
    { text: '婚姻冲突', x: 200, y: 150 },
    { text: '支持另娶', x: 410, y: 121, rotate: -90 },
  ],
};

/* ------------------------------------------------------------------ */
/* 情节推进：五段可前后切换                                           */
/* ------------------------------------------------------------------ */

export const WASH_PLOT_STEPS = [
  {
    id: 'wedding',
    no: '01',
    title: '新婚出征',
    a: '战北望承诺永不纳妾，婚后出征。',
    b: '周崇武新婚之夜离家出征。',
  },
  {
    id: 'merit',
    no: '02',
    title: '军功求娶',
    a: '苦等一年，宋惜惜得知丈夫以军功求娶易昉为平妻。',
    b: '苦等一年，叶晚意得知丈夫以军功求娶肖玉红为平妻。',
  },
  {
    id: 'dowry',
    no: '03',
    title: '嫁妆之争',
    a: '战家支持另娶，打算动用宋惜惜的财产筹办婚事。',
    b: '周家支持另娶，打算用叶晚意的嫁妆作为聘礼。',
  },
  {
    id: 'divorce',
    no: '04',
    title: '请旨和离',
    a: '宋惜惜请旨和离，战北望却质问她是否要撤销自己的赐婚。',
    b: '叶晚意请旨和离，周崇武却质问她是否要撤销自己的赐婚。',
  },
  {
    id: 'confront',
    no: '05',
    title: '平妻对峙',
    a: '易昉质问宋惜惜是否愿意与自己共同生活。',
    b: '肖玉红询问叶晚意是否愿意与自己和平共处。',
  },
];

export const WASH_TOTAL = WASH_TABS.length;

const WASH = {
  case: WASH_CASE,
  copy: WASH_COPY,
  tabs: WASH_TABS,
  relation: WASH_RELATION,
  plot: WASH_PLOT_STEPS,
  total: WASH_TOTAL,
};

export default WASH;
