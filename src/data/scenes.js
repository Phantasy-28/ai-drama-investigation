/**
 * scenes.js — 幕式舞台的场景清单与配置。
 *
 * 只放结构/导航/页脚配置，不 import 章节组件：
 * 组件映射由 `src/scenes/registry.js` 解析，避免
 * `章节组件 -> useSceneNav -> scene store -> scenes.js -> 章节组件` 的循环依赖。
 *
 * 字段说明：
 * - id          场景 id（同时用于 #scene-<id> hash）
 * - navLabel    导航标签（严格按 docs/SCENE-V2.md §2）
 * - pinGroup    页脚点击时先钉上的证据组；null 表示无证据
 * - next        推进后的下一幕；intake 由 JudgeScene 推进，homogeneous 由洗稿完成推进
 * - footerLabel 页脚主按钮文案；空字符串表示不显示页脚
 * - showFooter  是否显示底部证据托盘
 * - showNav     是否出现在场景导航里
 * - bare        是否全屏且无页脚（内容沉浸幕）
 */

export const SCENE_META = Object.freeze([
  {
    id: 'hero',
    navLabel: '卷宗',
    pinGroup: null,
    next: 'intake',
    footerLabel: '进入案件导览',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'intake',
    navLabel: '接案',
    pinGroup: null,
    next: 'homogeneous',
    footerLabel: '',
    showFooter: false,
    showNav: true,
    bare: true,
  },
  {
    id: 'homogeneous',
    navLabel: '01 侵权',
    pinGroup: null,
    next: 'vulgar',
    footerLabel: '',
    showFooter: false,
    showNav: true,
    bare: true,
  },
  {
    id: 'vulgar',
    navLabel: '02 低俗',
    pinGroup: 'infringement',
    next: 'pleasure',
    footerLabel: '把侵权证据贴上线索板',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'pleasure',
    navLabel: '03 爽感',
    pinGroup: 'pleasure',
    next: 'creator',
    footerLabel: '把爽感证据贴上线索板',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'creator',
    navLabel: '04 创作者',
    pinGroup: 'creator',
    next: 'capacity',
    footerLabel: '把创作者证据贴上线索板',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'capacity',
    navLabel: '05 产能',
    pinGroup: 'capacity',
    next: 'quality',
    footerLabel: '把产能证据贴上线索板',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'quality',
    navLabel: '06 高质量',
    pinGroup: null,
    next: 'boundary',
    footerLabel: '继续到结案陈词',
    forcePinned: true,
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'boundary',
    navLabel: '07 边界',
    pinGroup: 'boundary',
    next: 'board',
    footerLabel: '把边界证据贴上线索板',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'board',
    navLabel: '拼板',
    pinGroup: null,
    next: 'ending',
    footerLabel: '查看结案陈词',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'ending',
    navLabel: '结案',
    pinGroup: null,
    next: 'sources',
    footerLabel: '查看证据清单',
    showFooter: true,
    showNav: true,
    bare: false,
  },
  {
    id: 'sources',
    navLabel: '证据清单',
    pinGroup: null,
    next: 'hero',
    footerLabel: '回到卷宗',
    showFooter: true,
    showNav: true,
    bare: false,
  },
])

export const SCENE_IDS = Object.freeze(SCENE_META.map((scene) => scene.id))
export const SCENE_ID_SET = new Set(SCENE_IDS)
export const SCENE_MAP = Object.freeze(
  Object.fromEntries(SCENE_META.map((scene) => [scene.id, scene])),
)
export const SCENE_NAV = Object.freeze(SCENE_META.filter((scene) => scene.showNav))
export const DEFAULT_SCENE_ID = 'hero'
export const SCENE_HASH_PREFIX = 'scene-'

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

/** 按清单顺序排列并去重，保证 visited 的持久化稳定。 */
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
