import { computed, getCurrentScope, onScopeDispose, ref } from 'vue'

/**
 * useSessionClock —— 从页面进入 / 刷新开始计时的会话时钟。
 *
 * 起点在模块求值时用 performance.now() 记录（不是进入产能幕才起算）。
 * App.vue 在启动时调用一次，确保计时器从开屏就已开始；
 * 内容组件（CapacityAct 等）之后可随时接 elapsedSeconds / elapsedMs。
 *
 * 约束：只有一个共享 interval，订阅者归零时清理。
 */

const perf =
  typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance
    : null

function readNow() {
  if (perf) return perf.now()
  return Date.now()
}

export const startedAt = readNow()

export const now = ref(startedAt)

let tickTimer = 0
let subscribers = 0

function tick() {
  now.value = readNow()
}

function startTicking() {
  if (tickTimer || typeof window === 'undefined') return
  tick()
  tickTimer = window.setInterval(tick, 500)
}

function stopTicking() {
  if (!tickTimer) return
  window.clearInterval(tickTimer)
  tickTimer = 0
}

export const elapsedMs = computed(() => Math.max(0, now.value - startedAt))
export const elapsedSeconds = computed(() => Math.floor(elapsedMs.value / 1000))

export function getElapsedMs() {
  return Math.max(0, readNow() - startedAt)
}

export function getElapsedSeconds() {
  return Math.floor(getElapsedMs() / 1000)
}

export function getNow() {
  return readNow()
}

export function useSessionClock() {
  subscribers += 1
  startTicking()

  if (getCurrentScope()) {
    onScopeDispose(() => {
      subscribers = Math.max(0, subscribers - 1)
      if (subscribers === 0) stopTicking()
    })
  }

  return {
    startedAt,
    now,
    elapsedMs,
    elapsedSeconds,
    getElapsedMs,
    getElapsedSeconds,
    getNow,
  }
}

export default useSessionClock
