/**
 * scenes.js — 幕式舞台场景清单与配置。
 * 只放结构 / 导航 / 页脚配置；组件映射在 src/scenes/registry.js。
 */

export const SCENE_META = Object.freeze([
  {
    id: 'hero',
    navLabel: '卷宗',
    next: 'intake',
    footerLabel: '进入案件导览',
    pinGroup: null,
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'intake',
    navLabel: '一 接案',
    next: 'homogeneous',
    footerLabel: '',
    pinGroup: null,
    showFooter: false,
    showNav: true,
    bare: true,
  },
  {
    id: 'homogeneous',
    navLabel: '二 换脸',
    next: 'capacity',
    footerLabel: '',
    pinGroup: null,
    showFooter: false,
    showNav: true,
    bare: true,
  },
  {
    id: 'capacity',
    navLabel: '三 产能',
    next: 'contentEcology',
    footerLabel: '把产能证据贴上线索板',
    pinGroup: 'capacity',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'contentEcology',
    navLabel: '四 代价',
    next: 'vulgar',
    footerLabel: '把爽感证据贴上线索板',
    pinGroup: 'pleasure',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'vulgar',
    navLabel: '四 代价',
    next: 'audience',
    footerLabel: '把侵权证据贴上线索板',
    pinGroup: 'infringement',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'audience',
    navLabel: '四 代价',
    next: 'creator',
    footerLabel: '把爽感证据贴上线索板',
    pinGroup: 'pleasure',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'creator',
    navLabel: '四 代价',
    next: 'quality',
    footerLabel: '把创作者证据贴上线索板',
    pinGroup: 'creator',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'quality',
    navLabel: '五 高质量',
    next: 'boundary',
    footerLabel: '把高质量证据贴上线索板',
    pinGroup: 'quality',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'boundary',
    navLabel: '六 边界',
    next: 'board',
    footerLabel: '把边界证据贴上线索板',
    pinGroup: 'boundary',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'board',
    navLabel: '七 结语',
    next: 'ending',
    footerLabel: '查看结案陈词',
    pinGroup: null,
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'ending',
    navLabel: '七 结语',
    next: 'sources',
    footerLabel: '查看证据清单',
    pinGroup: null,
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'sources',
    navLabel: '八 数据清单',
    next: 'hero',
    footerLabel: '回到卷宗',
    pinGroup: null,
    showFooter: true,
    showNav: true,
    bare: false,
  },
])

/** 导览只列 8 个一级标题；4.x / 7.x 不进入导航。 */
export const NAV_SECTIONS = Object.freeze([
  { id: 'one', label: '一、一张脸，演了一部她不知道的戏', short: '一 接案', sceneId: 'intake' },
  { id: 'two', label: '二、换脸、偷声、洗稿：谁在盗用他们的脸和声音', short: '二 换脸', sceneId: 'homogeneous' },
  { id: 'three', label: '三、狂飙的产能：被AI改写的生产逻辑', short: '三 产能', sceneId: 'capacity' },
  { id: 'four', label: '四、高产的代价：内容生态、观众倦怠与创作者困境', short: '四 代价', sceneId: 'contentEcology' },
  { id: 'five', label: '五、破亿突围：AI短剧的高质量样本', short: '五 高质量', sceneId: 'quality' },
  { id: 'six', label: '六、边界与归途：从野蛮生长到有"规"可寻', short: '六 边界', sceneId: 'boundary' },
  { id: 'seven', label: '七、结语', short: '七 结语', sceneId: 'board' },
  { id: 'eight', label: '八、数据清单', short: '八 数据清单', sceneId: 'sources' },
])

export const SCENE_IDS = Object.freeze(SCENE_META.map((scene) => scene.id))
export const SCENE_ID_SET = new Set(SCENE_IDS)
export const SCENE_MAP = Object.freeze(
  Object.fromEntries(SCENE_META.map((scene) => [scene.id, scene])),
)
export const SCENE_NAV = Object.freeze(SCENE_META.filter((scene) => scene.showNav))
export const DEFAULT_SCENE_ID = 'hero'
export const SCENE_HASH_PREFIX = 'scene-'

export const SCENE_HASH_ALIASES = Object.freeze({
  pleasure: 'contentEcology',
  spring: 'capacity',
})

export function isSceneId(id) {
  return typeof id === 'string' && SCENE_ID_SET.has(id)
}

export function getSceneMeta(id) {
  if (!isSceneId(id)) return null
  return SCENE_MAP[id] || null
}

export function getNextSceneId(id) {
  return getSceneMeta(id)?.next || ''
}

export function normalizeVisited(ids) {
  const seen = new Set()
  if (Array.isArray(ids)) {
    for (const id of ids) {
      if (isSceneId(id)) seen.add(id)
    }
  }
  seen.add(DEFAULT_SCENE_ID)
  return SCENE_IDS.filter((id) => seen.has(id))
}
