/**
 * 结案陈词 / 归档封存 / 新案登记簿 —— 纯数据
 * 来源：_analysis/html/_ending.html 与 _analysis/js/script-2.js（1500–1548 行、1648–1666 行）
 */

export const VERDICT = {
  ornament: '—— 结 案 陈 词 · 写 在 最 后 ——',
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
  caseClose: '本案仍在侦查中 · 欢迎持续关注',
};

export const ARCHIVE = {
  no: 'CASE SEALED',
  title: '归档封存',
  leadHtml:
    '开屏那台「生成器」也一并归档：模板划掉，名字留下。<b>但请记住：封存的只是本案，不是这条流水线。</b>',
  leadText:
    '开屏那台「生成器」也一并归档：模板划掉，名字留下。但请记住：封存的只是本案，不是这条流水线。',
  generator: [
    { label: '关键词', value: '素人 · 汉服 · 古装' },
    { label: '模板', strike: ['重生逆袭', '豪门复仇', '打脸爽文', '霸总甜宠'] },
    { label: '署名', value: '七海', name: true },
  ],
  button: '归档封存',
  buttonDone: '本案已结',
  stamp: '结案封存',
  verdictHtml: '春天与温床并存。分界不在技术，而在<b>授权</b>与<b>治理</b>。',
  verdictText: '春天与温床并存。分界不在技术，而在授权与治理。',
  after:
    '模板可以无限复制，人的脸、声音和名字，不能。下一个被写进「关键词」栏的名字，可能就是你。',
};

export const REGISTER = {
  no: 'CASE REGISTER',
  title: '新案登记簿',
  lead: '本案卷宗已经封存。但登记处的这本簿子，还摊开着——',
  rows: [
    { date: '2026-11-25', text: '某配音演员报称：自己的声线被挂上灰色平台，标价 1.98 元。' },
    { date: '2026-11-27', text: '某网文作者报称：新书前 46 章被「镜像」成短剧，三天上线。' },
    { date: '2026-12-02', text: '某汉服博主报称：照片再次出现在一部 AI 短剧的反派脸上。' },
    { date: '2026-12-08', text: '某短剧编剧报称：剧本被拆解投喂模型，署名栏空着。' },
    { date: '2026-12-15', text: '某家长报称：孩子刷到的「新剧」，片名越来越不对劲。' },
  ],
  blankText: '报案人：＿＿＿＿＿＿＿＿',
  hint: '登记簿还没有合上的意思。点一下那条空白的登记栏。',
  closeLine: '案子结了，举报箱还开着。',
  filledText: '报案人：下一个人',
};

const ENDING = {
  verdict: VERDICT,
  archive: ARCHIVE,
  register: REGISTER,
};

export default ENDING;
