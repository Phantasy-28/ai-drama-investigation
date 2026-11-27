/**
 * 证物 1-2 · 「同一张脸，九个剧本」—— 纯数据
 * 来源：_analysis/js/script-2.js（OF 数组，1174–1242 行）
 *       _analysis/html/homogeneous.html（实验说明与判词）
 * 图片只写 media key（src/assets/media.js 对接），不出现 URL。
 */

export const FACE_IMAGES = {
  styled: 'face-styled',
  plain: 'face-plain',
  cardPlain: 'face-card-plain',
};

export const OF = [
  { no: '01', drama: '《桃花簪》', role: '贪财好色 · 反派女配', imageKey: 'look-01', plainImageKey: 'face-card-plain' },
  { no: '02', drama: '《霸总隐婚》', role: '隐婚五年 · 替身新娘', imageKey: 'look-02', plainImageKey: 'face-card-plain' },
  { no: '03', drama: '《战神归来》', role: '五年后携子复仇', imageKey: 'look-03', plainImageKey: 'face-card-plain' },
  { no: '04', drama: '《豪门虐恋》', role: '契约婚姻 · 假戏真做', imageKey: 'look-04', plainImageKey: 'face-card-plain' },
  { no: '05', drama: '《复仇千金》', role: '真千金重回豪门', imageKey: 'look-05', plainImageKey: 'face-card-plain' },
  { no: '06', drama: '《弃妇翻身》', role: '豪门弃妇 · 隐忍反杀', imageKey: 'look-06', plainImageKey: 'face-card-plain' },
  { no: '07', drama: '《萌宝驾到》', role: '带球跑 · 五宝助攻', imageKey: 'look-07', plainImageKey: 'face-card-plain' },
  { no: '08', drama: '《穿书指南》', role: '穿越女配 · 拒当炮灰', imageKey: 'look-08', plainImageKey: 'face-card-plain' },
  { no: '09', drama: '《契约新娘》', role: '代嫁冲喜 · 逆袭主母', imageKey: 'look-09', plainImageKey: 'face-card-plain' },
];

export const FACE_COPY = {
  evidenceTitle: '证物 1-2 ｜ 互动实验 · 「同一张脸，九个剧本」：热门 AI 短剧主角面孔趋同实验',
  lead:
    '左边这张素颜脸，是 9 部热门 AI 短剧共用的「底模」。逐个点击右侧设定卡：它会先「上妆」成该剧主角，再当场卸妆——看看换剧之后，脸到底换没换。',
  note:
    '实验说明：9 张剧照均由同一张 AI 生成示意肖像（非真实人物）变换妆造与服饰而来，卸妆后露出的是同一张素颜底模。',
  stamp: '同一张脸',
  tagInitial: '素颜底模 · 尚未定妆',
  tagRoleTemplate: '{drama} · {role}',
  tagCleanTemplate: '{drama} · 卸妆后：仍是这张脸',
  verdictInitial:
    '请依次点击以上九个选项\n▸ 先记住这张素颜脸，再看它被 9 部剧轮流「借用」。',
  verdictProgressTemplate: '已比对 {n} / 9 部 —— {tail}',
  verdictTailEarly: '记住这张脸，接着点下一部。',
  verdictTailThree: '妆造换了一套又一套，底下的脸始终没动。',
  verdictComplete:
    '9 部剧 · 9 套妆造 · 卸完妆是同一张脸。观众记住的不是角色，而是这张被模板选中的脸——看完即忘，正是流水线的本意。',
  altStyled: 'AI 生成的短剧主角剧照（示意）',
  altPlain: '卸下妆造后的素颜模板脸（示意）',
  altCardTemplate: '{drama}主角剧照（AI 示意）',
  cardPlainAlt: '',
};

const FACE = {
  images: FACE_IMAGES,
  cards: OF,
  copy: FACE_COPY,
};

export default FACE;
