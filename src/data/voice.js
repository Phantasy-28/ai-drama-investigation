/**
 * 证物 1-3 · 声音盲测 —— 纯数据
 * 来源：_analysis/js/script-2.js（530–588 行）与 _analysis/html/homogeneous.html
 * 音频只写 media key（voice-a / voice-b）。
 */

export const VOICE_ANSWER = 'a';

export const VOICE_TRACKS = [
  {
    id: 'a',
    label: 'A',
    audioKey: 'voice-a',
    duration: '00:07',
    guess: 'a',
    play: '▶ 试听',
    pause: '❚❚ 暂停',
    replay: '↻ 重播',
  },
  {
    id: 'b',
    label: 'B',
    audioKey: 'voice-b',
    duration: '00:07',
    guess: 'b',
    play: '▶ 试听',
    pause: '❚❚ 暂停',
    replay: '↻ 重播',
  },
];

export const VOICE_COPY = {
  evidenceTitle: '证物 1-3 ｜ 互动实验 · 「你能听出哪一个是真的？」声音盲测',
  stamp: '证 物 袋 · 双 音 轨 对 照',
  prompt1: '下面两段，是同一句台词的两次演绎，但只有一段出自演员本人。',
  prompt2: '请听音辨别',
  prompt2Html: '<b>请听音辨别</b>',
  prompt3: '真声是 A，B 是 AI 语音克隆。同一句台词、同样的停顿，音色几可乱真。',
  guessLabel: '我认为真声是：',
  resultRight: '✔ 答对了！',
  resultWrong: '✘ 猜错了——',
  resultShared:
    '真声是 A，B 是 AI 语音克隆：同一句台词、同样的停顿，音色几可乱真。当克隆越来越像，越来越难分辨的，其实是「真的」值多少钱。',
  note:
    'A 轨为演员原声，B 轨为 AI 语音克隆合成：同一段文本、同样的语速与停顿，两条音轨的响度已归一化到同一水平，听感差异只来自音色来源本身。这种「音色复刻」游走在法律灰色地带，一旦被用于伪造声明或电信诈骗，损害将难以估量。',
};

const VOICE = {
  answer: VOICE_ANSWER,
  tracks: VOICE_TRACKS,
  copy: VOICE_COPY,
};

export default VOICE;
