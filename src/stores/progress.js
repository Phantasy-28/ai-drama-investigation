import { computed, reactive } from 'vue'

/**
 * progress.js — 单例进度 store（纯内存）。
 *
 * state = {
 *   version: 1,
 *   cards: { face, voice, wash },
 *   pinned: ['intake', ...]
 * }
 *
 * 约束：
 * - 不做任何跨刷新持久化：每次加载 pinned 为空、三卡全部未完成；
 *   初始化时清理旧版本遗留的 drama-progress-v1，避免脏数据回流；
 * - 坏数据不再有入口：状态只在内存里由本 store 写入；
 * - 三卡各自独立完成，不强制 face -> voice -> wash 顺序；
 * - 章节门闩由“上一证据组是否已钉”推导，不依赖组件内部状态。
 */

export const PROGRESS_STORAGE_KEY = 'drama-progress-v1'
export const CARD_IDS = Object.freeze(['face', 'voice', 'wash'])
export const PIN_GROUP_IDS = Object.freeze([
  'intake',
  'infringement',
  'pleasure',
  'creator',
  'capacity',
  'quality',
  'boundary',
])

/**
 * 章节 -> 前置证据组。值为 null / 缺省表示始终可进入。
 * 低俗化与同质化同属 infringement 组，因此两者都由 intake 解锁；
 * quality 是空章，跟随 capacity 之后开放。
 */
export const CHAPTER_GATES = Object.freeze({
  intake: null,
  homogeneous: 'intake',
  vulgar: 'intake',
  pleasure: 'infringement',
  spring: 'pleasure',
  quality: 'capacity',
  boundary: 'capacity',
})

function createDefaultState() {
  return {
    version: 1,
    cards: { face: false, voice: false, wash: false },
    pinned: [],
  }
}

/** 只清旧键，不读取；跨刷新记忆从这里开始归零。 */
function clearStoredProgress() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY)
  } catch (error) {
    /* 忽略禁用存储 */
  }
}

clearStoredProgress()

export const state = reactive(createDefaultState())

/** 兼容命名：部分组件可能按 progress 读取。 */
export const progress = state

export const allCardsComplete = computed(
  () => state.cards.face && state.cards.voice && state.cards.wash,
)

export const pinnedCount = computed(() => state.pinned.length)

export const pinnedGroups = computed(() => PIN_GROUP_IDS.filter((id) => state.pinned.includes(id)))

/**
 * 三卡全部自由进入。保留 API 兼容旧调用，但不再作为顺序门闩。
 */
export function isCardUnlocked(id) {
  return CARD_IDS.includes(id)
}

/**
 * 标记卡片完成。合法 id 直接写入，不检查前置顺序；重复完成幂等。
 * @returns {boolean} 是否处于已完成状态
 */
export function completeCard(id) {
  if (!CARD_IDS.includes(id)) return false
  if (state.cards[id] === true) return true

  state.cards[id] = true
  return true
}

export function isPinned(id) {
  return typeof id === 'string' && state.pinned.includes(id)
}

/**
 * 钉上一组证据。已钉 / 非法 id 都安全返回。
 * 不自动补齐、不依赖滚动位置。
 * @returns {boolean} 操作后该组是否处于已钉状态
 */
export function pinGroup(id) {
  if (!PIN_GROUP_IDS.includes(id)) return false
  if (state.pinned.includes(id)) return true

  state.pinned.push(id)
  return true
}

/** 由上一证据组是否已钉推导本章门闩；hero / board / sources 等始终可进入。 */
export function isChapterUnlocked(chapterId) {
  if (typeof chapterId !== 'string' || !chapterId) return true
  if (!(chapterId in CHAPTER_GATES)) return true

  const gate = CHAPTER_GATES[chapterId]
  if (!gate) return true
  return isPinned(gate)
}

/** ?reset=1 与演示重置共用；清空内存进度，并顺手清掉旧持久化键。 */
export function resetProgress() {
  state.cards.face = false
  state.cards.voice = false
  state.cards.wash = false
  state.pinned.splice(0, state.pinned.length)

  clearStoredProgress()
}

export default state
