/**
 * 案件导览（intake）—— 纯数据
 *
 * FIX-H 页面顺序：
 *   kicker → 警示说明（#before-title）→ 报案标题 → 庭审入口
 *   → 举报标题 → 七海案记录（证物 1-1）→ 证物后文案 → 下一幕 CTA。
 *
 * 证物 1-1 的双图对比与两段视频统一走 `newMedia.intake`；
 * 这里的 mediaKey / posterKey 与 src/assets/new/media.js 的键一一对应。
 * 证物区保留 ev21 锚点，拼板在静态阅读里的深度链接仍然有效。
 *
 * 说明：JUDGE / JUDGE_ENTRY 保留给庭审组件与旧庭审入口使用，
 * 本页不再渲染这两个导出。
 */

export const META = {
  id: 'intake',
  chapter: '',
  eyebrow: 'Case Intake · 案件导览',
  title: '报案：AI短剧换脸侵权案',
  lead: '',
};

/** 章节头警示说明（#before-title，独立一句，不并入正文，按普通小字呈现）。 */
export const ALERT = '仅2026年上半年，就有数十位艺人被曝遭AI换脸、融脸侵权';

/** 提前的庭审入口卡。 */
export const COURT_ENTRY = {
  title: '接下来，请沉浸式体验法庭宣判',
  lines: [
    '我们接到一起案件，有人在不知情的情况下“出演”了一部短剧',
    '现在，你需要扮演法官，沉浸式体验案件审理全程',
  ],
  hint: '（也可以直接下滑，继续探索）',
  button: '穿 上 法 袍',
};

/** 旧报告标题 / lead：现在位于庭审入口之后。 */
export const REPORT = {
  title: '举报：一张脸，演了一部她不知道的戏',
  lead: '报案人称她的脸也被偷了',
};

export const RECORD_1 = {
  type: 'caseFile',
  id: 'record-1',
  tag: '案情登记',
  title: '一张 38 个赞的汉服照，成了短剧里的反派「何掌柜」',
  paragraphs: [
    {
      text:
        '商业模特七海（化名）发布在社交平台上的汉服装造照，只有38个赞，却被AI短剧《桃花簪》直接盗用，生成了剧中虐待女性与动物的反派“何掌柜”，该剧播放热度超4000万。',
    },
    {
      text:
        '评论区有人认出她的五官，质疑她「怎么接这种角色」，合作的品牌方也来询问情况。',
    },
    {
      text:
        '此后三个月，她没有接到一单商拍，反而承受了无端的指责与网暴。虽然该短剧在引起风波后迅速下架，但平台只以“AI 短剧生成链条长、侵权识别难”为由，解释审核拦截的局限性。',
    },
  ],
};

/** 证物 1-1：双图拖动分割线 + 两段证物视频；媒体键对应 newMedia.intake。 */
export const EVIDENCE_1 = {
  anchor: 'ev21',
  eyebrow: '（1）被偷走的脸',
  lead: '收集的证据记录在这里。',
  title: '证物 1-1 ｜ 取证记录：一张脸被「偷走」的过程',
  frames: [
    {
      mediaKey: 'fictionalSelf',
      alt: '虚构演绎的本人形象：身穿白色短袖与深色长裤的全身照',
      label: '虚构本人',
    },
    {
      mediaKey: 'fictionalVillain',
      alt: '虚构演绎的剧中反派「何掌柜」：汉服装扮的全身照',
      label: '虚构反派',
    },
  ],
  note: '情境化 AI 演绎 · 非真实素材',
  videos: [
    {
      id: 'broom',
      mediaKey: 'broomVideo',
      posterKey: 'broomPoster',
      caption: '她用扫帚惊吓小动物',
    },
    {
      id: 'hit',
      mediaKey: 'hitVideo',
      posterKey: 'hitPoster',
      caption: '打人动作',
    },
  ],
};

/** 证物之后逐段保留的正文。 */
export const FOLLOWUP = [
  '七海去追责，等来的却只有平台一句「剧已下架」。',
  'AI 短剧换脸维权难，难不在发现侵权，而在证明侵权。',
  '从素材到成片要过多少道手，一张脸、一段声音、一个故事就可能在哪一步被替换？',
  '不看清这条制作链条，连证据该去哪里找都不知道。',
  '接下来，我们就顺着这条生产线查进去：一部 AI 短剧究竟是怎么造出来的，侵权又能发生在哪些环节？',
];

/** 末尾 CTA。target 即 useSceneNav().completeAndGo 的目标幕。 */
export const NEXT_CTA = {
  label: '进入 01 侵权 →',
  target: 'homogeneous',
};

/** 兼容旧庭审入口 / 庭审组件的数据别名；页面本身使用 COURT_ENTRY。 */
export const JUDGE_ENTRY = COURT_ENTRY;

export const JUDGE = {
  close: '✕ 退出庭审',
  scenes: {
    read: {
      k: '阅卷 · 法官手册',
      lead: '判案之前，先读读法官手册。',
      cover: {
        titleHtml: '法<br>官<br>手<br>册',
        tap: '点击翻阅',
        tapMore: '再翻一条（{n}/3）',
        tapDone: '法官手册 已读完',
      },
      laws: [
        {
          no: '第一条',
          text: '《民法典》第一千零一十九条；「任何组织或者个人不得以信息技术手段伪造等方式侵害他人的肖像权。」',
          fullText: '第一条　《民法典》第一千零一十九条；「任何组织或者个人不得以信息技术手段伪造等方式侵害他人的肖像权。」',
        },
        {
          no: '第二条',
          text: '《互联网信息服务深度合成管理规定》；「用深度合成技术处理他人人脸，应当取得被合成者的单独同意。」',
          fullText: '第二条　《互联网信息服务深度合成管理规定》；「用深度合成技术处理他人人脸，应当取得被合成者的单独同意。」',
        },
        {
          no: '第三条',
          text: '平台的注意义务；明知或应知侵权内容而不采取必要措施的平台，与侵权者承担连带责任。',
          fullText: '第三条　平台的注意义务；明知或应知侵权内容而不采取必要措施的平台，与侵权者承担连带责任。',
        },
      ],
      court: '本庭开庭',
    },
    evidence: {
      k: '第一幕 · 呈证',
      lead: '点击证据，把它放上证物台。',
      standEmpty: '证物台 · 空',
      deck: [
        {
          no: '证物一 · 换脸对比图',
          sub: '原告生活照 × 剧中角色截图',
          voice: '原告的声音：这是我。可我从来没演过这部戏。',
        },
        {
          no: '证物二 · 合成素材后台记录',
          sub: '素材上传记录 · 模型调用日志 · 合成任务编号',
          voice: '技术鉴定的声音：素材从哪来、经过谁的手，都查得到。',
        },
        {
          no: '证物三 · 被告答辩状',
          sub: '「未输入指向性指令，不应由我们负责」',
          voice: '被告：AI 只是偶然撞脸，我们没有输入任何指向性指令，不该由我们负责！',
        },
      ],
      next: '证据呈堂完毕 · 开始审议',
    },
    rule1: {
      k: '第二幕 · 裁决一',
      report: {
        tag: '鉴定报告',
        html: '法院采信：公众可识别出指向原告的面部特征<br>合成素材来源：<b>可溯至原告公开肖像</b>',
        text: '法院采信：公众可识别出指向原告的面部特征；合成素材来源：可溯至原告公开肖像',
        note: '以上为判决认定要点，本报道不自行测算相似度数值；出处见页末证据清单。',
      },
      question: '被告的「AI 偶然撞脸」抗辩，是否成立？',
      options: [
        { label: '成立，技术无罪', pick: 'wrong' },
        { label: '不成立', pick: 'right' },
      ],
      responses: {
        wrong:
          '在真实的庭审里，被告坚持认为自己无罪。但法官查证了公众可识别性与一条可溯的合成素材路径。「偶然」解释不了这两样东西，因此抗辩没有被采纳。',
        right:
          '你的判断，和法院一致。被告口中简单的「偶然」，解释不了公众可识别性与可溯的合成素材路径。',
      },
      mergeHtml: '法院认定：未经原告许可，以深度合成技术伪造他人肖像。<b>制作方构成肖像权侵害。</b>',
      mergeText: '法院认定：未经原告许可，以深度合成技术伪造他人肖像。制作方构成肖像权侵害。',
      next: '继续审议',
    },
    rule2: {
      k: '第二幕 · 裁决二',
      report: {
        tag: '平台审查记录',
        html: '该剧上线期间，平台未进行任何深度合成内容核验。',
        text: '该剧上线期间，平台未进行任何深度合成内容核验。',
      },
      question: '播出方是否应当承担责任？',
      options: [
        { label: '平台只是渠道，无责', pick: 'wrong' },
        { label: '未尽审查义务，有责', pick: 'right' },
      ],
      responses: {
        wrong:
          '平台在庭审里也主张自己无罪。但查证审查记录之后，却看见这部 AI 短剧上线全程，没有历经任何一次核验。渠道，不是免责金牌。',
        right:
          '你的判断，和法院一致。渠道不是免责金牌——在这部 AI 短剧上线的全过程里，平台从未对它进行一次核验。',
      },
      mergeHtml: '法院认定：播出方未尽审查义务——<b>构成共同侵权。</b>',
      mergeText: '法院认定：播出方未尽审查义务——构成共同侵权。',
      next: '退庭宣判',
    },
    verdict: {
      k: '第三幕 · 宣判',
      gavel: '点击法槌',
      stamp: '判决生效',
      paper: [
        '判决如下：',
        '一、被告向原告公开致歉；',
        '二、被告赔偿原告经济损失。',
      ],
      date: '2026 年 3 月 20 日 · 北京互联网法院　判决已生效。',
      sign: '审判长：——你',
    },
    end: {
      rulesHtml:
        '可识别性成立，侵权即成立；<br>技术中立不等于责任豁免；<br>平台参与分发与获益，负有主动审查义务；<br>赔偿需要按获利与情节酌定。',
      rulesText:
        '可识别性成立，侵权即成立；技术中立不等于责任豁免；平台参与分发与获益，负有主动审查义务；赔偿需要按获利与情节酌定。',
      lines: ['你落了槌。', '可判决生效之后，登记处的举报，却接连不断……'],
      button: '进入 01 侵权 →',
    },
  },
};

export default {
  meta: META,
  alert: ALERT,
  courtEntry: COURT_ENTRY,
  report: REPORT,
  record: RECORD_1,
  evidence: EVIDENCE_1,
  followup: FOLLOWUP,
  next: NEXT_CTA,
  judge: JUDGE,
};
