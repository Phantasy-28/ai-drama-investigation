import {
  isRef,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  unref,
  watch,
} from 'vue'

/**
 * useFocusTrap —— 全屏子幕 / 移动端抽屉的焦点管理。
 *
 * 用法：
 *   const { activate, deactivate } = useFocusTrap(panelRef, { onEscape: close })
 *   const trap = useFocusTrap(panelRef, { active: openRef, onEscape: close })
 *
 * 默认在挂载后自动激活（适合 v-if 渲染的 overlay）；
 * 传入 active（Boolean 或 Ref）时跟随其变化。
 * 关闭时恢复打开前的焦点。
 */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function isElement(value) {
  return typeof HTMLElement !== 'undefined' && value instanceof HTMLElement
}

function isVisible(element) {
  if (!element || element.getAttribute('aria-hidden') === 'true') return false
  if (element.hasAttribute('disabled')) return false
  if (element.closest('[hidden]')) return false

  const style = window.getComputedStyle(element)
  if (style.visibility === 'hidden' || style.display === 'none') return false

  return Boolean(element.offsetWidth || element.offsetHeight || element.getClientRects().length)
}

function getFocusable(container) {
  if (!isElement(container)) return []
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(isVisible)
}

function focusElement(element) {
  if (!isElement(element)) return
  try {
    element.focus({ preventScroll: true })
  } catch (error) {
    try {
      element.focus()
    } catch (focusError) {
      /* 忽略不可聚焦元素 */
    }
  }
}

export function useFocusTrap(containerRef, options = {}) {
  const onEscape = typeof options.onEscape === 'function' ? options.onEscape : null
  const restoreFocus = options.restoreFocus !== false
  const hasActiveOption = Object.prototype.hasOwnProperty.call(options, 'active')
  const activeOption = options.active
  const initialFocus = options.initialFocus

  const isActive = ref(false)
  let previousFocus = null
  let addedTabindex = false
  let activationToken = 0

  function readActive() {
    if (typeof activeOption === 'function') return Boolean(activeOption())
    return Boolean(unref(activeOption))
  }

  function resolveInitialTarget(container) {
    if (typeof initialFocus === 'string') {
      const target = container.querySelector(initialFocus)
      if (isVisible(target)) return target
    } else if (typeof initialFocus === 'function') {
      const target = initialFocus(container)
      if (isVisible(target)) return target
    } else if (isElement(initialFocus) && isVisible(initialFocus)) {
      return initialFocus
    }

    const focusable = getFocusable(container)
    return focusable[0] || container
  }

  function onKeydown(event) {
    if (!isActive.value) return

    if (event.key === 'Escape' || event.key === 'Esc') {
      event.preventDefault()
      event.stopPropagation()
      if (onEscape) onEscape(event)
      return
    }

    if (event.key !== 'Tab') return

    const container = unref(containerRef)
    if (!isElement(container)) return

    const focusable = getFocusable(container)

    if (focusable.length === 0) {
      event.preventDefault()
      focusElement(container)
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const current = document.activeElement
    const inside = container.contains(current)

    if (event.shiftKey) {
      if (current === first || !inside) {
        event.preventDefault()
        focusElement(last)
      }
      return
    }

    if (current === last || !inside) {
      event.preventDefault()
      focusElement(first)
    }
  }

  function onFocusIn(event) {
    if (!isActive.value) return

    const container = unref(containerRef)
    if (!isElement(container) || container.contains(event.target)) return

    const focusable = getFocusable(container)
    focusElement(focusable[0] || container)
  }

  function activate() {
    if (isActive.value || typeof document === 'undefined') return

    const container = unref(containerRef)
    if (!isElement(container)) return

    const token = ++activationToken
    previousFocus = isElement(document.activeElement) ? document.activeElement : null
    isActive.value = true

    if (!container.hasAttribute('tabindex') && getFocusable(container).length === 0) {
      container.setAttribute('tabindex', '-1')
      addedTabindex = true
    }

    document.addEventListener('keydown', onKeydown, true)
    document.addEventListener('focusin', onFocusIn, true)

    nextTick(() => {
      if (token !== activationToken || !isActive.value) return
      const currentContainer = unref(containerRef)
      if (!isElement(currentContainer)) return
      focusElement(resolveInitialTarget(currentContainer))
    })
  }

  function deactivate(overrides = {}) {
    activationToken += 1
    if (!isActive.value) return

    const shouldRestore =
      typeof overrides.restore === 'boolean' ? overrides.restore : restoreFocus

    document.removeEventListener('keydown', onKeydown, true)
    document.removeEventListener('focusin', onFocusIn, true)
    isActive.value = false

    const container = unref(containerRef)
    if (addedTabindex && isElement(container)) {
      container.removeAttribute('tabindex')
    }
    addedTabindex = false

    const target = previousFocus
    previousFocus = null

    if (
      shouldRestore &&
      isElement(target) &&
      target.isConnected &&
      target !== document.body &&
      !target.hasAttribute('disabled')
    ) {
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => focusElement(target))
      } else {
        focusElement(target)
      }
    }
  }

  onMounted(() => {
    if (isRef(activeOption) || typeof activeOption === 'function') {
      if (readActive()) nextTick(activate)
      watch(
        () => readActive(),
        (value) => {
          if (value) nextTick(activate)
          else deactivate()
        },
      )
    } else if (!hasActiveOption || activeOption === true) {
      nextTick(activate)
    }
  })

  onBeforeUnmount(() => {
    deactivate({ restore: restoreFocus })
  })

  return {
    activate,
    deactivate,
    isActive,
  }
}

export default useFocusTrap
