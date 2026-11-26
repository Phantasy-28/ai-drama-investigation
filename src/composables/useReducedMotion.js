import { computed, ref } from 'vue'

/**
 * useReducedMotion —— 全站动效模式的唯一来源。
 *
 * 优先级：
 *   ?static=1 > ?motion=full|reduced > prefers-reduced-motion > full
 *
 * 结果写到 <html data-motion="full|reduced|static">，并监听系统偏好变化。
 */

const QUERY = '(prefers-reduced-motion: reduce)'

function getMediaQuery() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null
  return window.matchMedia(QUERY)
}

function getParams() {
  if (typeof window === 'undefined') return null
  try {
    return new URLSearchParams(window.location.search)
  } catch (error) {
    return null
  }
}

function resolveMotion() {
  if (typeof window === 'undefined') return 'full'

  const params = getParams()
  if (params && params.get('static') === '1') return 'static'

  const forced = params ? params.get('motion') : null
  if (forced === 'full' || forced === 'reduced' || forced === 'static') return forced

  const media = getMediaQuery()
  if (media && media.matches) return 'reduced'

  return 'full'
}

const motion = ref(resolveMotion())

function applyMotion() {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-motion', motion.value)
}

export function refreshMotion() {
  const next = resolveMotion()
  if (next !== motion.value) {
    motion.value = next
    applyMotion()
  }
  return motion.value
}

export const isStatic = computed(() => motion.value === 'static')
export const isReduced = computed(() => motion.value === 'reduced')
export const isFull = computed(() => motion.value === 'full')

/** 对动画/图表而言，static 与 reduced 都应该关闭动画。 */
export const isReducedMotion = computed(() => motion.value !== 'full')
export const shouldReduceMotion = isReducedMotion

let listening = false
let mediaQuery = null

function onMediaChange() {
  // URL 显式指定时不被系统偏好覆盖。
  const params = getParams()
  if (params && (params.get('static') === '1' || params.has('motion'))) return

  const next = getMediaQuery()
  motion.value = next && next.matches ? 'reduced' : 'full'
  applyMotion()
}

export function initReducedMotion() {
  applyMotion()
  if (listening) return

  mediaQuery = getMediaQuery()
  if (!mediaQuery) return

  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', onMediaChange)
  } else if (typeof mediaQuery.addListener === 'function') {
    mediaQuery.addListener(onMediaChange)
  }
  listening = true
}

// SPA 首屏尽早同步，index.html 的预绘制脚本已经先跑过一次。
initReducedMotion()

export function useReducedMotion() {
  initReducedMotion()

  return {
    motion,
    isStatic,
    isReduced,
    isFull,
    isReducedMotion,
    shouldReduceMotion,
    prefersReducedMotion: isReducedMotion,
    refresh: refreshMotion,
  }
}

export default useReducedMotion
