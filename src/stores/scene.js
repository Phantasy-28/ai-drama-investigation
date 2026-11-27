import { computed, reactive, ref } from 'vue'
import {
  pinGroup as pinProgressGroup,
  progress as progressState,
  resetProgress,
} from '@/stores/progress.js'
import {
  DEFAULT_SCENE_ID,
  SCENE_HASH_PREFIX,
  SCENE_MAP,
  isSceneId,
  normalizeVisited,
} from '@/data/scenes.js'

/**
 * scene.js —— 幕式舞台的唯一状态源。
 *
 * state = {
 *   version: 1,
 *   current: 'hero',
 *   visited: ['hero'],
 *   cards: { face, voice, wash },   // 只读展示，不再参与解锁
 * }
 *
 * 约束：
 * - localStorage key 固定 drama-scene-v1；坏数据安全回退；
 * - goTo 只允许 visited；completeAndGo 负责“标记 visited + 推进”；
 * - 证据 pinned 仍由 src/stores/progress.js 负责，pinAndGo 只是先钉后进；
 * - hash 形如 #scene-intake；只接管 #scene-*，不碰内容里的普通锚点；
 * - ?reset=1 同时清空 scene + progress。
 */

export const SCENE_STORAGE_KEY = 'drama-scene-v1'
export const SCENE_VERSION = 1
export const SCENE_TRANSITION_MS = 900

const LEGACY_PIN_SCENES = Object.freeze({
  intake: ['intake', 'homogeneous'],
  infringement: ['homogeneous', 'vulgar', 'pleasure'],
  pleasure: ['pleasure', 'creator'],
  creator: ['creator', 'capacity'],
  capacity: ['capacity', 'quality'],
  boundary: ['boundary', 'board'],
})

function getStorage() {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch (error) {
    return null
  }
}

function getParams() {
  if (typeof window === 'undefined') return null
  try {
    return new URLSearchParams(window.location.search)
  } catch (error) {
    return null
  }
}

function hasResetFlag() {
  return getParams()?.get('reset') === '1'
}

function readHashSceneId() {
  if (typeof window === 'undefined') return ''
  const raw = String(window.location.hash || '').replace(/^#/, '')
  if (!raw.startsWith(SCENE_HASH_PREFIX)) return ''
  const id = raw.slice(SCENE_HASH_PREFIX.length)
  return isSceneId(id) ? id : ''
}

function removeSceneHash() {
  if (typeof window === 'undefined') return
  try {
    const { pathname, search } = window.location
    if (window.location.hash) {
      window.history.replaceState(window.history.state, '', `${pathname}${search}`)
    }
  } catch (error) {
    /* 忽略不可写 history 的环境 */
  }
}

function clearSceneStorage() {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.removeItem(SCENE_STORAGE_KEY)
  } catch (error) {
    /* 忽略禁用存储 */
  }
}

function sanitizeStored(raw) {
  if (!raw || typeof raw !== 'object') return null
  if (raw.version !== SCENE_VERSION) return null

  const visited = normalizeVisited(raw.visited)
  const current =
    isSceneId(raw.current) && visited.includes(raw.current) ? raw.current : DEFAULT_SCENE_ID

  return { current, visited }
}

function migrateFromProgress() {
  const visited = new Set([DEFAULT_SCENE_ID])

  const pinned = Array.isArray(progressState.pinned) ? progressState.pinned : []
  for (const group of pinned) {
    const scenes = LEGACY_PIN_SCENES[group]
    if (!scenes) continue
    for (const id of scenes) {
      if (isSceneId(id)) visited.add(id)
    }
  }

  // 旧进度里只看得到 cards，没有 visited；有三卡进度意味着已经进入过同质化幕。
  if (progressState.cards?.face || progressState.cards?.voice || progressState.cards?.wash) {
    visited.add('homogeneous')
  }

  return {
    current: DEFAULT_SCENE_ID,
    visited: normalizeVisited([...visited]),
  }
}

function readInitialState() {
  const reset = hasResetFlag()

  if (reset) {
    clearSceneStorage()
    resetProgress()
    removeSceneHash()
    return {
      current: DEFAULT_SCENE_ID,
      visited: [DEFAULT_SCENE_ID],
      fromStorage: false,
      reset: true,
    }
  }

  const storage = getStorage()
  let parsed = null
  if (storage) {
    try {
      const raw = storage.getItem(SCENE_STORAGE_KEY)
      if (raw) parsed = sanitizeStored(JSON.parse(raw))
    } catch (error) {
      // 损坏的 JSON 直接清掉，不阻塞页面。
      try {
        storage.removeItem(SCENE_STORAGE_KEY)
      } catch (removeError) {
        /* 忽略 */
      }
      parsed = null
    }
  }

  const base = parsed || migrateFromProgress()
  const hashScene = readHashSceneId()

  return {
    current: hashScene && base.visited.includes(hashScene) ? hashScene : base.current,
    visited: base.visited,
    fromStorage: Boolean(parsed),
    reset: false,
  }
}

const initial = readInitialState()

export const sceneState = reactive({
  version: SCENE_VERSION,
  current: initial.current,
  visited: [...initial.visited],
  cards: {
    face: progressState.cards.face === true,
    voice: progressState.cards.voice === true,
    wash: progressState.cards.wash === true,
  },
})

/** 兼容命名：部分内容组件可能按 scene 读取。 */
export const state = sceneState

export const isTransitioning = ref(false)

export const current = computed(() => sceneState.current)
export const visited = computed(() => sceneState.visited.slice())
export const currentMeta = computed(() => SCENE_MAP[sceneState.current] || SCENE_MAP[DEFAULT_SCENE_ID])
export const currentScene = currentMeta
export const nextMeta = computed(() => {
  const target = currentMeta.value?.next
  return target ? SCENE_MAP[target] || null : null
})
export const nextScene = nextMeta
export const cards = computed(() => ({ ...progressState.cards }))
export const pinnedGroups = computed(() => [...progressState.pinned])

export function isVisited(id) {
  return typeof id === 'string' && sceneState.visited.includes(id)
}

export function isLocked(id) {
  return !isVisited(id)
}

export function isCurrent(id) {
  return sceneState.current === id
}

function persist() {
  const storage = getStorage()
  if (!storage) return false

  // cards 只作快照展示，权威仍是 progress store。
  sceneState.cards.face = progressState.cards.face === true
  sceneState.cards.voice = progressState.cards.voice === true
  sceneState.cards.wash = progressState.cards.wash === true

  try {
    storage.setItem(
      SCENE_STORAGE_KEY,
      JSON.stringify({
        version: SCENE_VERSION,
        current: sceneState.current,
        visited: [...sceneState.visited],
        cards: {
          face: sceneState.cards.face,
          voice: sceneState.cards.voice,
          wash: sceneState.cards.wash,
        },
      }),
    )
    return true
  } catch (error) {
    return false
  }
}

let transitionTimer = 0

function clearTransitionTimer() {
  if (transitionTimer) {
    clearTimeout(transitionTimer)
    transitionTimer = 0
  }
}

/** 转场遮罩期间禁止重复推进；SceneStage 在 after-enter 时提前结束。 */
export function beginTransition(duration = SCENE_TRANSITION_MS) {
  clearTransitionTimer()
  isTransitioning.value = true
  if (typeof window !== 'undefined') {
    transitionTimer = window.setTimeout(() => {
      transitionTimer = 0
      isTransitioning.value = false
    }, Math.max(300, duration))
  }
}

export function finishTransition() {
  clearTransitionTimer()
  isTransitioning.value = false
}

/* ------------------------------------------------------------------ */
/* hash 同步                                                          */
/* ------------------------------------------------------------------ */

let hashListening = false

export function syncHash() {
  if (!hashListening || typeof window === 'undefined') return
  try {
    const nextHash = `#${SCENE_HASH_PREFIX}${sceneState.current}`
    if (window.location.hash === nextHash) return
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${window.location.search}${nextHash}`,
    )
  } catch (error) {
    /* 忽略不可写 history 的环境 */
  }
}

function handleHashChange() {
  const id = readHashSceneId()

  // 非 #scene-* 的 hash 属于内容锚点，舞台不接管。
  if (!id) return

  if (!isVisited(id)) {
    syncHash()
    return
  }

  if (id === sceneState.current) return

  sceneState.current = id
  persist()
  beginTransition()
}

export function initSceneHashSync() {
  if (hashListening || typeof window === 'undefined') {
    syncHash()
    return
  }
  hashListening = true
  window.addEventListener('hashchange', handleHashChange)
  syncHash()
}

export function disposeSceneHashSync() {
  if (!hashListening || typeof window === 'undefined') return
  hashListening = false
  window.removeEventListener('hashchange', handleHashChange)
}

/* ------------------------------------------------------------------ */
/* 导航动作                                                            */
/* ------------------------------------------------------------------ */

/**
 * 只进入已访问幕（回看）。未访问 / 非法 / 转场中一律不动。
 * @returns {boolean} 是否发生了切换
 */
export function goTo(id) {
  if (!isSceneId(id)) return false
  if (!isVisited(id)) return false
  if (isTransitioning.value) return false
  if (sceneState.current === id) return false

  sceneState.current = id
  persist()
  syncHash()
  beginTransition()
  return true
}

/**
 * 标记目标幕为 visited 并推进。页脚、法庭、洗稿完成都走这里。
 * @returns {boolean} 是否发生了切换
 */
export function completeAndGo(id) {
  if (!isSceneId(id)) return false
  if (isTransitioning.value) return false

  if (sceneState.current === id) {
    if (!isVisited(id)) {
      sceneState.visited.push(id)
      persist()
      syncHash()
    }
    return false
  }

  if (!isVisited(id)) sceneState.visited.push(id)
  sceneState.current = id
  persist()
  syncHash()
  beginTransition()
  return true
}

/**
 * 先钉证据组，再推进。组 id 非法时只推进。
 * @returns {boolean} 是否发生了切换
 */
export function pinAndGo(group, id) {
  if (isTransitioning.value) return false
  if (group && typeof group === 'string') pinProgressGroup(group)
  return completeAndGo(id)
}

/** 给内容组件用：推进到当前幕配置的 next（可带兜底 id）。 */
export function goToNext(fallbackId) {
  if (isSceneId(fallbackId)) return completeAndGo(fallbackId)
  const target = currentMeta.value?.next
  if (!target) return false
  return completeAndGo(target)
}

/** 只登记访问、不切 current；给 overlay / 子幕使用。 */
export function visit(id) {
  if (!isSceneId(id)) return false
  if (isVisited(id)) return false
  sceneState.visited.push(id)
  persist()
  return true
}

/** ?reset=1 的运行时版本；保留给调试/演示。 */
export function resetScene() {
  clearTransitionTimer()
  isTransitioning.value = false
  sceneState.current = DEFAULT_SCENE_ID
  sceneState.visited.splice(0, sceneState.visited.length, DEFAULT_SCENE_ID)
  sceneState.cards.face = false
  sceneState.cards.voice = false
  sceneState.cards.wash = false
  clearSceneStorage()
  resetProgress()
  removeSceneHash()
}

/* 初始化：把规范化后的结果写回一次；reset 时保持清空状态。 */
function bootstrap() {
  if (initial.reset) return
  if (initial.fromStorage || initial.visited.length > 1 || initial.current !== DEFAULT_SCENE_ID) {
    persist()
  }
}

bootstrap()

export default sceneState
