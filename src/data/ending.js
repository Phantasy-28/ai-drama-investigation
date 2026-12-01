/**
 * 结案陈词 —— 纯数据
 * 来源：_analysis/html/_ending.html 与 _analysis/js/script-2.js（1500–1548 行）
 *
 * 本节只保留结案陈词；其后的归档、登记环节已按定稿移除，
 * 页面在陈词之后自然结束（footer / 下一站由 SceneFooter 负责）。
 */

export const VERDICT = {
  ornament: '—— 结 案 陈 词 ——',
  lines: [
    { text: 'AI 从来不是洪水猛兽。' },
    { text: '乱象的根源，是技术的滥用与规则的滞后。' },
    { text: '技术的终极意义，从来都是让更多好故事被看见，' },
    { text: '让创作者的劳动更有价值，' },
    { text: '而不是让创作变成流水线生意。' },
    { text: '守住人的价值、创意的温度，' },
    { text: 'AI 微短剧，才能走得更远、更稳。', strong: true },
  ],
  seal: '结案存档',
};

const ENDING = {
  verdict: VERDICT,
};

export default ENDING;
