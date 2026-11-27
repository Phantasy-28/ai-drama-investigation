import { nextTick, onBeforeUnmount, onMounted, unref, watch } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

gsap.registerPlugin(ScrollTrigger)

/**
 * useActReveal —— 每一幕的 GSAP 生命周期边界。
 *
 * 用法：
 *   const root = ref(null)
 *   useActReveal(root, ({ gsap, ScrollTrigger, mm, registerCleanup }) => {
 *     const tl = gsap.timeline({ scrollTrigger: { trigger: root.value, start: 'top 80%' } })
 *     ...
 *     registerCleanup(() => clearTimeout(timer))
 *     return () => { /* 额外清理 *\/ }
 *   })
 *
 * 约定的 setup API：
 * - gsap / ScrollTrigger / root
 * - mm：本幕专属的 gsap.matchMedia()，pin 请在 setup 内用 mm.add(...) 创建；
 * - registerCleanup(fn) / onCleanup(fn)：注册 timer / listener 清理；
 * - refresh()：防抖刷新 ScrollTrigger。
 *
 * reduced / static 模式不执行 setup；模式恢复 full 时会重新执行。
 *
 * 幕式舞台（html[data-scene-mode="1"]）下同理：不创建任何 ScrollTrigger / pin，
 * 内容默认可见，入场交给 SceneStage 的舞台时间线。
 */

function isSceneMode() {
  if (typeof document === 'undefined') return false
  return document.documentElement.getAttribute('data-scene-mode') === '1'
}

export function useActReveal(rootRef, setup) {
  const { motion } = useReducedMotion()

  let mounted = false
  let disposed = false
  let active = false
  let mm = null
  let ctx = null
  let refreshTimer = 0
  let refreshFrame = 0
  let loadBound = false
  const cleanups = new Set()

  function runCleanups() {
    for (const cleanup of cleanups) {
      try {
        cleanup()
      } catch (error) {
        console.error('[useActReveal] cleanup failed', error)
      }
    }
    cleanups.clear()
  }

  function registerCleanup(cleanup) {
    if (typeof cleanup !== 'function') return () => {}
    cleanups.add(cleanup)
    return () => cleanups.delete(cleanup)
  }

  const onCleanup = registerCleanup
  const addCleanup = registerCleanup

  function cancelRefresh() {
    if (refreshTimer) {
      clearTimeout(refreshTimer)
      refreshTimer = 0
    }
    if (refreshFrame) {
      cancelAnimationFrame(refreshFrame)
      refreshFrame = 0
    }
  }

  function scheduleRefresh() {
    if (disposed || typeof window === 'undefined') return
    if (refreshTimer) clearTimeout(refreshTimer)

    refreshTimer = window.setTimeout(() => {
      refreshTimer = 0
      if (disposed) return
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0
        if (!disposed) ScrollTrigger.refresh()
      })
    }, 120)
  }

  function handleLoadRefresh() {
    scheduleRefresh()
  }

  function bindLoadRefresh() {
    if (disposed || typeof window === 'undefined') return

    if (document.readyState !== 'complete' && !loadBound) {
      window.addEventListener('load', handleLoadRefresh, { once: true })
      loadBound = true
    } else {
      scheduleRefresh()
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (!disposed) scheduleRefresh()
        })
        .catch(() => {
          /* 字体加载失败不影响内容 */
        })
    }
  }

  function buildApi(root, self) {
    return {
      gsap,
      ScrollTrigger,
      root,
      mm,
      context: self,
      matchMedia: (query, handler) => mm.add(query, handler),
      addMedia: (query, handler) => mm.add(query, handler),
      registerCleanup,
      onCleanup,
      addCleanup,
      refresh: scheduleRefresh,
    }
  }

  function start() {
    if (active || disposed || !mounted || motion.value !== 'full') return
    if (typeof document === 'undefined') return
    if (isSceneMode()) return
    if (document.documentElement.getAttribute('data-gsap') === 'off') return

    const root = unref(rootRef)
    if (!root) return

    active = true
    mm = gsap.matchMedia()

    try {
      mm.add('all', () => {
        ctx = gsap.context((self) => {
          if (typeof setup !== 'function') return undefined
          const result = setup(buildApi(root, self))
          if (typeof result === 'function') registerCleanup(result)
          return result
        }, root)

        return () => {
          if (ctx) {
            ctx.revert()
            ctx = null
          }
        }
      })
    } catch (error) {
      console.error('[useActReveal] setup failed', error)
      document.documentElement.setAttribute('data-gsap', 'off')
    }

    scheduleRefresh()
  }

  function stop() {
    const hadWork = active || mm || ctx || cleanups.size > 0
    active = false

    runCleanups()

    if (mm) {
      const instance = mm
      mm = null
      try {
        instance.revert()
      } catch (error) {
        console.error('[useActReveal] matchMedia revert failed', error)
      }
    }

    if (ctx) {
      const instance = ctx
      ctx = null
      try {
        instance.revert()
      } catch (error) {
        console.error('[useActReveal] context revert failed', error)
      }
    }

    return hadWork
  }

  watch(
    motion,
    (value) => {
      if (value === 'full') start()
      else stop()
    },
  )

  onMounted(async () => {
    mounted = true
    await nextTick()
    bindLoadRefresh()
    if (motion.value === 'full') start()
  })

  onBeforeUnmount(() => {
    disposed = true
    mounted = false
    cancelRefresh()

    if (loadBound && typeof window !== 'undefined') {
      window.removeEventListener('load', handleLoadRefresh)
      loadBound = false
    }

    stop()
  })

  return {
    registerCleanup,
    onCleanup,
    addCleanup,
    refresh: scheduleRefresh,
    start,
    stop,
  }
}

export default useActReveal
