<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SceneFooter from './SceneFooter.vue'
import { SCENE_MAP } from '@/scenes/registry.js'
import {
  current,
  disposeSceneHashSync,
  finishTransition,
  initSceneHashSync,
} from '@/stores/scene.js'

gsap.registerPlugin(ScrollTrigger)

/**
 * SceneStage —— 只渲染当前主幕的舞台壳。
 *
 * - 固定 100dvh；唯一的纵向滚动容器 .scene-scroll；
 * - 切幕时 scrollTop=0，滚轮不跨幕（overscroll-behavior: contain）；
 * - 进入时播放 header / 首屏内容 stagger（GSAP）；不创建 ScrollTrigger pin；
 * - 底部 SceneFooter 绝对定位，内容用 padding-bottom 预留空间；
 * - 纸页转场：Vue <Transition> + 一张横扫的纸页遮罩（0.62s）。
 */

const stageRef = ref(null)
const scrollRef = ref(null)
const turnRef = ref(null)
const announcement = ref('')

const scene = computed(() => SCENE_MAP[current.value] || SCENE_MAP.hero)
const showFooter = computed(() => Boolean(scene.value?.showFooter))
const isBare = computed(() => Boolean(scene.value?.bare))

let mounted = false
let entranceTween = null
let entranceTimer = 0
let turnTween = null
let refreshFrame = 0
let spotlightFrame = 0
const spotlightOn = ref(false)

function handleSpotlight(event) {
  if (!mounted || event.pointerType === 'touch') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (spotlightFrame) return
  spotlightFrame = requestAnimationFrame(() => {
    spotlightFrame = 0
    const stage = stageRef.value
    if (!stage) return
    stage.style.setProperty('--spot-x', `${event.clientX}px`)
    stage.style.setProperty('--spot-y', `${event.clientY}px`)
    spotlightOn.value = true
  })
}

function clearSpotlight() {
  spotlightOn.value = false
  if (spotlightFrame) {
    cancelAnimationFrame(spotlightFrame)
    spotlightFrame = 0
  }
}

function cancelRefresh() {
  if (refreshFrame) {
    cancelAnimationFrame(refreshFrame)
    refreshFrame = 0
  }
}

function refreshTriggers() {
  cancelRefresh()
  refreshFrame = requestAnimationFrame(() => {
    refreshFrame = 0
    ScrollTrigger.refresh()
  })
}

function resetScroll() {
  const scroller = scrollRef.value
  if (!scroller) return
  scroller.scrollTop = 0
  scroller.scrollLeft = 0
}

function elementChildren(node) {
  if (!node) return []
  return Array.from(node.children).filter((el) => {
    if (!el || el.nodeType !== 1) return false
    const tag = el.tagName
    return tag !== 'SCRIPT' && tag !== 'STYLE' && !el.classList.contains('sr-only')
  })
}

/**
 * 入场目标：优先 chapter 的 section-head + 正文首屏块；
 * hero 则逐条 stagger 标题组；单 wrapper 结构（board / sources）向下展开一层。
 */
function collectEntranceTargets(viewport) {
  const root = viewport?.firstElementChild
  if (!root) return []

  const direct = elementChildren(root)

  if (root.classList.contains('hero')) {
    const inner = root.querySelector(':scope > .hero__inner')
    if (inner) return elementChildren(inner).slice(0, 6)
  }

  const body = direct.find((el) => el.classList.contains('chapter-body'))
  if (body) {
    const head = direct.filter((el) => el !== body)
    return [...head, ...elementChildren(body).slice(0, 3)].slice(0, 6)
  }

  if (direct.length === 1) {
    const inner = elementChildren(direct[0])
    if (inner.length > 1) return inner.slice(0, 6)
  }

  return direct.slice(0, 6)
}

function clearEntrance() {
  if (entranceTimer) {
    clearTimeout(entranceTimer)
    entranceTimer = 0
  }
  if (entranceTween) {
    entranceTween.kill()
    entranceTween = null
  }
}

function playEntrance(viewport) {
  const targets = collectEntranceTargets(viewport)
  if (!targets.length) return
  if (document.documentElement.getAttribute('data-gsap') === 'off') return

  try {
    gsap.set(targets, { opacity: 0, y: 18 })
    entranceTween = gsap.to(targets, {
      opacity: 1,
      y: 0,
      duration: 0.55,
      ease: 'power3.out',
      stagger: 0.07,
      clearProps: 'opacity,transform',
      onComplete: () => {
        entranceTween = null
        if (entranceTimer) {
          clearTimeout(entranceTimer)
          entranceTimer = 0
        }
      },
    })

    // GSAP 异常或页面被切走时，内容必须保持可见。
    entranceTimer = window.setTimeout(() => {
      entranceTimer = 0
      if (!entranceTween) return
      entranceTween.kill()
      entranceTween = null
      gsap.set(targets, { clearProps: 'opacity,transform' })
    }, 1600)
  } catch (error) {
    console.error('[SceneStage] entrance failed', error)
    gsap.set(targets, { clearProps: 'opacity,transform' })
  }
}

function playPageTurn() {
  const sheet = turnRef.value
  if (!sheet || document.documentElement.getAttribute('data-gsap') === 'off') return

  if (turnTween) {
    turnTween.kill()
    turnTween = null
  }

  try {
    gsap.set(sheet, { opacity: 1, xPercent: -108 })
    turnTween = gsap.to(sheet, {
      xPercent: 108,
      duration: 0.62,
      ease: 'power2.inOut',
      onComplete: () => {
        gsap.set(sheet, { opacity: 0 })
        turnTween = null
      },
    })
  } catch (error) {
    console.error('[SceneStage] page turn failed', error)
  }
}

function handleBeforeEnter(el) {
  resetScroll()
  playEntrance(el)
}

function handleAfterEnter() {
  resetScroll()
  finishTransition()
  refreshTriggers()

  if (mounted && scene.value) {
    announcement.value = scene.value.navLabel
  }
}

watch(current, () => {
  if (!mounted) return
  playPageTurn()
})

onMounted(async () => {
  mounted = true
  initSceneHashSync()
  await nextTick()
  resetScroll()
  refreshTriggers()

  stageRef.value?.addEventListener('pointermove', handleSpotlight, { passive: true })
  stageRef.value?.addEventListener('pointerleave', clearSpotlight)
  window.addEventListener('blur', clearSpotlight)
})

onBeforeUnmount(() => {
  mounted = false
  clearEntrance()
  clearSpotlight()
  stageRef.value?.removeEventListener('pointermove', handleSpotlight)
  stageRef.value?.removeEventListener('pointerleave', clearSpotlight)
  window.removeEventListener('blur', clearSpotlight)
  if (turnTween) {
    turnTween.kill()
    turnTween = null
  }
  cancelRefresh()
  disposeSceneHashSync()
})
</script>

<template>
  <main
    id="main"
    ref="stageRef"
    class="scene-stage"
    :class="{ 'has-footer': showFooter, 'is-bare': isBare, 'is-spotlight': spotlightOn }"
    tabindex="-1"
    data-scene-mode="1"
  >
    <span class="scene-ambient" aria-hidden="true"></span>

    <div ref="scrollRef" class="scene-scroll" data-scene-scroll>
      <div class="scene-frame">
        <Transition
          name="scene-page"
          mode="out-in"
          @before-enter="handleBeforeEnter"
          @after-enter="handleAfterEnter"
        >
          <div
            v-if="scene"
            :key="scene.id"
            class="scene-stage__scene"
            :data-scene-id="scene.id"
          >
            <component :is="scene.component" v-if="scene.component" />
          </div>
        </Transition>
      </div>
    </div>

    <span ref="turnRef" class="scene-turn" aria-hidden="true"></span>

    <SceneFooter
      v-if="showFooter && scene"
      :key="`footer-${scene.id}`"
      :pin-group="scene.pinGroup || ''"
      :next="scene.next"
      :label="scene.footerLabel"
    />

    <p class="sr-only" aria-live="polite">{{ announcement }}</p>
  </main>
</template>

<style scoped>
.scene-stage {
  position: fixed;
  inset: 0;
  z-index: 10;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background:
    radial-gradient(ellipse 62% 40% at 50% 0%, var(--accent-soft), transparent 68%),
    linear-gradient(180deg, var(--bg) 0%, var(--bg-2) 100%);
  isolation: isolate;
  --scene-footer-space: clamp(7rem, 13vh, 9rem);
}

.scene-stage.is-bare {
  --scene-footer-space: 0rem;
}

/* 桌面指针光斑：很轻的环境光，不覆盖正文，也不参与点击。 */
.scene-stage::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    16rem 13rem at var(--spot-x, 50%) var(--spot-y, 28%),
    color-mix(in srgb, var(--gold) 10%, transparent),
    transparent 72%
  );
  mix-blend-mode: screen;
  transition: opacity 0.35s var(--ease-out);
}

.scene-stage.is-spotlight::before {
  opacity: 1;
}

html[data-theme="light"] .scene-stage::before {
  background: radial-gradient(
    16rem 13rem at var(--spot-x, 50%) var(--spot-y, 28%),
    color-mix(in srgb, var(--paper) 38%, transparent),
    transparent 74%
  );
  mix-blend-mode: soft-light;
}

/* 很慢的环境漂移：两层软光，不参与命中测试。 */
.scene-ambient {
  position: absolute;
  inset: -12%;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.scene-ambient::before,
.scene-ambient::after {
  content: "";
  position: absolute;
  width: min(62vw, 58rem);
  aspect-ratio: 1;
  border-radius: 50%;
  opacity: 0.34;
  will-change: transform;
  animation: scene-ambient-drift 34s ease-in-out infinite alternate;
}

.scene-ambient::before {
  top: -18%;
  left: -12%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--accent) 16%, transparent),
    transparent 68%
  );
}

.scene-ambient::after {
  right: -14%;
  bottom: -24%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--gold) 14%, transparent),
    transparent 70%
  );
  animation-duration: 42s;
  animation-delay: -14s;
}

html[data-theme="light"] .scene-ambient::before {
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--paper) 54%, transparent),
    transparent 68%
  );
  opacity: 0.5;
  mix-blend-mode: soft-light;
}

html[data-theme="light"] .scene-ambient::after {
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--gold) 18%, transparent),
    transparent 70%
  );
  opacity: 0.36;
  mix-blend-mode: soft-light;
}

@keyframes scene-ambient-drift {
  0% {
    transform: translate3d(-3%, -2%, 0) scale(1);
  }
  50% {
    transform: translate3d(5%, 4%, 0) scale(1.07);
  }
  100% {
    transform: translate3d(-1%, 7%, 0) scale(0.98);
  }
}

.scene-scroll {
  position: absolute;
  z-index: 1;
  inset: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar-thumb) var(--scrollbar-track);
}

.scene-stage.has-footer .scene-scroll {
  padding-bottom: var(--scene-footer-space);
}

.scene-scroll::-webkit-scrollbar {
  width: 8px;
}

.scene-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.scene-scroll::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: var(--radius-pill);
  background: var(--scrollbar-thumb);
  background-clip: content-box;
}

.scene-frame {
  width: 100%;
  min-height: 100%;
}

.scene-stage__scene {
  width: 100%;
}

/* 纸页 / 卷宗转场：out-in，总时长约 0.64s */
.scene-page-enter-active {
  animation: scene-page-in 0.42s var(--ease-out) both;
}

.scene-page-leave-active {
  animation: scene-page-out 0.22s ease-in both;
}

@keyframes scene-page-in {
  from {
    opacity: 0;
    transform: translate3d(0, 14px, 0) scale(0.998);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes scene-page-out {
  from {
    opacity: 1;
    transform: none;
  }
  to {
    opacity: 0;
    transform: translate3d(0, -8px, 0);
  }
}

/* 横扫的旧纸页遮罩（GSAP 驱动） */
.scene-turn {
  position: absolute;
  inset: -2% -6%;
  z-index: 30;
  display: block;
  border-right: 1px solid color-mix(in srgb, var(--gold) 30%, transparent);
  background:
    repeating-linear-gradient(
      0deg,
      color-mix(in srgb, var(--ink) 4%, transparent) 0 1px,
      transparent 1px 5px
    ),
    linear-gradient(100deg, transparent 0%, var(--paper) 9%, var(--paper-2) 72%, transparent 100%);
  box-shadow:
    2rem 0 4rem -2rem rgba(0, 0, 0, 0.42),
    inset 0 0 3rem color-mix(in srgb, var(--gold) 7%, transparent);
  opacity: 0;
  pointer-events: none;
  will-change: transform;
}

/* 旧长滚动推进件：幕式舞台统一由 SceneFooter 接管 */
.scene-stage__scene :deep(.pinbar),
.scene-stage__scene :deep(.next-lead),
.scene-stage__scene :deep(.pleasure-next),
.scene-stage__scene :deep(.vulgar-next),
.scene-stage__scene :deep(.intake-cta),
.scene-stage__scene :deep(.cta),
.scene-stage__scene :deep(.hero__hint) {
  display: none !important;
}

/* 内容组件默认可见：scene mode 下 useActReveal 不创建入场隐藏 */
.scene-stage__scene :deep(.reveal) {
  opacity: 1 !important;
  transform: none !important;
}

@media (max-width: 899px) {
  .scene-stage {
    --scene-footer-space: 8.5rem;
  }

  .scene-turn {
    inset: -2% -12%;
  }
}

@media (hover: none) {
  .scene-stage::before {
    display: none;
  }

  .scene-ambient::before,
  .scene-ambient::after {
    animation: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scene-page-enter-active,
  .scene-page-leave-active {
    animation: none;
  }

  .scene-stage::before {
    display: none;
  }

  .scene-ambient::before,
  .scene-ambient::after {
    animation: none;
  }

  .scene-turn {
    display: none;
  }
}
</style>
