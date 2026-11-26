import { computed, reactive } from 'vue'

/**
 * progress.js — 单例进度 store。
 *
 * state = {
 *   version: 1,
 *   cards: { face, voice, wash },
 *   pinned: ['intake', ...]
 * }
 *
 * 约束：
 * - localStorage key 固定为 drama-progress-v1；
 * - 坏数据安全回退，任何读写异常都不向业务层抛出；
 * - 卡片强制顺序：face -> voice -> wash；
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

function getStorage() {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch (error) {
    return null
  }
}

function hasResetFlag() {
  if (typeof window === 'undefined') return false
  try {
    return new URLSearchParams(window.location.search).get('reset') === '1'
  } catch (error) {
    return false
  }
}

function normalizeCards(rawCards) {
  const cards = { face: false, voice: false, wash: false }
  if (!rawCards || typeof rawCards !== 'object') return cards

  // 强制顺序：高阶段完成则低阶段自动视为完成，避免坏数据造成“已解锁但前置未完成”。
  if (rawCards.wash === true) {
    cards.face = true
    cards.voice = true
    cards.wash = true
  } else if (rawCards.voice === true) {
    cards.face = true
    cards.voice = true
  } else if (rawCards.face === true) {
    cards.face = true
  }

  return cards
}

function sanitizeProgress(raw) {
  if (!raw || typeof raw !== 'object') return createDefaultState()
  if (raw.version !== 1) return createDefaultState()

  const next = createDefaultState()
  next.cards = normalizeCards(raw.cards)

  if (Array.isArray(raw.pinned)) {
    const seen = new Set()
    for (const id of raw.pinned) {
      if (typeof id !== 'string') continue
      if (!PIN_GROUP_IDS.includes(id)) continue
      if (seen.has(id)) continue
      seen.add(id)
      next.pinned.push(id)
    }
  }

  return next
}

function readProgress() {
  if (typeof window === 'undefined') return createDefaultState()

  const storage = getStorage()
  if (!storage) return createDefaultState()

  if (hasResetFlag()) {
    try {
      storage.removeItem(PROGRESS_STORAGE_KEY)
    } catch (error) {
      /* 忽略禁用存储 */
    }
    return createDefaultState()
  }

  let raw = null
  try {
    raw = storage.getItem(PROGRESS_STORAGE_KEY)
  } catch (error) {
    return createDefaultState()
  }

  if (!raw) return createDefaultState()

  try {
    return sanitizeProgress(JSON.parse(raw))
  } catch (error) {
    // 损坏的 JSON 直接清掉，不阻塞页面。
    try {
      storage.removeItem(PROGRESS_STORAGE_KEY)
    } catch (removeError) {
      /* 忽略 */
    }
    return createDefaultState()
  }
}

function persist() {
  const storage = getStorage()
  if (!storage) return false
  try {
    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        cards: {
          face: state.cards.face === true,
          voice: state.cards.voice === true,
          wash: state.cards.wash === true,
        },
        pinned: PIN_GROUP_IDS.filter((id) => state.pinned.includes(id)),
      }),
    )
    return true
  } catch (error) {
    return false
  }
}

export const state = reactive(readProgress())

/** 兼容命名：部分组件可能按 progress 读取。 */
export const progress = state

export const allCardsComplete = computed(
  () => state.cards.face && state.cards.voice && state.cards.wash,
)

export const pinnedCount = computed(() => state.pinned.length)

export const pinnedGroups = computed(() => PIN_GROUP_IDS.filter((id) => state.pinned.includes(id)))

export function isCardUnlocked(id) {
  if (id === 'face') return true
  if (id === 'voice') return state.cards.face === true
  if (id === 'wash') return state.cards.face === true && state.cards.voice === true
  return false
}

/**
 * 标记卡片完成。未解锁或非法 id 不写入；重复完成幂等。
 * @returns {boolean} 是否处于已完成状态
 */
export function completeCard(id) {
  if (!CARD_IDS.includes(id)) return false
  if (state.cards[id] === true) return true
  if (!isCardUnlocked(id)) return false

  state.cards[id] = true
  persist()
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
  persist()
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

/** ?reset=1 与演示重置共用；清空内存与持久化进度。 */
export function resetProgress() {
  state.cards.face = false
  state.cards.voice = false
  state.cards.wash = false
  state.pinned.splice(0, state.pinned.length)

  const storage = getStorage()
  if (storage) {
    try {
      storage.removeItem(PROGRESS_STORAGE_KEY)
    } catch (error) {
      /* 忽略禁用存储 */
    }
  }
}

export default state
