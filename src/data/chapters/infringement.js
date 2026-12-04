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
  chapter: '二',
  eyebrow: '第二章 · 换脸、偷声、洗稿',
  title: '二、换脸、偷声、洗稿：谁在盗用他们的脸和声音',
  originalTitle: '除了你的面容，你的声音，甚至你的创意都岌岌可危......',
  subtitle: '除了你的面容，你的声音，甚至你的创意都岌岌可危......',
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
    no: '2.1',
    title: '被偷走的脸：一条明码标价的买脸产业链',
    tag: '换脸',
    eyebrow: null,
    evidenceNo: '证物 1-2',
    anchor: 'ev22',
    evidenceTitle: FACE_COPY.evidenceTitle,
    state: CARD_STATE,
    paragraphs: [
      {
        html: '侵权的背后是一条仍处于灰色地带的买脸产业链：',
        text: '侵权的背后是一条仍处于灰色地带的买脸产业链：',
      },
      {
        html:
          '调研显示，AI 短剧收购素人肖像的价格普遍在 <b>200–500 元 / 年</b>，最低百元即可买断；有从业者经中介平台 <b>3 天卖出 7 次肖像权，收入近 2500 元</b>。',
        text:
          '调研显示，AI 短剧收购素人肖像的价格普遍在 200–500 元 / 年，最低百元即可买断；有从业者经中介平台 3 天卖出 7 次肖像权，收入近 2500 元。',
      },
      {
        html:
          '然而，买脸合同大多暗藏陷阱。<br>普通人一旦签约，面部形象就会被无底线授权，可随意用于各类角色、在多渠道传播。',
        text:
          '然而，买脸合同大多暗藏陷阱。\n普通人一旦签约，面部形象就会被无底线授权，可随意用于各类角色、在多渠道传播。',
      },
    ],
  },
  {
    id: 'voice',
    order: 2,
    no: '2.2',
    title: '【互动】被克隆的声音：1.98 元就能永久克隆',
    tag: '声音',
    eyebrow: '（2）被克隆的声音',
    evidenceNo: '证物 1-3',
    anchor: 'ev23',
    evidenceTitle: VOICE_COPY.evidenceTitle,
    state: CARD_STATE,
    paragraphs: [
      {
        html: '如今，AI 配音技术已经可以精准复刻出演员的音色、语气甚至呼吸感。',
        text: '如今，AI 配音技术已经可以精准复刻出演员的音色、语气甚至呼吸感。',
      },
      {
        html:
          '2026年7月27日，有网友发布视频称，在一部AI短剧中，用户发现角色面部建模与虞书欣本人五官特征高度相似，配音也非简单模仿，而是直接合成其独特声线，听着“就是虞书欣本人的声音”。',
        text:
          '2026年7月27日，有网友发布视频称，在一部AI短剧中，用户发现角色面部建模与虞书欣本人五官特征高度相似，配音也非简单模仿，而是直接合成其独特声线，听着“就是虞书欣本人的声音”。',
      },
      {
        html:
          '中国新闻网《民生调查局》调查发现：在电商平台花<b>1.98元</b>就能永久克隆一个明星的声音，仿真度足以以假乱真。而被侵权的明星深陷困扰，下单的消费者也难以维权。',
        text:
          '中国新闻网《民生调查局》调查发现：在电商平台花1.98元就能永久克隆一个明星的声音，仿真度足以以假乱真。而被侵权的明星深陷困扰，下单的消费者也难以维权。',
      },
      {
        html: '越来越多的案例表明，AI 短剧已经将侵权的触手伸向你的声音......',
        text: '越来越多的案例表明，AI 短剧已经将侵权的触手伸向你的声音......',
      },
    ],
  },
  {
    id: 'wash',
    order: 3,
    no: '2.3',
    title: '【互动】被打劫的创意：小说被AI短剧偷走的情节',
    tag: '洗稿',
    eyebrow: '（3）被打劫的创意',
    evidenceNo: '证物 1-4',
    anchor: 'ev24',
    evidenceTitle: WASH_COPY.evidenceTitle,
    state: CARD_STATE,
    paragraphs: [
      {
        html: '脸和声音的侵权尚且可辨认，AI对人类创意的打劫可谓悄无声息。',
        text: '脸和声音的侵权尚且可辨认，AI对人类创意的打劫可谓悄无声息。',
      },
      {
        html:
          'AI 剧本生成的底层逻辑，是通过批量抓取网文、真人短剧的核心剧情框架，再简单替换人名、背景、职业设定完成所谓的“改编”。',
        text:
          'AI 剧本生成的底层逻辑，是通过批量抓取网文、真人短剧的核心剧情框架，再简单替换人名、背景、职业设定完成所谓的“改编”。',
      },
      {
        html: '2025 年 10 月，一起「镜像短剧」案的判决引发了人们对于洗稿鉴定标准的讨论。',
        text: '2025 年 10 月，一起「镜像短剧」案的判决引发了人们对于洗稿鉴定标准的讨论。',
        emphasis: true,
      },
    ],
    caseFile: {
      tag: '典型案例 · 档案编号 B-04',
      title: '《将军！夫人她请旨和离了》：一部「镜像短剧」的洗稿鉴定',
      paragraphs: [
        {
          html:
            '小说《桃花马上请长缨》2023 年底首发，2024 年登顶七猫、咪咕阅读等多平台榜单，同名正版短剧播放量超 5.7 亿。同年 7 月，权利方发现：短剧《将军！夫人她请旨和离了》的情节逻辑、关键人物，与小说前 46 章高度雷同。',
          text:
            '小说《桃花马上请长缨》2023 年底首发，2024 年登顶七猫、咪咕阅读等多平台榜单，同名正版短剧播放量超 5.7 亿。同年 7 月，权利方发现：短剧《将军！夫人她请旨和离了》的情节逻辑、关键人物，与小说前 46 章高度雷同。',
        },
        {
          html: '被告辩称：“相似的只是思想和通用情节。”',
          text: '被告辩称：“相似的只是思想和通用情节。”',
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
  html: '当技术可以复制人类的一切时，我们该何去何从？',
  text: '当技术可以复制人类的一切时，我们该何去何从？',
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
