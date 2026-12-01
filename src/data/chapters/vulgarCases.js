/**
 * 02 低俗化内容 · 八类样本数据
 *
 * 来源：修改.docx 的 01–08 八类文字与八张剧情截图（image1–image8）。
 * 文字除整理 `&quot;` 实体外逐字保留；图片等比转 WebP，未裁剪、未放大。
 * 顺序与图片一一对应：01 涉儿童有害 … 08 侵权盗版。
 */

import image01 from '@/assets/images/vulgar/vulgar-01.webp?url'
import image02 from '@/assets/images/vulgar/vulgar-02.webp?url'
import image03 from '@/assets/images/vulgar/vulgar-03.webp?url'
import image04 from '@/assets/images/vulgar/vulgar-04.webp?url'
import image05 from '@/assets/images/vulgar/vulgar-05.webp?url'
import image06 from '@/assets/images/vulgar/vulgar-06.webp?url'
import image07 from '@/assets/images/vulgar/vulgar-07.webp?url'
import image08 from '@/assets/images/vulgar/vulgar-08.webp?url'

export const VULGAR_CASES = Object.freeze([
  {
    no: '01',
    category: '涉儿童有害',
    title: '《天降凤髓，九岁萌主驾到》',
    desc:
      '说明：该AI短剧中涉及“1岁命人掌嘴、4岁肃清朝堂、8岁男孩被流浪狗咬得浑身是血”等涉儿童有害内容，图为其剧情截图，图源微博。',
    image: image01,
    width: 1600,
    height: 758,
    kind: '剧情截图',
    alt: '《天降凤髓，九岁萌主驾到》剧情截图，多格画面中有儿童角色与受伤手臂。',
  },
  {
    no: '02',
    category: '软色情擦边',
    title: '《逃离溪有》',
    desc:
      '说明：该短剧1V6 末世设定，"净化异能必须深度亲密接触才能发动"，图为其剧情截图，图源微博。',
    image: image02,
    width: 1600,
    height: 961,
    kind: '剧情截图',
    alt: '《逃离溪有》剧情截图，一男一女在花丛前相拥。',
  },
  {
    no: '03',
    category: '拜金炫富',
    title: '《靠游戏得大佬》',
    desc:
      '说明：该短剧中展现“婚礼前女方临时加价彩礼100万才能结婚”的情节，图为其剧情截图，图源小红书。',
    image: image03,
    width: 754,
    height: 1600,
    kind: '剧情截图',
    alt: '《靠游戏得大佬》剧情截图，婚礼现场双方因彩礼争执。',
  },
  {
    no: '04',
    category: '畸形婚恋观',
    title: '《穿书逆袭，双向奔赴》',
    desc:
      '说明：该AI短剧：因“8小时生999个娃”的低俗猎奇桥段被下架，图为剧情截图，图源新京报。',
    image: image04,
    width: 901,
    height: 1600,
    kind: '剧情截图',
    alt: '《穿书逆袭，双向奔赴》剧情截图，产房中的孕妇与满地婴儿。',
  },
  {
    no: '05',
    category: '封建糟粕',
    title: '《菩提临世·真人AI版》',
    desc:
      '说明：该短剧因“魔改宗教经典、煽动佛道对立”被全网下架，图为其剧情截图，图源微博。',
    image: image05,
    width: 901,
    height: 1600,
    kind: '剧情截图',
    alt: '《菩提临世·真人AI版》剧情截图，多格画面中的古装人物。',
  },
  {
    no: '06',
    category: '暴力复仇',
    title: '《庶女定音覆王朝》',
    desc: '说明：该剧开篇 10 秒三位姐姐被剜眼、割舌致死，图为其剧情截图。',
    image: image06,
    width: 711,
    height: 1600,
    kind: '剧情截图',
    alt: '《庶女定音覆王朝》剧情截图，动画中受刑与被关押的角色。',
  },
  {
    no: '07',
    category: '低俗片名',
    title: '《恐怖末世：开局强娶鬼新娘》',
    desc:
      '说明：该剧片名以"强娶+诡新娘"博眼球，剧情用冥婚驾驭前女友，图为剧情截图，图源好看视频。',
    image: image07,
    width: 711,
    height: 1600,
    kind: '剧情截图',
    alt: '《恐怖末世：开局强娶鬼新娘》剧情截图，动画人物在室内对话。',
  },
  {
    no: '08',
    category: '侵权盗版',
    title: '《桃花簪》',
    desc:
      '说明：该剧盗用博主古装造型，图为对比图，网友的个人汉服写真形象（右）被短剧盗用（左），图源天眼新闻。',
    image: image08,
    width: 901,
    height: 1600,
    kind: '对比图',
    alt: '《桃花簪》被盗用造型对比图，左右两格为同一古装造型。',
  },
]);

export default VULGAR_CASES;
