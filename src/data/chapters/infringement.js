/**
 * 01 侵权温床 · 同质化内容（hub + 三张并列卡）—— 纯数据
 * 来源：_analysis/html/homogeneous.html 与 _analysis/js/script-2.js（OF / 盲测 / 洗稿）
 * 本章没有 pinbar；「本章结案证据」按新结构放在 02 低俗化章末尾（vulgar.js）。
 */

import { FACE_COPY } from '../face.js';
import { VOICE_COPY } from '../voice.js';
import { WASH_COPY } from '../wash.js';

export const META = {
  id: 'homogeneous',
  chapter: '01',
  eyebrow: 'CHAPTER 01 · 线索一',
  title: 'AI 短剧的侵权温床 · 同质化内容',
  originalTitle: '隐形的侵权：看不见的「偷盗」路径',
  subtitle: '隐形的侵权：看不见的「偷盗」路径',
  leadHtml: '最初登记的那张照片，只是开始。<br>顺着它往下查<br><b>被偷走的，远不止一张脸。</b>',
  leadText: '最初登记的那张照片，只是开始。顺着它往下查 被偷走的，远不止一张脸。',
};

const CARD_STATE = {
  locked: '封存中',
  available: '准予查证',
  done: '已归档',
};

export const CARDS = [
  {
    id: 'face',
    order: 1,
    no: '01',
    title: '同一张脸',
    tag: '换脸',
    eyebrow: null,
    evidenceNo: '证物 1-2',
    anchor: 'ev22',
    evidenceTitle: FACE_COPY.evidenceTitle,
    state: CARD_STATE,
    paragraphs: [
      {
        html: '侵权的背后隐藏着一条成熟的「买脸」产业链。',
        text: '侵权的背后隐藏着一条成熟的「买脸」产业链。',
      },
      {
        html:
          '调研显示，AI 短剧收购素人肖像的价格普遍在 <b>200–500 元 / 年</b>，最低百元即可买断；有从业者经中介平台 <b>3 天卖出 7 次肖像权，收入近 2500 元</b>。',
        text:
          '调研显示，AI 短剧收购素人肖像的价格普遍在 200–500 元 / 年，最低百元即可买断；有从业者经中介平台 3 天卖出 7 次肖像权，收入近 2500 元。',
      },
      {
        html:
          '这些合同大多暗藏陷阱：合同里仅笼统标注「用于 AI 内容创作」，却不限定使用范围、角色类型与传播渠道。普通人签下的，可能是一份「无底线授权」。',
        text:
          '这些合同大多暗藏陷阱：合同里仅笼统标注「用于 AI 内容创作」，却不限定使用范围、角色类型与传播渠道。普通人签下的，可能是一份「无底线授权」。',
      },
    ],
  },
  {
    id: 'voice',
    order: 2,
    no: '02',
    title: '被克隆的声音',
    tag: '声音',
    eyebrow: '（2）被克隆的声音',
    evidenceNo: '证物 1-3',
    anchor: 'ev23',
    evidenceTitle: VOICE_COPY.evidenceTitle,
    state: CARD_STATE,
    paragraphs: [
      {
        html: 'AI 配音技术已经可以精准复刻演员的音色、语气甚至呼吸感，而这些复刻多未获得授权。',
        text: 'AI 配音技术已经可以精准复刻演员的音色、语气甚至呼吸感，而这些复刻多未获得授权。',
      },
      {
        html: '虞书欣等艺人的声线曾被曝遭 AI 短剧克隆。',
        text: '虞书欣等艺人的声线曾被曝遭 AI 短剧克隆。',
      },
      {
        html:
          '一些平台甚至推出 <b>1.98 元</b> 克隆明星声音的服务，可随意切换情绪、拼接生成从未说过的语句。',
        text: '一些平台甚至推出 1.98 元 克隆明星声音的服务，可随意切换情绪、拼接生成从未说过的语句。',
      },
    ],
  },
  {
    id: 'wash',
    order: 3,
    no: '03',
    title: '被打劫的创意',
    tag: '洗稿',
    eyebrow: '（3）被打劫的创意',
    evidenceNo: '证物 1-4',
    anchor: 'ev24',
    evidenceTitle: WASH_COPY.evidenceTitle,
    state: CARD_STATE,
    paragraphs: [
      {
        html: '如果说脸和声是具象的偷盗，剧情侵权却是抽象的「创意打劫」。',
        text: '如果说脸和声是具象的偷盗，剧情侵权却是抽象的「创意打劫」。',
      },
      {
        html:
          'AI 剧本生成的底层逻辑，是批量抓取网文、真人短剧的核心剧情框架，替换人名、背景、职业设定后「改头换面」。',
        text:
          'AI 剧本生成的底层逻辑，是批量抓取网文、真人短剧的核心剧情框架，替换人名、背景、职业设定后「改头换面」。',
      },
      {
        html:
          '好在司法已经追上一步：2025 年 10 月，一起「镜像短剧」案的判决，第一次把<b>洗稿的鉴定标准</b>写得清清楚楚。',
        text:
          '好在司法已经追上一步：2025 年 10 月，一起「镜像短剧」案的判决，第一次把洗稿的鉴定标准写得清清楚楚。',
      },
    ],
    caseFile: {
      tag: '典型案例 · 档案编号 B-04 · 判决已生效',
      title: '《将军！夫人她请旨和离了》：一部「镜像短剧」的洗稿鉴定',
      paragraphs: [
        {
          html:
            '小说《桃花马上请长缨》2023 年底首发，2024 年登顶七猫、咪咕阅读等多平台榜单，同名正版短剧播放量超 5.7 亿。同年 7 月，权利方发现：短剧《将军！夫人她请旨和离了》的情节逻辑、关键人物，与小说前 46 章高度雷同。',
          text:
            '小说《桃花马上请长缨》2023 年底首发，2024 年登顶七猫、咪咕阅读等多平台榜单，同名正版短剧播放量超 5.7 亿。同年 7 月，权利方发现：短剧《将军！夫人她请旨和离了》的情节逻辑、关键人物，与小说前 46 章高度雷同。',
        },
        {
          html:
            '被告辩称「相似的只是思想和通用情节」。主审法官写进判决理由的回应，正是 AI 洗稿时代最重要的鉴定标准：<b>判断侵权的关键，是看是否提取并再现了原作的独创性核心，而非逐字比对。</b>',
          text:
            '被告辩称「相似的只是思想和通用情节」。主审法官写进判决理由的回应，正是 AI 洗稿时代最重要的鉴定标准：判断侵权的关键，是看是否提取并再现了原作的独创性核心，而非逐字比对。',
        },
      ],
    },
  },
];

export const FLOW = {
  order: ['face', 'voice', 'wash'],
  unlock: { face: [], voice: ['face'], wash: ['voice'] },
  closeLabel: '回到卷宗 →',
  completeLabel: '已归档',
};

export const CALLIGRAPHY = {
  html: '技术可以复制脸和声音，<br>复制不了的，是授权、署名，与人的尊严。',
  text: '技术可以复制脸和声音，复制不了的，是授权、署名，与人的尊严。',
};

const INFRINGEMENT = {
  meta: META,
  cards: CARDS,
  flow: FLOW,
  calligraphy: CALLIGRAPHY,
  blocks: [
    { type: 'hubCards', cardIds: ['face', 'voice', 'wash'] },
    { type: 'calligraphy', html: CALLIGRAPHY.html, text: CALLIGRAPHY.text },
  ],
  interactions: {
    hub: FLOW,
    face: { module: 'face', anchor: 'ev22' },
    voice: { module: 'voice', anchor: 'ev23' },
    wash: { module: 'wash', anchor: 'ev24' },
  },
  evidence: {
    group: 'infringement',
    pinbarIn: 'vulgar',
    anchors: ['ev21', 'ev22', 'ev23', 'ev24'],
  },
};

export default INFRINGEMENT;
