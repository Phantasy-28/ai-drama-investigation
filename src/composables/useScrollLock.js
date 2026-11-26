import { computed, getCurrentScope, onScopeDispose, ref } from 'vue'

/**
 * useScrollLock —— 全站共用的引用计数滚动锁。
 * 第一个 lock 记录原始内联样式并补偿滚动条宽度；最后一个 unlock 完整恢复。
 */

const LOCKED_CLASS = 'is-scroll-locked'
let activeLocks = 0
let saved = null

function acquire() {
  if (typeof document === 'undefined' || !document.body) return false

  activeLocks += 1
  if (activeLocks > 1) return true

  const body = document.body
  const gap = Math.max(0, window.innerWidth - document.documentElement.clientWidth)
  const computedPadding = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0

  saved = {
    overflow: body.style.overflow,
    paddingRight: body.style.paddingRight,
    hadClass: body.classList.contains(LOCKED_CLASS),
    gap,
  }

  body.classList.add(LOCKED_CLASS)
  body.style.overflow = 'hidden'
  if (gap > 0) body.style.paddingRight = `${computedPadding + gap}px`

  return true
}

function release() {
  if (activeLocks <= 0) return
  activeLocks -= 1
  if (activeLocks > 0) return

  if (typeof document === 'undefined' || !document.body || !saved) {
    saved = null
    return
  }

  const body = document.body
  body.style.overflow = saved.overflow
  body.style.paddingRight = saved.paddingRight
  if (!saved.hadClass) body.classList.remove(LOCKED_CLASS)
  saved = null
}

export function useScrollLock() {
  const held = ref(false)

  function lock() {
    if (held.value) return unlock
    if (acquire()) held.value = true
    return unlock
  }

  function unlock() {
    if (!held.value) return
    held.value = false
    release()
  }

  if (getCurrentScope()) {
    onScopeDispose(() => {
      if (held.value) unlock()
    })
  }

  return {
    lock,
    unlock,
    isLocked: computed(() => held.value),
    locked: computed(() => held.value),
    lockScroll: lock,
    unlockScroll: unlock,
  }
}

export default useScrollLock
