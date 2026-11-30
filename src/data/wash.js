/**
 * 证物 1-4 · 洗稿鉴定台（四组检材）—— 纯数据
 * 来源：_analysis/html/homogeneous.html（检材原文）
 *       _analysis/js/script-2.js（1452–1500 行，判定 / 盖章 / 结果文案）
 * 不改写任何检材文字、数字与法院结论。
 */

export const WASH_GROUPS = [
  {
    id: 'timeline',
    no: '①',
    name: '时间线',
    hint: '先比对：谁在先，谁在后？',
    left: {
      side: '检材 A · 小说',
      text: '2023 年底首发；2024 年登顶七猫、咪咕阅读等多平台榜单；同名正版短剧播放量超 5.7 亿。',
    },
    right: {
      side: '检材 B · 被诉短剧',
      text: '2024 年 7 月开机上线——晚于小说登顶榜单。',
    },
    keyPoint:
      '比对要点：接触可能性：作品公开发表时间是否早于被诉短剧开机；首发平台、榜单成绩与播放量构成可接触的客观基础。',
    question: '被告有机会接触原作吗？',
    options: [
      { value: 'yes', label: '接触过' },
      { value: 'no', label: '没有接触' },
    ],
    answer: 'yes',
    courtLabel: '构成重合',
  },
  {
    id: 'background',
    no: '②',
    name: '主线背景',
    hint: '比对两部作品的故事起点',
    left: {
      side: '检材 A · 小说',
      text: '女将军战功赫赫，却请旨和离，离开侯府后重获新生。',
    },
    right: {
      side: '检材 B · 被诉短剧',
      text: '同为「女将军请旨和离、重获新生」的主线开局，背景设定一一对应。',
    },
    keyPoint:
      '比对要点：主线背景：故事起点、人物处境与核心冲突是否被整体移植，而非仅借用「女将军和离」这一公有领域题材。',
    question: '主线背景的相似程度？',
    options: [
      { value: 'yes', label: '构成重合' },
      { value: 'no', label: '只是巧合' },
    ],
    answer: 'yes',
    courtLabel: '构成重合',
  },
  {
    id: 'characters',
    no: '③',
    name: '人物关系',
    hint: '比对核心人物配置',
    left: {
      side: '检材 A · 小说',
      text: '女将军、侯门丈夫、家族亲眷构成核心关系网。',
    },
    right: {
      side: '检材 B · 被诉短剧',
      text: '关键人物均能在小说中找到逐个对应的角色。',
    },
    keyPoint:
      '比对要点：人物关系：核心角色配置、身份与相互关系能否逐一对应，人物设置的具体选择是否属于独创性表达。',
    question: '人物关系的相似程度？',
    options: [
      { value: 'yes', label: '构成重合' },
      { value: 'no', label: '只是巧合' },
    ],
    answer: 'yes',
    courtLabel: '构成重合',
  },
  {
    id: 'plot',
    no: '④',
    name: '情节推进',
    hint: '比对情节的选择与编排',
    left: {
      side: '检材 A · 小说',
      text: '前 46 章的情节序列与转折节奏，是作者的具体编排。',
    },
    right: {
      side: '检材 B · 被诉短剧',
      text: '情节逻辑与小说前 46 章的序列高度雷同，推进节奏一致。',
    },
    keyPoint:
      '比对要点：情节编排：前 46 章的情节序列、转折节奏与取舍安排是否被再现——著作权保护的是「选择、编排与表达」。',
    question: '情节推进的相似程度？',
    options: [
      { value: 'yes', label: '构成重合' },
      { value: 'no', label: '只是巧合' },
    ],
    answer: 'yes',
    courtLabel: '构成重合',
  },
];

export const WASH_COPY = {
  evidenceTitle: '案件回顾 · 洗稿鉴定台：',
  leadHtml:
    '下面四组检材，左边是小说《桃花马上请长缨》，右边是短剧《将军！夫人她请旨和离了》。请你充当法官，逐组对比，<b>判断到底是侵权还是只是巧合？</b>',
  leadText:
    '下面四组检材，左边是小说《桃花马上请长缨》，右边是短剧《将军！夫人她请旨和离了》。请你充当法官，逐组对比，判断到底是侵权还是只是巧合？',
  judgedMark: '已比对',
  submitRemainingTemplate: '提交鉴定意见（还剩 {left} 组未判）',
  submitReady: '提交鉴定意见',
  submitDone: '鉴定意见已提交',
  verdictQuestion: '根据这些材料的比对，你认为被告的行为是否构成侵权呢？',
  verdictHtml:
    '主审法官做出判决：“判断侵权不需要文字内容的逐一核对，如若其提取并再现了原作的独创性核心便可判定为侵权。因而，种种证据表明被告构成了侵权。”',
  verdictText:
    '主审法官做出判决：“判断侵权不需要文字内容的逐一核对，如若其提取并再现了原作的独创性核心便可判定为侵权。因而，种种证据表明被告构成了侵权。”',
  scoreTemplate: '你的鉴定，和法院一致的有 <b>{agree} / {total}</b> 项。',
};

const WASH = {
  groups: WASH_GROUPS,
  copy: WASH_COPY,
};

export default WASH;
