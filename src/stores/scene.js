import { computed, reactive, ref } from 'vue'
import {
  pinGroup as pinProgressGroup,
  progress as progressState,
  resetProgress,
} from '@/stores/progress.js'
import {
  DEFAULT_SCENE_ID,
  SCENE_HASH_PREFIX,
  SCENE_HASH_ALIASES,
  SCENE_MAP,
  isSceneId,
} from '@/data/scenes.js'

/**
 * scene.js —— 幕式舞台的唯一状态源（纯内存）。
 *
 * state = {
 *   version: 1,
 *   current: 'hero',
 *   visited: ['hero'],
 * }
 *
 * 约束：
 * - 不做任何跨刷新持久化：每次加载都从 hero 开始，只有 hero 已访问；
 *   初始化时清理旧版本遗留的 drama-scene-v1，避免脏数据回流；
 * - goTo 只允许 visited；completeAndGo 负责“标记 visited + 推进”；
 * - 证据 pinned 仍由 src/stores/progress.js 负责，pinAndGo 只是先钉后进；
 * - hash 形如 #scene-intake；只接管 #scene-*，不碰内容里的普通锚点；
 *   初次挂载不读取旧 hash，只把 URL 归一化为当前幕（开场即 #scene-hero）；
 * - ?reset=1 重置 scene + progress 的内存状态。
 */

export const SCENE_STORAGE_KEY = 'drama-scene-v1'
export const SCENE_VERSION = 1
export const SCENE_TRANSITION_MS = 900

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
  const resolved = SCENE_HASH_ALIASES[id] || id
  return isSceneId(resolved) ? resolved : ''
}

/** 只清旧键，不读写当前状态；跨刷新记忆从这里开始归零。 */
function clearSceneStorage() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(SCENE_STORAGE_KEY)
  } catch (error) {
    /* 忽略禁用存储 */
  }
}

/* 模块初始化：清掉旧持久化；?reset=1 同时重置内存进度。 */
clearSceneStorage()
if (hasResetFlag()) resetProgress()

export const sceneState = reactive({
  version: SCENE_VERSION,
  current: DEFAULT_SCENE_ID,
  visited: [DEFAULT_SCENE_ID],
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

/**
 * 把 URL 归一化成当前幕的 #scene-*；初次挂载也走这里，
 * 因此旧 hash 永远不会覆盖内存里的 hero。
 */
export function syncHash() {
  if (typeof window === 'undefined') return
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
  beginTransition()
}

/**
 * 挂载时只绑定 hashchange 事件，不读取旧 hash 恢复场景。
 * 随后 syncHash() 把地址栏写回当前幕（新会话固定为 #scene-hero）。
 */
export function initSceneHashSync() {
  if (typeof window === 'undefined') return
  if (!hashListening) {
    hashListening = true
    window.addEventListener('hashchange', handleHashChange)
  }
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
      syncHash()
    }
    return false
  }

  if (!isVisited(id)) sceneState.visited.push(id)
  sceneState.current = id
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
  return true
}

/** ?reset=1 的运行时版本；保留给调试/演示。 */
export function resetScene() {
  clearTransitionTimer()
  isTransitioning.value = false
  sceneState.current = DEFAULT_SCENE_ID
  sceneState.visited.splice(0, sceneState.visited.length, DEFAULT_SCENE_ID)
  clearSceneStorage()
  resetProgress()
  syncHash()
}

/*
 * 全幕模式下，模块一加载就把地址栏归一化成 #scene-hero（开屏期间也成立），
 * 这样刷新后书签不会停留在旧 #scene-*。静态 / 减弱阅读的普通锚点不接管。
 */
if (
  typeof document !== 'undefined' &&
  document.documentElement.getAttribute('data-motion') === 'full'
) {
  syncHash()
}

export default sceneState
