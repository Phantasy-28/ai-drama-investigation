import { computed, onBeforeUnmount, onMounted, readonly, ref } from 'vue'

/**
 * useCursor —— 自定义光标的唯一状态源。
 *
 * 小圆环 + 红点；hover 可交互元素时圆环放大并转为主题强调色。
 * 仅在“细指针 + 完整动效”下启用；触屏、reduced、static 自动关闭。
 * 光标层 pointer-events:none，不拦截点击。
 */

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)'
const COARSE_POINTER_QUERY = '(pointer: coarse)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  '[role="button"]:not([aria-disabled="true"])',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'summary',
  'label[for]',
  '[data-cursor="hover"]',
  '[data-cursor-hover]',
].join(',')

export function isInteractiveTarget(target) {
  if (!target || typeof window === 'undefined') return false
  const element = target instanceof Element ? target : target.parentElement
  if (!element) return false
  return Boolean(element.closest(INTERACTIVE_SELECTOR))
}

function getMotionMode() {
  if (typeof document === 'undefined') return 'full'
  return document.documentElement.getAttribute('data-motion') || 'full'
}

function mediaMatches(query) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  try {
    return window.matchMedia(query).matches
  } catch (error) {
    return false
  }
}

export function useCursor(options = {}) {
  const { smoothing = 0.24, autoStart = true } = options

  const enabled = ref(false)
  const visible = ref(false)
  const hovering = ref(false)
  const pressed = ref(false)
  const hasMoved = ref(false)
  const x = ref(-100)
  const y = ref(-100)
  const ringX = ref(-100)
  const ringY = ref(-100)

  let rafId = 0
  let started = false
  let fineQuery = null
  let coarseQuery = null
  let reducedQuery = null
  let motionObserver = null
  let queryHandlers = []

  function addClass() {
    if (typeof document === 'undefined') return
    document.documentElement.classList.add('has-custom-cursor')
  }

  function removeClass() {
    if (typeof document === 'undefined') return
    document.documentElement.classList.remove('has-custom-cursor')
  }

  function canEnable() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false
    if (!mediaMatches(FINE_POINTER_QUERY)) return false
    if (mediaMatches(COARSE_POINTER_QUERY) && !mediaMatches(FINE_POINTER_QUERY)) return false
    if (mediaMatches(REDUCED_MOTION_QUERY)) return false
    const motion = getMotionMode()
    return motion === 'full'
  }

  function applyEnabledState() {
    const next = canEnable()
    if (next === enabled.value) return

    enabled.value = next
    if (!next) {
      visible.value = false
      hovering.value = false
      pressed.value = false
      hasMoved.value = false
      removeClass()
      stopLoop()
    }
  }

  function onPointerMove(event) {
    if (event.pointerType === 'touch') return
    if (!enabled.value) return

    if (!hasMoved.value) {
      hasMoved.value = true
      addClass()
    }

    x.value = event.clientX
    y.value = event.clientY

    if (!visible.value) {
      ringX.value = event.clientX
      ringY.value = event.clientY
      visible.value = true
      startLoop()
    }

    hovering.value = isInteractiveTarget(event.target)
  }

  function onPointerOver(event) {
    if (!enabled.value) return
    hovering.value = isInteractiveTarget(event.target)
  }

  function onPointerOut(event) {
    if (!enabled.value) return
    const related = event.relatedTarget
    if (!isInteractiveTarget(related)) hovering.value = false
  }

  function onPointerDown() {
    if (!enabled.value) return
    pressed.value = true
  }

  function onPointerUp() {
    pressed.value = false
  }

  function onPointerLeave() {
    visible.value = false
    hovering.value = false
    pressed.value = false
  }

  function onWindowBlur() {
    visible.value = false
    pressed.value = false
  }

  function tick() {
    if (!enabled.value) {
      rafId = 0
      return
    }

    ringX.value += (x.value - ringX.value) * smoothing
    ringY.value += (y.value - ringY.value) * smoothing
    rafId = window.requestAnimationFrame(tick)
  }

  function startLoop() {
    if (rafId) return
    rafId = window.requestAnimationFrame(tick)
  }

  function stopLoop() {
    if (!rafId) return
    window.cancelAnimationFrame(rafId)
    rafId = 0
  }

  function bindQueries() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    try {
      fineQuery = window.matchMedia(FINE_POINTER_QUERY)
      coarseQuery = window.matchMedia(COARSE_POINTER_QUERY)
      reducedQuery = window.matchMedia(REDUCED_MOTION_QUERY)

      const onChange = () => applyEnabledState()
      ;[fineQuery, coarseQuery, reducedQuery].forEach((query) => {
        if (!query) return
        if (typeof query.addEventListener === 'function') {
          query.addEventListener('change', onChange)
          queryHandlers.push({ query, handler: onChange, modern: true })
        } else if (typeof query.addListener === 'function') {
          query.addListener(onChange)
          queryHandlers.push({ query, handler: onChange, modern: false })
        }
      })
    } catch (error) {
      /* 老浏览器不支持 matchMedia 时保持关闭。 */
    }
  }

  function unbindQueries() {
    queryHandlers.forEach(({ query, handler, modern }) => {
      if (modern && typeof query.removeEventListener === 'function') {
        query.removeEventListener('change', handler)
      } else if (!modern && typeof query.removeListener === 'function') {
        query.removeListener(handler)
      }
    })
    queryHandlers = []
    fineQuery = null
    coarseQuery = null
    reducedQuery = null
  }

  function bindMotionObserver() {
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return
    try {
      motionObserver = new MutationObserver(() => applyEnabledState())
      motionObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-motion'],
      })
    } catch (error) {
      motionObserver = null
    }
  }

  function bindListeners() {
    if (typeof window === 'undefined') return
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerover', onPointerOver, { passive: true })
    document.addEventListener('pointerout', onPointerOut, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('pointercancel', onPointerUp, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('blur', onWindowBlur)
  }

  function unbindListeners() {
    if (typeof window === 'undefined') return
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('pointerover', onPointerOver)
    document.removeEventListener('pointerout', onPointerOut)
    window.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
    document.documentElement.removeEventListener('pointerleave', onPointerLeave)
    window.removeEventListener('blur', onWindowBlur)
  }

  function start() {
    if (started || typeof window === 'undefined') return
    started = true
    bindQueries()
    bindMotionObserver()
    bindListeners()
    applyEnabledState()
  }

  function stop() {
    if (!started) return
    started = false
    stopLoop()
    unbindListeners()
    unbindQueries()
    if (motionObserver) {
      motionObserver.disconnect()
      motionObserver = null
    }
    removeClass()
    visible.value = false
    hovering.value = false
    pressed.value = false
    enabled.value = false
  }

  if (autoStart) {
    onMounted(start)
    onBeforeUnmount(stop)
  }

  const ringStyle = computed(() => ({
    transform: `translate3d(${ringX.value}px, ${ringY.value}px, 0) translate(-50%, -50%)`,
  }))

  const dotStyle = computed(() => ({
    transform: `translate3d(${x.value}px, ${y.value}px, 0) translate(-50%, -50%)`,
  }))

  return {
    enabled: readonly(enabled),
    visible: readonly(visible),
    hovering: readonly(hovering),
    pressed: readonly(pressed),
    hasMoved: readonly(hasMoved),
    x: readonly(x),
    y: readonly(y),
    ringX: readonly(ringX),
    ringY: readonly(ringY),
    ringStyle,
    dotStyle,
    start,
    stop,
  }
}

export default useCursor
